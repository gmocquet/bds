// Le dessin Soma néon suit la séquence, même si le lecteur change de découpage.
import {pages} from './cases.js'

export const url = n => new URL(String(n).padStart(3,'0')+'.webp',import.meta.url).href
const [ink,paper,accent,ochre,cool] = EDITIONS[12].colors
const clamp = (x,lo,hi) => Math.max(lo,Math.min(hi,x))

// La couverture, les présentations et le titre conservent le lettrage de front().
export function ouverture(n) {
  let index=0
  return (c,im,id,s,x,y,w,h,pan=.5,tilt=.48)=>{
    const [u,v,a,b]=pages[n][index++].rect
    const scale=Math.min(a/w,b/h)
    c.drawImage(im,u+(a-w*scale)*pan,v+(b-h*scale)*tilt,w*scale,h*scale,x,y,w,h)
  }
}

// Équilibrer les lignes sans laisser un petit mot seul à la fin de la bulle.
function couper(c,t,largeur) {
  const mots=t.trim().replace(/\s+([!?:;])/g,'\u00a0$1').split(' ')
  const choix=[{cout:0,lignes:[],largeur:0}]
  for(let i=1;i<=mots.length;i++){
    let best
    for(let j=i-1;j>=0;j--){
      const ligne=mots.slice(j,i).join(' '), len=c.measureText(ligne).width
      if(len>largeur)break
      const cout=choix[j].cout+1+(1-len/largeur)**2+(/\s(la|le|au|du|un|une|les|à|de|lui|sa|des|et|sur|dans|ou|en|son|ce|cette|chaque|sous)$/iu.test(ligne) ? 0.14:0)
      if(!best||cout<best.cout)best={cout,lignes:[...choix[j].lignes,ligne],largeur:Math.max(len,choix[j].largeur)}
    }
    if(!best)return
    choix.push(best)
  }
  return choix.at(-1)
}

function composer(c,q,largeur,hauteur) {
  const recit=q.kind==='narration', bruit=q.kind==='effet'
  const family=recit?'Legende':bruit?'Choc':'BD'
  const marge=recit?19:bruit?9:q.kind==='pensée'?36:24
  let size=bruit?Math.min(44,largeur*.22):recit?17.5:19.5
  for(;size>=11;size-=.25){
    c.font=size+'px '+family
    const bloc=couper(c,q.t,largeur-marge)
    if(!bloc)continue
    const leading=size*(recit?1.115:1.09)
    const h=leading*bloc.lignes.length+(recit?11:15)
    if(h<=hauteur)return {
      family,leading,size,h,lines:bloc.lignes,
      w:Math.min(largeur,Math.max(66,bloc.largeur+marge))
    }
  }
}

function cadrer(rect,point,x,y,w,h,parle,large){
  const [u,v,a,b]=rect
  const [px,py]=point
  // Préserver le haut du visage et les gestes. Les formats très étroits
  // prolongent le fond du dessin au lieu de zoomer au-delà du regard.
  const scale=Math.min(Math.max(w/a,h/b),w/(a*(large ? 0.86:.64)),h/(b*(large ? 0.82:.61)))
  const dw=Math.min(a*scale,w),dh=Math.min(b*scale,h)
  const dx=x+(w-dw)/2,dy=y+(h-dh)/2
  const sw=dw/scale,sh=dh/scale
  let gauche=a*px/100-sw*.5
  if(parle&&point.length===4){
    const cible=a*point[2]/100
    const marge=Math.min(33/scale,sw*.15)
    gauche=clamp(gauche,cible-sw+marge,cible-marge)
  }
  const sx=u+clamp(gauche,0,a-sw)
  const sy=v+clamp(b*py/100-sh*(parle ? 0.61:.51),0,b-sh)
  return [sx,sy,sw,sh,dx,dy,dw,dh]
}

function projeter(rect,cut,px,py){
  const [u,v,a,b]=rect,[sx,sy,sw,sh,x,y,w,h]=cut
  return [x+(u+a*px/100-sx)*w/sw,y+(v+b*py/100-sy)*h/sh]
}

// Le dernier segment est tangent à l’axe entre l’extrémité et les lèvres.
// La base glisse sur le bord sans jamais déborder dans un angle arrondi.
function ancrer(L,bord,bouche,pointe) {
  const [mx,my]=bouche,[tx,ty]=pointe
  const flanc=bord==='gauche'||bord==='droite'
  const rad=Math.min(L.w*.24,L.h*(flanc ? 0.26:.37),25)
  const long=flanc?L.h:L.w
  const demi=clamp((long-2*rad-3)/2,4.5,10)
  const marge=rad+demi+1
  const distance=Math.hypot(tx-mx,ty-my)||1
  const dx=(mx-tx)/distance,dy=(my-ty)/distance
  const ax=flanc?L.x+(bord==='droite'?L.w:0):clamp(tx-dx*53,L.x+marge,L.x+L.w-marge)
  const ay=flanc?clamp(ty-dy*12,L.y+marge,L.y+L.h-marge):L.y+(bord==='bas'?L.h:0)
  const len=Math.hypot(tx-ax,ty-ay)
  return {bord,rad,ax,ay,tx,ty,dx,dy,demi,len}
}

