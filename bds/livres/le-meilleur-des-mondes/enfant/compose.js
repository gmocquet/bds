'use strict';
/* Le Meilleur des mondes · Lecture guidée 1 */
window.DECOR={};window.ENCRES={}
window.PRESS=(()=>{
const fonts=[['BD','fonts/ComicNeue-Bold.ttf'],['Choc','fonts/B.ttf'],['Intertitre','fonts/BarlowCondensed-Bold.ttf'],['Legende','fonts/Barlow-SemiBold.ttf'],['Essai','Modern.ttf'],['Mono','IBMPlexMono-Medium.ttf']]
const ready=Promise.all(fonts.map(async ([name,file])=>document.fonts.add(await new FontFace(name,'url('+(window.EMBEDDED?.[file]||file)+')').load())))
const scripts=new Map(),assets=new Map(),sheets=new Map()
function load(url){
 if(!scripts.has(url))scripts.set(url,new Promise((resolve,reject)=>{
  const el=document.createElement('script');el.src=url;el.onload=()=>{el.remove();resolve()};el.onerror=()=>{scripts.delete(url);el.remove();reject(new Error('Fichier indisponible '+url))};document.head.append(el)
 }))
 return scripts.get(url)
}
function img(src){
 return new Promise((ok,bad)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=()=>bad(new Error('Dessin indisponible'));a.src=src})
}
function remember(map,key,max,f){
 if(!map.has(key)){
  if(map.size>=max)map.delete(map.keys().next().value)
  map.set(key,f().catch(err=>{map.delete(key);throw err}))
 }
 return map.get(key)
}
function atlas(key){
 return remember(assets,key,26,async()=>{
  if(document.documentElement.hasAttribute('data-offline')){
   if(key.endsWith('.png'))await load(key.slice(0,-4)+'.js')
   else await load('art/portraits-'+key.split('/')[1].split('-')[0]+'.js')
   return img(ENCRES[key])
  }
  return img(key)
 })
}
const defaults={s:7,l:7,m:2,o:2,e:2}
function tile(n,j,q,cfg){
 if(q.id===8)return cfg.e===0?4:cfg.e===3?21:8
 if(q.id===18)return cfg.e===0?3:cfg.e===3?22:18
 if(q.id===34||q.id===31)return !cfg.e?33:q.id
 if(q.id===3&&cfg.e>1&&q.t.endsWith('!')&&[48,51].includes(n))return 18
 if(q.id===2&&q.t.endsWith('?'))return 4
 return q.id
}
function sprite(id,s){
 if(id<100)return ['apercus/'+s+'-'+id+'.jpg',0,1,1]
 const i=id-101
 return ['art/'+['ville','voyage','retour'][Math.floor(i/16)]+'.png',i%16,4,4]
}
async function materials(keys){
 const result={}
 await Promise.all([...new Set(keys)].map(async k=>result[k]=await atlas(k)))
 return result
}
function shot(c,obj,id,s,x,y,w,h,pan=.5,tilt=.48,zoom=1,reflect=false){
 const [key,ix,cols,rows]=sprite(id,s),im=obj[key]
 const u=im.naturalWidth/cols,v=im.naturalHeight/rows
 const cw=u-14,ch=v-14,r=Math.min(cw/w,ch/h)/zoom
 const dx=Math.min(cw-r*w,Math.max(0,cw*pan-r*w*.5)),dy=Math.min(ch-r*h,Math.max(0,ch*tilt-r*h*.5))
 c.save()
 if(reflect){c.translate(x*2+w,0);c.scale(-1,1)}
 c.drawImage(im,(ix%cols)*u+7+dx,Math.floor(ix/cols)*v+7+dy,r*w,r*h,x,y,w,h)
 if(id>100&&s!==7){
   const [ink,paper,accent,ochre,cool]=EDITIONS[s-1].colors
   c.save()
   c.globalCompositeOperation='color'
   c.globalAlpha=([5,2,8,9].includes(s)?.89:[14,13,16,19,3,6,15,20].includes(s)?.52:.21)
   gradient(c,y,h,[5,9,2].includes(s)?'#222222':cool,[5,9].includes(s)?'#888888':s===2?'#962b2b':accent,w,x)
   c.globalCompositeOperation='soft-light';c.globalAlpha=.35
   gradient(c,y,h,ink,ochre,w,x)
   c.restore()
 }
 c.restore()
}
const mk=(w,h)=>{const el=document.createElement('canvas');el.width=w;el.height=h;return el}
function text(c,txt,x,y,font,col,align='center',max=480){
 c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.font=font;c.fillText(txt,x,y,max)
 if(c.guideTarget)c.guideTarget.lines.push({txt,x,y,font,color:col,align,max})
}
function box(c,x,y,w,h,color,r=0){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()}
function gradient(c,y,h,top,bottom,w=500,x=0){
 const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,top);g.addColorStop(1,bottom);c.fillStyle=g;c.fillRect(x,y,w,h)
}
function fitWords(c,txt,x,y,w,f,sz,clr,lead=1.22){
 c.font=sz+'px '+f;let lines=[]
 for(const word of txt.replace(/ ([!?…:;])/g,'\u00a0$1').split(' ')){
  if(lines.length&&c.measureText(lines.at(-1)+' '+word).width<=w)lines[lines.length-1]+=' '+word
  else lines.push(word)
 }
 lines.forEach((t,i)=>text(c,t,x,y+(i+.5)*sz*lead,sz+'px '+f,clr,'left',w))
 return lines.length*sz*lead
}
function front(c,n,cfg,a,pg){
 const {s}=cfg,[ink,paper,accent,ochre,cool]=EDITIONS[s-1].colors
 const areas=[],white='#fff7e6'
 box(c,0,0,500,800,ink)
 if(n===1){
  shot(c,a,101,s,0,0,500,800)
  gradient(c,0,355,ink,ink+'15');gradient(c,320,480,ink+'00',ink)
  const py=282
  c.save();c.beginPath();c.moveTo(0,py+24);c.lineTo(500,py-4);c.lineTo(500,636);c.lineTo(0,692);c.closePath();c.clip()
  shot(c,a,147,s,0,py,500,500,.5,.5)
  gradient(c,506,185,ink+'00',ink);c.restore()
  c.strokeStyle=ochre;c.lineWidth=1.3;c.strokeRect(16,16,468,768)
  box(c,135,37,230,30,ink+'df',15)
  c.guideTarget=c.guide[0];text(c,'A L D O U S   H U X L E Y',250,53,'16px Legende',white)
  c.shadowColor=ink;c.shadowBlur=15;c.shadowOffsetY=3
  text(c,'Le Meilleur',250,136,'78px Essai',white,'center',440)
  text(c,'des mondes',250,222,'79px Essai',white,'center',440)
  c.shadowBlur=0;c.shadowOffsetY=0
  text(c,'Le cerf-volant rouge',250,718,'34px Essai',white)
  c.guideTarget=null;text(c,'ENFANT   /   '+EDITIONS[s-1].name.toUpperCase(),250,756,'13px Mono',ochre)
  areas.push([14,25,472,243])
 }else if(n===2){
  box(c,0,0,500,800,paper)
  shot(c,a,116,s,0,498,500,302,.5,.31)
  gradient(c,498,69,paper,paper+'00')
  text(c,'LE CERF-VOLANT ROUGE    /    7 ANS ET +',34,48,'13px Mono',ink,'left')
  c.guideTarget=c.guide[0];text(c,'Avant de lire',32,108,'56px Essai',ink,'left')
  areas.push([29,72,434,79])
  let y=166
  pg.cues.slice(1).forEach((q,i)=>{
   c.guideTarget=c.guide[i+1];let h=fitWords(c,q.t,35,y,427,i===3?'Legende':'BD',22,ink,1.19)
   areas.push([29,y-4,442,h+8]);y+=h+16
  })
 }else if(n===3||n===4){
  text(c,n===3?'Les personnages':'Leurs proches',22,48,'36px Essai',paper,'left',447)
  text(c,n===3?'1 / 2':'2 / 2',473,46,'12px Mono',ochre,'right')
  for(let j=0;j<3;j++){
   const k=j+(n-3)*3,[,name,job,bio]=PERSOS[k],id=[3,2,33,124,39,35][k]
   let flip=k%2, y=92+j*230
   box(c,18,y-5,464,1,ochre+'70')
   c.save();c.beginPath();c.roundRect(flip?284:13,y+13,202,194,[54,4,54,4]);c.clip()
   shot(c,a,id,s,flip?284:13,y+13,202,194,k===3?.24:.5,.45,k===3?1.52:1);c.restore()
   const x=flip?22:230
   c.guideTarget=c.guide[j*2];text(c,name,x,y+34,'25px Essai',paper,'left',247)
   text(c,job,x,y+61,'15px Legende',ochre,'left',246)
   c.guideTarget=c.guide[j*2+1];fitWords(c,bio,x,y+81,244,'BD',18.4,white,1.18)
   areas.push([x,y+8,248,62],[x,y+80,246,129])
  }
 }
 return areas
}

