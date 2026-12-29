'use strict'

// Un seul calque pour la page active, dupliqué dans le zoom sans modifier le dessin.
function creerGuideAudio(marks){
 let panel=read('guide.case',true)!==false, focus=read('guide.bulle',true)!==false, words=read('guide.karaoke',true)!==false
 const pattern=/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu
 const detailImage=$('detail'), zoomWrap=document.createElement('div')
 zoomWrap.className='guide-zoom';detailImage.before(zoomWrap);zoomWrap.append(detailImage)
 function layer(){
  const el=document.createElement('canvas')
  el.width=1000;el.height=1600;el.className='guide-layer';el.setAttribute('aria-hidden','true')
  return el
 }
 const overlay=layer(),zoom=layer(),ctx=overlay.getContext('2d')
 let last='',lastCap='',lastWord=-1,capWords=[]
 const sample=()=>
  '<div class="guide-options" role="group" aria-label="Suivi de la lecture audio">'+
  '<div class="guide-title">'+icon('sound')+'Suivi de la lecture</div>'+
  '<div class="guide-sample'+(panel?' is-panel':'')+(focus?' is-lit':'')+(words?' is-sung':'')+'" aria-hidden="true"><img src="'+artAt(cfg.s,11)+'" alt=""><div class="guide-lozenge"><span class="guide-then">Regarde</span> <span class="guide-now">le</span> <span>ciel !</span></div></div>'+
  switcher('guidePanel',panel,'Éclairer la case entière')+
  switcher('guideBubble',focus,'Éclairer la bulle en cours')+
  switcher('guideWords',words,'Karaoké mot à mot')+
  '<small class="guide-more">Le cadre turquoise suit le dessin, le contour doré suit la bulle. Le karaoké fonctionne aussi sans sous-titres.</small></div>'
 function change(name,b){
  let key,v,cls
  if(name==='guidePanel'){key='guide.case';cls='is-panel';v=panel=!panel}
  else if(name==='guideBubble'){key='guide.bulle';cls='is-lit';v=focus=!focus}
  else {key='guide.karaoke';cls='is-sung';v=words=!words}
  write(key,v)
  b.setAttribute('aria-checked',String(v))
  b.closest('.guide-options').querySelector('.guide-sample').classList.toggle(cls,v)
  statusMsg(read(key,null)===v?'Enregistré sur cet appareil':'Réglage actif pour cette session · stockage indisponible')
  last='';lastCap=''
 }
 function reset(){
  panel=focus=words=true;write('guide.case',true);write('guide.bulle',true);write('guide.karaoke',true)
  clear()
 }
 function clear(){
  if(overlay.parentElement||last){
   overlay.remove();zoom.remove()
   leaves.forEach(el=>el.classList.remove('guide-muted'))
  }
  if(lastCap)$('caption').textContent=$('caption').textContent
  last='';lastCap='';capWords=[];lastWord=-1
 }
 function paintCaption(key,line,word){
  const host=$('caption')
  if(!subtitles||!words||host.hidden){lastCap='';return}
  if(lastCap!==key||!host.firstElementChild){
   host.replaceChildren();let j=0;capWords=[]
   for(const hit of line.t.matchAll(pattern)){
    host.append(document.createTextNode(line.t.slice(j,hit.index)))
    const node=document.createElement('span');node.textContent=hit[0];host.append(node);capWords.push(node)
    j=hit.index+hit[0].length
   }
   host.append(document.createTextNode(line.t.slice(j)));lastCap=key;lastWord=-2
  }
  if(lastWord!==word){
   capWords.forEach((s,i)=>s.className=i===word?'guide-word':i<word?'guide-said':'')
   lastWord=word
  }
 }
 function region(g,line){
  if(g.path)return g.path
  const path=new Path2D()
  let [x,y,w,h]=line.area
  if(current===1){
   path.roundRect(15,27,470,244,17)
   if(document.documentElement.hasAttribute('data-child'))path.roundRect(62,690,376,53,15)
  }else if(line.kind==='effet'&&g.lines.length){
   const f=g.lines[0];path.roundRect(-f.max/2-2,-parseFloat(f.font)*.8,f.max+4,parseFloat(f.font)*1.6,9)
  }else path.roundRect(Math.max(4,x-2),Math.max(4,y-2),Math.min(w+4,496-x),Math.min(h+4,796-y),9)
  return path
 }
 function paintPanel(g,i){
  const path=g.panel||new Path2D()
  if(!g.panel){
   if(current===3||current===4)path.roundRect(9,90+Math.floor(i/2)*230,482,221,11)
   else path.roundRect(5,5,490,790,10)
  }
  ctx.save()
  ctx.fillStyle='rgba(10,9,29,.37)';ctx.fillRect(0,0,500,800)
  ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#000';ctx.fill(path)
  ctx.globalCompositeOperation='source-over';ctx.lineJoin='round'
  ctx.strokeStyle='#10152e';ctx.lineWidth=7;ctx.stroke(path)
  ctx.strokeStyle='#6bf5da';ctx.lineWidth=4;ctx.shadowColor='#27ddca';ctx.shadowBlur=14;ctx.stroke(path)
  ctx.restore()
 }
 function illuminate(g,line){
  const path=region(g,line)
  ctx.save()
  ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#000';ctx.fill(path)
  ctx.globalCompositeOperation='source-over';ctx.lineJoin='round'
  ctx.strokeStyle='#171329ef';ctx.lineWidth=7;ctx.stroke(path)
  ctx.strokeStyle='#ffcf53';ctx.lineWidth=4.4;ctx.shadowColor='#ffad25';ctx.shadowBlur=14;ctx.stroke(path)
  ctx.restore()
 }
 // Les mesures reprennent la police et la largeur exacte passées à fillText.
 function layout(g,line){
  if(g.words)return g.words
  const runs=[]
  let index=0
  for(const a of g.lines){
   ctx.font=a.font
   const size=parseFloat(a.font),raw=ctx.measureText(a.txt).width
   const ratio=Math.min(1,a.max/Math.max(1,raw))
   const x0=a.x-(a.align==='center'?raw*ratio/2:a.align==='right'?raw*ratio:0)
   const author=a.txt.startsWith('A L D O U S')
   let pos=author?(line.t.match(pattern)||[]).length-2:index
   const hits=author?a.txt.matchAll(/A L D O U S|H U X L E Y/g):a.txt.matchAll(pattern)
   for(const token of hits){
    const l=token.index,r=l+token[0].length
    const x=x0+ctx.measureText(a.txt.slice(0,l)).width*ratio
    const w=ctx.measureText(a.txt.slice(l,r)).width*ratio
    const count=a.txt==='I'&&current===5?2:1
    runs.push({a,x,w,size,at:pos,to:pos+count})
    pos+=count
   }
   if(!author)index=pos
  }
  g.words=runs
  return runs
 }
 function ink(g,line,word){
  if(word<0)return
  const runs=layout(g,line)
  for(const run of runs){
   const {a,x,w,size,at,to}=run
   if(word<at)continue
   const h=size*.99,y=a.y-h*.5
   const hot=word<to
   if(!hot){
    const dark=a.color.startsWith('#fff')||a.color.startsWith('#fffa')||current===3||current===4
    ctx.fillStyle=dark?'#6aebcf':'#087b70'
    ctx.beginPath();ctx.roundRect(x,a.y+size*.433,w,Math.max(1.15,size*.064),1);ctx.fill()
    continue
   }
   ctx.save()
   const pad=Math.min(1.65,size*.068)
   ctx.beginPath();ctx.roundRect(x-pad,y,w+2*pad,h,Math.min(4,size*.16))
   ctx.fillStyle='#ffda60';ctx.fill()
   ctx.clip()
   ctx.font=a.font;ctx.textBaseline='middle';ctx.textAlign=a.align
   ctx.fillStyle='#13152b'
   ctx.fillText(a.txt,a.x,a.y,a.max)
   ctx.restore()
  }
 }
 function update(i){
  const line=part().cues[i]
  if(mode!=='reader'||loaded!==current||finished||voice.ended||(!panel&&!focus&&!words)||!line?.guide||(!line.t&&!panel)||(!wanted&&position===0)){
   clear();return
  }
  const host=leaves.find(el=>Number(el.dataset.page)===current&&el.firstElementChild)
  if(!host){clear();return}
  const choice=selection(line),stamp=marks[current-1]?.[i]?.[choice]
  let word=-1
  const elapsed=(position-line.at)*100
  if(words&&stamp?.length&&elapsed>=stamp[0]){
   // Après le dernier mot, ne garder que les soulignements jusqu’à la réplique suivante.
   word=stamp.findLastIndex(t=>t<=elapsed)
  }
  const key=current+'-'+i+'-'+choice
  paintCaption(key,line,word)
  const frame=key+'-'+panel+'-'+word+'-'+focus+'-'+words+'-'+$('large').open
  if(last===frame&&overlay.parentElement===host)return
  last=frame
  const g=line.guide
  ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,500,800)
  if(panel)paintPanel(g,i)
  ctx.save()
  if(g.matrix)ctx.transform(...g.matrix)
  else ctx.translate(g.x||0,g.y||0)
  if(g.rotation){
   const {x,y,angle}=g.rotation
   ctx.translate(x,y)
   ctx.rotate(angle)
   ctx.translate(-x,-y)
  }
  if(focus&&line.t)illuminate(g,line)
  if(words&&line.t)ink(g,line,word)
  ctx.restore()
  leaves.forEach(el=>el.classList.toggle('guide-muted',panel&&host!==el))
  if(overlay.parentElement!==host)host.append(overlay)
  overlay.dataset.cue=key;overlay.dataset.word=String(word)
  overlay.dataset.panel=String(panel);overlay.dataset.focus=String(focus);overlay.dataset.karaoke=String(words)
  if($('large').open){
   if(!zoom.isConnected)zoomWrap.append(zoom)
   const z=zoom.getContext('2d')
   z.clearRect(0,0,zoom.width,zoom.height);z.drawImage(overlay,0,0)
  }else zoom.remove()
 }
 return {update,clear,reset,change,sample,zoomWrap}
}