// Dans un plan de groupe, réserver le bas de la case au texte.
// Recadrer moins quand les protagonistes ou leurs gestes sont aux deux bords.
const espaceTexte=new Set([
  '27.1','46.3','47.4','52.3','63.3','72.1','74.4','87.1','91.1',
  '98.1','103.1','111.3','132.1','138.3','150.3','160.1','165.1',
  '165.2','167.2','173.3','180.2','211.3'
])
const planLarge=new Set([
  '40.1','87.1','91.1','98.1','99.3','109.1','124.1',
  '127.4','138.3','139.2','150.3','165.1','165.2','167.2','172.2','178.1','211.3'
])

export function disposer(c,n,j,q,f,l) {
  const {w,h}=f,source=pages[n][j],{spectre}=source
  const key=n+'.'+(j+1),large=planLarge.has(key),libre=espaceTexte.has(key)
  const rect=source.rect.slice()
  if(key==='20.2'||key==='20.3'){rect[1]++;rect[3]-=2}
  const speech=q.kind==='parole',thought=q.kind==='pensée',bruit=q.kind==='effet'
  const horsChamp=typeof source.point==='string'
  const point=horsChamp||!source.point?[50,50]:source.point
  // Composition dirigée case par case pour l’ouverture du Spectre.
  if(l===13&&spectre){
    const [u,v,a,b,y,dh]=spectre.cut
    const mots=q.t.trim().replace(/\s+([!?:;])/g,'\u00a0$1').split(' ')
    const lines=spectre.cesures.map(n=>mots.splice(0,n).join(' '))
    if(!mots.length&&lines.every(Boolean))return {...spectre,lines,cut:[u,v,a,b,0,y,w,dh],speech,family:speech?'BD':'Legende'}
  }
  if(!q.t)return {cut:cadrer(rect,point,0,0,w,h,false,large)}
  const coin=Math.min(w,h)*.094
  const marge=[2,10,11,20].includes(l)?coin*1.1+4:[3,4,8,12,14,17].includes(l)?coin*.8+6:9
  const espace=w-2*marge,haut=h-2*marge
  const lateral=speech&&!libre&&!horsChamp&&w>h*1.45&&espace>320
  let L=lateral&&composer(c,q,espace*.435,haut*.88)
  const cote=!!L&&L.size>=15
  if(!cote){
    const largeur=Math.min(espace,bruit?310:speech?354:337)
    L=composer(c,q,largeur,Math.min(h*.45,haut*.66))||composer(c,q,espace,haut*.8)
  }
  const [px,py,tx,ty]=point
  const left=tx<px
  let bord
  if(cote){
    const reserve=L.w+marge+4
    L.cut=cadrer(rect,point,left?reserve:0,0,w-reserve,h,true,large)
    L.x=left?marge:w-marge-L.w
    L.y=clamp(h*((ty+6)/100)-L.h/2,marge,h-marge-L.h)
    bord=left?'droite':'gauche'
  }else{
    const top=!speech&&!libre&&py>=52
    let retrait=bruit?L.h*.44:Math.max(0,L.h+marge-Math.min(L.h*.53,h*.11))
    // Rapprocher la bulle du sujet quand le bas de la case est libre.
    if(libre)retrait=L.h+marge+2
    else if(speech&&!horsChamp&&!top&&ty<47&&h-L.h>h*.64)retrait=0
    L.cut=cadrer(rect,point,0,top?retrait:0,w,h-retrait,speech,large)
    const align=key==='27.1' ? 0.06:key==='165.2' ? 0.98:speech?(left ? 0.13:.87):thought ? 0.5:j%2 ? 0.94:.06
    L.x=marge+(espace-L.w)*align
    L.y=top?marge:h-marge-L.h
    if(speech&&!horsChamp&&!libre&&!top){
      const [,bout]=projeter(rect,L.cut,tx,ty)
      const limite=Math.min(90,h*.235)
      L.y=Math.min(L.y,Math.max(L.y-(retrait>0?14:h*.29),bout+limite))
    }
    // Décaler les bulles de groupe vers le bas ou vers la marge libre.
    if(key==='27.1'&&l===13){
      L.cut=cadrer(rect,point,0,0,w,h,true,false)
      L.y=h-L.h-26
    }
    bord=top?'bas':'haut'
  }
  L.speech=speech
  L.thought=thought
  L.bruit=bruit
  if(speech){
    if(horsChamp){
      const x=source.point==='g'?marge:w-marge
      L.queue=ancrer(L,bord,[x,L.y-54],[x,L.y-33])
    }else{
      const bouche=projeter(rect,L.cut,px,py)
      const pointe=projeter(rect,L.cut,tx,ty)
      L.queue=ancrer(L,bord,bouche,pointe)
    }
  }
  if(L.queue){
    const Q=L.queue
    const disponible=Q.dx>0?Q.tx-5:w-Q.tx-5
    Q.recul=clamp(disponible/Math.max(.05,Math.abs(Q.dx)),4,38)
  }
  return L
}