function form(c,w,h,l,j){
 if(c.beginPath)c.beginPath()
 function poly(...p){for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])}
 const u=Math.min(w,h)*.094
 if(l===2||l===11||l===10) {
  let a=l===10?u*1.1:l===11?u*.63:u*.91
  if(j%2)poly(a,0,w,a*.25,w-a*.23,h-a,w*.035,h)
  else poly(0,a,w-a*.6,0,w,h,a*.22,h-a*.28)
 }else if(l===3)c.roundRect(0,0,w,h,[7,31,9,21])
 else if(l===4){c.moveTo(0,h);c.lineTo(0,u*2);c.bezierCurveTo(0,-u*.6,w,-u*.6,w,u*2);c.lineTo(w,h)}
 else if(l===8)c.roundRect(0,0,w,h,[u*3,u*2.9,u*2,u*3])
 else if(l===12)poly(0,0,w,u*.2,w-u,h*.3,w,h*.23,w-u*.38,h,0,h-u*.3,u*.52,h*.72,0,h*.76)
 else if(l===14)poly(u,0,w,0,w,h-u,w-u,h,0,h,0,u)
 else if(l===17)c.roundRect(0,0,w,h,j%2?[u*2.3,1,u*2.3,1]:[1,u*2.3,1,u*2.3])
 else if(l===20)poly(0,u,u*1.3,0,w-u*.5,u*.33,w,h*.53,w-u,h,0,h-u*.5)
 else c.rect(0,0,w,h)
 c.closePath()
}
function marks(c,w,h,id,q,cfg){
 const [ink,paper,accent,ochre,cool]=EDITIONS[cfg.s-1].colors,cream='#fff9eb'
 const k=q.k,b=k[0],m=k.slice(1)
 const person=id>0&&[104,115,116,117,120,124,125,126,128,130,131,132,133,136,137,139,142,146,147,2,3,4,8,9,11,15,17,18,19,20,21,22,31,32,33,34,35,36,37,38,39,40,41,42].includes(id)||b!=='.'
 let intensity=person||id===7||['.reach'].includes(k)?cfg.m:cfg.o
 const high=cfg.e,devastated=[19,34,38].includes(id),loud=q.t.endsWith('!')||/[augc]/.test(m)&&person||id===21||id===32,question=q.t.endsWith('?')
 const active=loud||question||[2,4,7,8,15,17,18,19,20,21,22,32,34].includes(id)||m==='p'
 function sym(t,x,y,size,rot=-.19,color=accent){
  c.save();c.translate(x,y);c.rotate(rot);c.textAlign='center';c.textBaseline='middle';c.font=size+'px Choc'
  c.lineWidth=5;c.strokeStyle=ink;c.strokeText(t,2,2);c.lineWidth=3.1;c.strokeStyle=cream;c.strokeText(t,0,0);c.fillStyle=color;c.fillText(t,0,0);c.restore()
 }
 function wedge(ax,ay,bx,by,v,col){
  const dist=Math.hypot(ax-bx,ay-by)||1,dx=(by-ay)*v/dist,dy=(ax-bx)*v/dist
  c.beginPath();c.moveTo(ax,ay);c.lineTo(bx+dx,by+dy);c.lineTo(bx-dx,by-dy);c.closePath()
  c.fillStyle=col;c.fill();c.strokeStyle=ink;c.lineWidth=.85;c.stroke()
 }
 function streak(x,y,u,v,a,z,dx,dy,count=3){
  for(let i=0;i<count+intensity-2;i++){
   c.save();c.translate(i*dx,i*dy)
   const shift=i%2?.14:.03
   const fx=x+(u-x)*shift,fy=y+(v-y)*shift,scale=1.4+intensity*.78
   const len=Math.hypot(a-fx,z-fy),ox=(a-fx)*scale/len,oy=(z-fy)*scale/len
   c.beginPath();c.moveTo(fx,fy);c.quadraticCurveTo(u+oy,v-ox,a,z);c.quadraticCurveTo(u-oy,v+ox,fx,fy)
   c.strokeStyle=cream;c.lineWidth=1.95;c.stroke();c.fillStyle=ink;c.fill();c.restore()
  }
 }
 c.save();c.scale(w/300,h/300)
 if(intensity){
  if(id===115||id===139||id===147){
   streak(-31,118,31,117,95,101,0,8,4)
   streak(9,256,66,270,131,222,2,7)
   streak(87,292,154,323,193,248,3,6)
  }else if(id===141){
   streak(67,172,78,246,163,251,-2,10,3);streak(111,39,47,51,43,122,-7,0,2)
  }else if(id===5||['.flight','.truck','.heli','.swarm'].includes(k)){
   streak(-48,141,52,157,133,132,0,10,5);streak(59,42,183,12,263,55,1,6,3)
   if(intensity===3)streak(11,224,84,235,152,196,0,7)
  }else if(person&&active){
   if([15,17,19,34].includes(id))streak(212,303,280,260,280,184,-8,-1,3)
   else if([18,37,22].includes(id))streak(255,17,304,58,286,141,-7,4,4)
   else if([2,4].includes(id))streak(-53,173,2,242,65,215,-2,8,4)
   else streak(308,75,299,157,241,199,3,8,4)
   if(intensity>1)streak(7,274,-24,208,29,148,7,2,3)
  }else if(!person&&['.grasp','.reach','.reachJ','.glass','.bow','.wrist','.door','.bolt','.needle','.hammer','.seal','.camera','.gas','.fall','.pot','.belt','.gauge','.conveyor','.paper','.exit','.screen','.dance','.clock','.phone'].includes(k)){
   streak(-21,212,83,261,175,227,0,9,4)
   if(intensity>1)streak(300,56,255,86,227,126,0,8)
  }else if([10,14,44].includes(id)||['.tube','.water','.sound'].includes(k)){
   streak(3,197,58,287,145,250,-2,7,3)
   if(intensity>1)streak(223,32,281,26,302,132,-7,2,3)
  }
 }
 c.restore()
 const size=Math.min(58,Math.min(w,h)*.19)
 if(person&&active&&high&&id<100){
  const right=id!==18&&id!==37
  c.save();c.translate(right?w*.875:w*.152,h*.33);if(!right)c.scale(-1,1)
  if(high>0)for(let i=0;i<(high===1?2:3);i++){
   const a=-1.42+.68*i
   wedge(-4,0,-4+size*.66*Math.cos(a),size*.66*Math.sin(a),size*.09,i===1?cream:ochre)
  }
  c.restore()
  if(high>=2&&(loud||question||[8,19,21,22].includes(id))){
   if(!devastated)sym(question?'?':high===3&&id===21?'?!':'!',w*.141,h*.36,size*(high===3?1.52:1.04))
   if(loud||devastated){
    for(let i=0;i<(high===3?3:1);i++){
     const x=w*(.774+i*.044),y=h*(.51+i*.063),r=size*(i?.084:.113)
     c.beginPath();c.moveTo(x,y-r*2.5);c.bezierCurveTo(x-r*.16,y-r,x-2.1*r,y+.8*r,x,y+r);c.bezierCurveTo(x+2*r,y+r,x+r,y-r,x,y-r*2.5)
     c.fillStyle='#ddf2ffdc';c.fill();c.lineWidth=1;c.strokeStyle=ink;c.stroke()
    }
   }
  }
  if(high===3&&loud&&!devastated){
   c.save();c.translate(w*.89,h*.67);c.scale(size/48,size/48);c.rotate(.22)
   c.beginPath();for(const [x,y] of [[0,-37],[15,-37],[-1,-3],[17,-7],[-13,36],[-4,7],[-18,9]])c.lineTo(x,y)
   c.closePath();c.strokeStyle=ink;c.lineWidth=6;c.stroke();c.lineWidth=2.2;c.strokeStyle=cream;c.stroke();c.fillStyle=ochre;c.fill();c.restore()
  }
 }
 if(id===106&&cfg.o>1)sym('DRRING',w*.63,h*.75,size*.86,.15)
 if([118,122].includes(id)&&cfg.o>1)sym('VRRRM',w*.26,h*.7,size*.78,-.19,ink)
}
function ballon(c,q,f,cfg,j){
 if(!f.lines)return
 const [ink,paper,accent,ochre,cool]=EDITIONS[cfg.s-1].colors
 const {x,y,w,h,sz,bw,bh,lines,font}=f
 const cap=q.kind==='narration',thought=q.kind==='pensée',sfx=q.kind==='effet', ex=q.t.endsWith('!')&&cfg.e>=2&&q.t.length<84
 const under=cap&&j%2&&h>180,wide=cfg.l===4||cfg.l===8
 let cx=f.mx,cy=y+(under?h-11-bh/2:bh/2+((wide||[9,11,2,12,20].includes(cfg.l))?Math.min(22,h*.089):10))
 const fill=thought?paper:'#fffdf3'
 const region=c.guide[j];region.x=cx;region.y=cy
 c.save();c.translate(cx,cy);c.lineJoin='round'
 if(!sfx){
  c.shadowColor='#08051480';c.shadowBlur=6;c.shadowOffsetY=3
  const rx=bw/2,ry=bh/2
  const path=region.path=new Path2D()
  if(cap){
   path.moveTo(-rx-2,-ry);path.lineTo(rx+5,-ry);path.lineTo(rx,ry);path.lineTo(-rx-5,ry);path.closePath()
   c.fillStyle=ink+'f2';c.fill(path);c.shadowBlur=0;box(c,-rx-2,-ry,3,bh,ochre)
  }else{
   const cnt=thought?Math.max(14,Math.floor(bw/11)):ex?23:50
   const pos=(a,rd=1)=>{
    const comp=t=>Math.sign(t)*Math.pow(Math.abs(t),lines.length>3?.51:lines.length>1?.68:.88)
    return [comp(Math.cos(a))*(rx+2)*rd,comp(Math.sin(a))*(ry+1)*rd]
   }
   for(let i=0;i<=cnt*2;i++){
    const a=i*Math.PI/cnt
    const scale=ex?(i%2?.976:1+.105*(.8+Math.sin(7*a)/2)):thought?1+.047*Math.sin(2*a*cnt/2):1+.012*Math.sin(5*a+.6)
    if(i===0)path.moveTo(...pos(0))
    else if(thought){
     const u=pos(a-Math.PI/(2*cnt));path.quadraticCurveTo(u[0]*1.085,u[1]*1.24,...pos(a,.997))
    }else path.lineTo(...pos(a,scale))
   }
   path.closePath();c.fillStyle=fill;c.strokeStyle=ink;c.lineWidth=1.85
   if(!thought&&cfg.e&&q.t.includes('…'))c.setLineDash([5,3])
   c.fill(path);c.stroke(path);c.setLineDash([]);c.shadowBlur=0;c.shadowColor='transparent'
   const dir=cx<x+w/2?1:-1
   const xx=dir*Math.min(42,w*.125),yy=Math.min(h*.175,55)
   if(thought){
    for(let i=0;i<3;i++){c.beginPath();c.arc(xx*(.15+i*.32),ry+9+i*10,5-i,0,7);c.fill();c.stroke()}
   }else if(!ex){
    c.beginPath();c.moveTo(-dir*7,ry-.8);c.quadraticCurveTo(xx*.63,ry+yy*.3,xx,ry+yy);c.quadraticCurveTo(xx*.62,ry+yy*.2,dir*12,ry-.8);c.fill();c.stroke()
   }
  }
 }else{c.rotate(-.05);c.shadowColor=ink;c.shadowBlur=8}
 c.guideTarget=c.guide[j];lines.forEach((str,i)=>{
  const dy=(i-(lines.length-1)*.5)*sz*1.11
  if(sfx){c.font=sz+'px Choc';c.lineWidth=5;c.strokeStyle=ink;c.textBaseline='middle';c.textAlign='center';c.strokeText(str,0,dy)}
  text(c,str,0,dy+.5,sz+'px '+font,sfx?ochre:cap?'#fffaf0':ink,'center',Math.min(bw,w-13))
 })
 c.guideTarget=null;c.restore()
}