// Dégradé jusqu’à la marge du texte, sans retourner ni étirer les visages.
function illustration(c,im,L,w,h) {
  const [u,v,a,b,x,y,dw,dh]=L.cut
  c.fillStyle=ink
  c.fillRect(0,0,w,h)
  function fondu(x0,y0,x1,y1,marge) {
    const g=c.createLinearGradient(x0,y0,x1,y1)
    const r=marge/Math.hypot(x1-x0,y1-y0)
    g.addColorStop(0,ink+'fc')
    g.addColorStop(.65*r,ink+'ed')
    g.addColorStop(r,ink+'a0')
    g.addColorStop(1,ink+'00')
    c.fillStyle=g
    c.fillRect(0,0,w,h)
  }
  const droite=w-x-dw,bas=h-y-dh
  if(x>.1)c.drawImage(im,u,v,2,b,0,y,x+1,dh)
  if(droite>.1)c.drawImage(im,u+a-2,v,2,b,x+dw-.5,y,droite+1,dh)
  if(y>.1)c.drawImage(im,u,v,a,2,x,0,dw,y+1)
  if(bas>.1)c.drawImage(im,u,v+b-2,a,2,x,y+dh-.5,dw,bas+1)
  c.drawImage(im,u,v,a,b,x,y,dw,dh)
  const bord=Math.min(48,.2*h)
  if(x>.1)fondu(0,0,x+32,0,x)
  if(droite>.1)fondu(w,0,x+dw-32,0,droite)
  if(y>.1||L.side==='t')fondu(0,0,0,y+bord,y)
  if(bas>.1||L.side==='b')fondu(0,h,0,y+dh-bord,Math.max(0,bas))
}
function tracerQueue(c,Q){
  const {ax,ay,tx,ty,dx,dy,demi,len,bord}=Q
  const ux=bord==='haut'?1:bord==='bas'?-1:0,uy=bord==='droite'?1:bord==='gauche'?-1:0
  const recul=Q.courbure??Math.min(len*.44,Q.recul)
  const cx=tx-dx*recul, cy=ty-dy*recul
  const px=ax+(Q.decalage??(tx-ax)*.12),py=ay+(ty-ay)*.30
  const bordure=k=>[ax+ux*k*demi,ay+uy*k*demi]
  const courbe=k=>[px+ux*k*demi*.55,py+uy*k*demi*.55]
  const fin=k=>[cx-dy*k*demi*.36,cy+dx*k*demi*.36]
  c.lineTo(...bordure(-1))
  c.bezierCurveTo(...courbe(-1),...fin(-1),tx,ty)
  c.bezierCurveTo(...fin(1),...courbe(1),...bordure(1))
}

function pensee(path,L){
  const {x,y,w,h}=L
  const n=Math.max(16,Math.ceil((w+h)/14))
  for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n
    const arrondi=t=>Math.sign(t)*Math.pow(Math.abs(t),.51)
    const bord=a=>[x+w/2+arrondi(Math.cos(a))*w/2,y+h/2+arrondi(Math.sin(a))*h/2]
    if(!i)path.moveTo(...bord(a))
    const [u,v]=bord(a+Math.PI/n)
    path.quadraticCurveTo(u+7*Math.cos(a),v+7*Math.sin(a),...bord(a+2*Math.PI/n))
  }
  path.closePath()
}

function lettres(c,L,guide) {
  if(!L.lines)return
  const {x,y,w,h,queue,lines,size,family,leading,speech,thought,bruit}=L
  const b=y+h,r=x+w
  c.save()
  const path=guide.path=new Path2D()
  c.shadowColor='#0805149f'
  c.shadowBlur=6
  c.shadowOffsetY=3
  if(thought){
    pensee(path,L)
    c.fillStyle=paper
    c.strokeStyle=ink
    c.lineWidth=1.6
    c.fill(path)
    c.stroke(path)
  }else if(bruit){
    path.roundRect(x,y,w,h,9)
    c.translate(x+w/2,y+h/2)
    c.rotate(-.05)
    c.translate(-x-w/2,-y-h/2)
    guide.rotation={x:x+w/2,y:y+h/2,angle:-.05}
  }else if(!speech){
    path.moveTo(x,y)
    path.lineTo(r,y)
    path.lineTo(r-3,b)
    path.lineTo(x,b)
    path.closePath()
    c.fillStyle=ink+'f2'
    c.fill(path)
    c.shadowColor='transparent'
    c.fillStyle=ochre
    c.fillRect(x,y,2.4,h)
  }else{
    const rad=queue.rad
    path.moveTo(x+rad,y)
    if(queue.bord==='haut')tracerQueue(path,queue)
    path.lineTo(r-rad,y)
    path.bezierCurveTo(r-4,y,r,y+rad*.28,r,y+rad)
    if(queue.bord==='droite')tracerQueue(path,queue)
    path.lineTo(r,b-rad)
    path.bezierCurveTo(r,b-rad*.19,r-5,b,r-rad,b)
    if(queue.bord==='bas')tracerQueue(path,queue)
    path.lineTo(x+rad,b)
    path.bezierCurveTo(x+5,b,x,b-rad*.22,x,b-rad)
    if(queue.bord==='gauche')tracerQueue(path,queue)
    path.lineTo(x,y+rad)
    path.bezierCurveTo(x,y+rad*.21,x+5,y,x+rad,y)
    path.closePath()
    c.fillStyle='#fffcf2'
    c.fill(path)
    c.shadowColor='transparent'
    c.strokeStyle=ink
    c.lineWidth=1.65
    c.stroke(path)
  }
  c.shadowColor='transparent'
  c.font=size+'px '+family
  c.fillStyle=bruit?ochre:speech||thought?ink:'#fffbf0'
  c.textAlign='center'
  c.textBaseline='middle'
  lines.forEach((s,i)=>{
    const cx=x+w/2+(speech||thought||bruit?0:1)
    const cy=y+h/2+(i-(lines.length-1)/2)*leading+.3
    if(bruit){
      c.strokeStyle=ink
      c.lineWidth=5
      c.strokeText(s,cx,cy,w-5)
    }
    guide.lines.push({txt:s,x:cx,y:cy,font:c.font,color:c.fillStyle,align:c.textAlign,max:w-5})
    c.fillText(s,cx,cy,w-5)
  })
  c.restore()
}

// Garder les gestes peints dans leur scène. Les effets supplémentaires
// restent en marge, sous le lettrage et à l’écart du regard.
export function accents(c,q,cfg,w,h) {
  const personne=q.k[0]!=='.'
  const niveau=personne?cfg.m:cfg.o
  if(niveau===2&&(!personne||cfg.e===2))return
  c.save()
  const bord=Math.min(w,h)*.07
  if(personne&&cfg.e!==2){
    // Moduler le contraste du portrait sans substituer une pose d'un autre plan.
    if(cfg.e<2){
      c.fillStyle=cfg.e===0?'#52355a40':'#6553831c'
      c.fillRect(0,0,w,h)
    }else{
      const reflet=c.createLinearGradient(0,0,w,h)
      reflet.addColorStop(0,accent+'65')
      reflet.addColorStop(.36,accent+'00')
      reflet.addColorStop(.66,cool+'00')
      reflet.addColorStop(1,cool+'56')
      c.fillStyle=reflet
      c.fillRect(0,0,w,h)
    }
  }
  if(niveau!==2){
    for(const cote of [0,w]){
      const signe=cote?-1:1
      const g=c.createLinearGradient(cote,0,cote+signe*bord,0)
      g.addColorStop(0,(niveau===3?(cote?accent:cool):ink)+(niveau===1?'33':'66'))
      g.addColorStop(1,ink+'00')
      c.fillStyle=g
      c.fillRect(cote,0,signe*bord,h)
      if(niveau>0){
        c.strokeStyle=paper+(niveau===1?'9f':'de')
        c.lineWidth=1.1
        for(let i=0;i<niveau;i++){
          c.beginPath()
          if(personne){
            c.moveTo(cote,h*.37+i*7)
            c.quadraticCurveTo(cote+signe*(bord-i*3),h*.5,cote,h*.79-i*10)
          }else{
            c.moveTo(cote,h*.5+i*7)
            c.lineTo(cote+signe*(w*.16-i*5),h*.5+i*7-signe*3)
          }
          c.stroke()
        }
      }
    }
  }
  c.restore()
}

export function dessiner(c,im,n,j,q,f,cfg,guide) {
  const L=disposer(c,n,j,q,f,cfg.l)
  illustration(c,im,L,f.w,f.h)
  accents(c,q,cfg,f.w,f.h)
  lettres(c,L,guide)
}