async function render(n,cfg,scale=2){
 await ready
 const {s,l}=cfg
 const sheet=mk(500*scale,800*scale),c=sheet.getContext('2d',{alpha:false})
 c.scale(scale,scale);c.lineJoin='round';c.lineCap='round';c.imageSmoothingQuality='high'
 const pg=BOOK.pages[n-1]
 const guide=c.guide=pg.cues.map(()=>({lines:[]}))
 const ids=pg.cues.map((q,j)=>tile(n,j,q,cfg))
 const keys=(n===1?[101,147]:n===2?[116]:n===3?[2,3,33]:n===4?[124,39,35]:ids).map(id=>sprite(id,s)[0])
 const a=await materials(keys)
 if(n<=4)return {sheet,areas:front(c,n,cfg,a,pg),guide}
 const [ink,paper,accent,ochre,cool]=EDITIONS[s-1].colors
 const light=[3,4,7,9,11,15,17,19].includes(l),back=light?paper:ink,fg=light?ink:paper
 const ch=BOOK.chapters.filter(t=>t.start<=n).pop()
 box(c,0,0,500,800,back)
 text(c,'CH. '+('0'+ch.number).slice(-2),16,22,'13px Mono',fg,'left')
 text(c,ch.title.toUpperCase(),94,22,'16.5px Intertitre',fg,'left')
 text(c,('00'+n).slice(-3),484,22,'13px Mono',fg,'right')
 box(c,78,14,1,16,fg)
 if(l===18)for(let y=42;y<780;y+=24)for(let x of [6,486])box(c,x,y,8,13,paper,2)
 const frames=PLANS[l-1][n-1]
 for(const [j,f] of frames.entries()){
  const {x,y,w,h}=f,id=ids[j],q=pg.cues[j]
  c.save();c.translate(x+w/2,y+h/2)
  if([9,11].includes(l))c.rotate((j%2?-1:1)*(l===9?.038:.011))
  c.translate(-w/2,-h/2)
  form(c,w,h,l,j)
  const contour=new Path2D(),matrix=c.getTransform()
  form(contour,w,h,l,j)
  const zone=new Path2D()
  zone.addPath(contour,{a:matrix.a/scale,b:matrix.b/scale,c:matrix.c/scale,d:matrix.d/scale,e:matrix.e/scale,f:matrix.f/scale})
  guide[j].panel=zone
  if([9,17,7,13,14,4,20,11,15].includes(l)){
   c.save();c.strokeStyle=l===13||l===14?cool:l===4||l===17?ochre:l===9?'#fff':fg
   if(l===9||l===13){c.shadowColor=l===9?'#13080690':accent;c.shadowBlur=15;c.shadowOffsetY=3}
   c.lineWidth=l===9?10:l===13?3:l===17?6:3;c.stroke();c.restore()
  }
  c.clip()
  const cap=q.kind==='narration',bottom=cap&&j%2&&h>180
  const head=!bottom&&f.bh?Math.min(h*.395,(f.bh+11)*.87):0
  const base=bottom&&f.bh?Math.min(h*.34,f.bh*.78):0
  const ht=h-head-base
  if(id){
   const portrait=[2,3,4,8,9,11,18,19,21,22,31,32,33,34,35,36,37,38,39,40,41,42].includes(id)
   const z=portrait&&n>6&&id!==11?1+.047*((n+j)%4):1
   const focus=portrait?.443:[114,112,103,127].includes(id)?.6:[116,130,147,148].includes(id)?.36:.5
   const reflect=portrait&&id!==11&&![8,21,9,18,19].includes(id)&&n>6&&(n*3+j)%5<2
   const pos=[8,21,18,19,22].includes(id)?.514:portrait?.505:.5
   box(c,0,0,w,h,ink)
   const pad=true
   const ww=pad?Math.min(w,ht*(portrait?1.66:1.57)):w
   const hh=pad?Math.min(ht,w*(portrait?1.62:1.47)):ht
   const xx=(w-ww)*.5,yy=head+(ht-hh)*.5
   if(ww<w||hh<ht){
    shot(c,a,id,s,0,0,w,h,pos,focus,1.3,reflect)
    box(c,0,0,w,h,ink+'db')
    box(c,xx-2,yy-2,ww+4,hh+4,ochre)
   }
   shot(c,a,id,s,xx,yy,ww,hh,pos,focus,z,reflect)
   if(head>0)gradient(c,0,head+7,ink,ink+'44',w)
   if(base>0)gradient(c,h-base-4,base+5,ink+'30',ink,w)
  }
  c.save();c.translate(0,head);marks(c,w,ht,id,q,cfg);c.restore()
  c.restore()
 }
 pg.cues.forEach((q,j)=>ballon(c,q,frames[j],cfg,j))
 return {sheet,areas:frames.map(f=>[f.x,f.y,f.w,f.h]),guide}
}
function page(n,cfg,scale=2){
 const key=[cfg.s,cfg.l,cfg.m,cfg.o,cfg.e,n,scale].join('-')
 return remember(sheets,key,15,async()=>{
  const {sheet,areas,guide}=await render(n,cfg,scale)
  const src=sheet.toDataURL('image/jpeg',.927);sheet.width=0;return {src,areas,guide}
 })
}
async function detail(id,cfg,w,h,tag){
 await ready
 let s=cfg.s,key=sprite(id,s)[0],a=await materials([key])
 const cv=mk(w,h),c=cv.getContext('2d')
 c.imageSmoothingQuality='high'
 shot(c,a,id,s,0,0,w,h,.5,id===20?.55:.465)
 if(tag){
  c.save();c.scale(w/290,w/290)
  marks(c,290,h*290/w,id,{k:id===118?'.flight':'Lu',t:id===118?'':'On y va !'},cfg);c.restore()
 }
 return cv.toDataURL('image/jpeg',.92)
}
return {load,render,page,ready,detail,tile,defaults,atlas}
})()

