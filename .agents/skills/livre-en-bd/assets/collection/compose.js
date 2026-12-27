'use strict'
// Compatible avec les contrats de lecture, d’export PDF et de contrôle de la collection.
window.ART = Object.create(null)
window.PRESS = (()=>{
 const defaults=BOOK.defaut
 const ready=Promise.all([['BD','Barlow-Medium.ttf'],['Titre','Modern.ttf']].map(async ([name,path])=>{
  const face=await new FontFace(name,'url('+path+')').load()
  document.fonts.add(face)
 }))
 const pending=new Map(), images=new Map()
 function load(url){
  if(!pending.has(url)){
   const task=new Promise((ok,bad)=>{
    const script=document.createElement('script')
    script.src=url
    script.onload=()=>{script.remove();ok()}
    script.onerror=()=>{script.remove();bad(Error('Ressource indisponible · '+url))}
    document.head.append(script)
   })
   pending.set(url,task)
   task.finally(()=>pending.delete(url)).catch(()=>{})
  }
  return pending.get(url)
 }
 async function picture(id){
  if(!images.has(id)){
   const promise=(async()=>{
    await load('art/'+id+'.js')
    const img=new Image()
    img.src=ART[id]
    delete ART[id]
    await img.decode()
    return img
   })()
   images.set(id,promise)
   promise.catch(()=>images.delete(id))
   if(images.size>26)images.delete(images.keys().next().value)
  }
  return images.get(id)
 }
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
 function art(ctx,img,[x,y,w,h],center){
  const k=Math.max(w/img.width,h/img.height)
  ctx.drawImage(img,x+(w-img.width*k)*center[0],y+(h-img.height*k)*center[1],img.width*k,img.height*k)
 }
 function annotate(ctx,box,panel,cfg){
  const [x,y,w,h]=box
  const factor=Math.min(1,Math.min(w,h)/420)
  ctx.lineCap='round'
  for(const [key,level] of [['traits',cfg.m],['objets',cfg.o]]){
   if(!level)continue
   const lines=panel[key]
   for(const [a,b,c,d] of lines.slice(0,Math.ceil(lines.length*level/3))){
    const X=x+c*w,Y=y+d*h,k=.4+.2*level
    ctx.beginPath();ctx.moveTo(X+(a-c)*w*k,Y+(b-d)*h*k);ctx.lineTo(X,Y)
    ctx.lineWidth=(level+4)*factor;ctx.strokeStyle='#fff9ea';ctx.stroke()
    ctx.lineWidth=(level+1)*factor;ctx.strokeStyle='#18141d';ctx.stroke()
   }
  }
  if(!cfg.e)return
  for(const [a,b,tag] of panel.signes){
   ctx.save()
   ctx.translate(x+w*a,y+h*b)
   ctx.scale(factor*(.5+.25*cfg.e),factor*(.5+.25*cfg.e))
   ctx.rotate(-.16)
   ctx.lineWidth=4;ctx.strokeStyle='#18141d';ctx.fillStyle='#ffcb53'
   if(tag==='sueur'||tag==='éclair'){
    const shape=new Path2D(tag==='sueur'?'M0 -26Q-28 10 0 16Q25 12 0 -26':'M-6 -36L18 -36 2 -6 22 -6 -16 38 -7 5 -25 5Z')
    if(tag==='sueur')ctx.fillStyle='#9ee9ff'
    ctx.fill(shape);ctx.stroke(shape)
   }else if(tag==='surprise'){
    for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(32,0);ctx.stroke();ctx.rotate(-.6)}
   }else{
    ctx.font='bold 59px BD';ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.strokeText(tag,0,0);ctx.fillText(tag,0,0)
   }
   ctx.restore()
  }
 }
 function lettering(ctx,cue,slot,maxHeight,cover){
  const [x,y,w,h]=slot
  const width=w-42
  const start=cover?65:cue.kind==='effet'?52:cue.kind==='narration'?33:38
  for(let size=start;size>=24;size--){
   ctx.font=(cue.kind==='effet'?'bold ':'')+size+'px '+(cover?'Titre':'BD')
   const rows=[]
   for(const paragraph of cue.t.replace(/ ([!?])/g,'\u00a0$1').split('\n')){
    let row=''
    for(const word of paragraph.split(' ')){
     const trial=(row+' '+word).trim()
     if(row&&ctx.measureText(trial).width>width){rows.push(row);row=word}else row=trial
    }
    rows.push(row)
   }
   const widest=Math.ceil(Math.max(...rows.map(s=>ctx.measureText(s).width)))
   const step=Math.ceil(1.13*size)
   const height=rows.length*step+30
   if(widest<=width&&height<=maxHeight)return {rows,step,width:Math.max(76,widest+42),height,font:ctx.font}
  }
  throw Error('Bulle trop longue à la taille minimale · '+cue.t.slice(0,50))
 }
 function drawBubbles(ctx,cues,frame,cover){
  const [x,y,w,h]=frame
  const used=[],areas=[]
  const texts=cues.filter(q=>q.kind!=='silence')
  for(const q of cues){
   if(q.kind==='silence'){
    areas.push([x/2,y/2,w/2,h/2])
    continue
   }
   const [u,v,sw,sh]=q.rect
   const off=12
   const maxHeight=h-2*off
   let item
   const desired=clamp(sw*w,120,w-2*off)
   for(const limit of [desired,w-2*off]){
    try{
     const s=lettering(ctx,q,[x,y,limit,h],maxHeight,cover)
     const left=clamp(x+(u+sw/2)*w-s.width/2,x+off,x+w-off-s.width)
     const low=y+off,high=y+h-off-s.height
     const ideal=clamp(y+(v+sh/2)*h-s.height/2,low,high)
     const options=[ideal,low,high,...used.flatMap(b=>[b.y+b.h+10,b.y-10-s.height])]
     options.sort((a,b)=>Math.abs(a-ideal)-Math.abs(b-ideal))
     const top=options.find(t=>t>=low&&t<=high&&used.every(b=>
        b.x+b.w+8<=left||b.x>=left+s.width+8||t>=b.y+b.h+8||t+s.height+8<=b.y))
     if(top!==undefined){item={...s,x:left,y:top,w:s.width,h:s.height};break}
    }catch(err){if(!err.message.startsWith('Bulle trop longue'))throw err}
   }
   if(!item)throw Error('Revoir la bulle ou le découpage · '+q.t.slice(0,55))
   used.push(item)
   const bx=item.x,by=item.y,bw=item.w,bh=item.h
   ctx.save()
   ctx.strokeStyle='#15141b';ctx.lineWidth=3.5
   ctx.fillStyle=({effet:'#ffd55d',narration:'#ffebbe','pensée':'#f1f8ff'})[q.kind]||'#fffef8'
   const cloud=q.kind==='pensée'
   if(q.tip){
    const px=x+w*q.tip[0],py=y+h*q.tip[1],t=py>by+bh/2?by+bh-7:by+7
    const m=clamp(px,bx+25,bx+bw-25)
    if(cloud){
     for(const [r,rad] of [[.45,10],[.72,7],[.92,4]]){
      ctx.beginPath();ctx.arc(m+(px-m)*r,t+(py-t)*r,rad,0,Math.PI*2);ctx.fill();ctx.stroke()
     }
    }else if(q.kind==='parole'){
     ctx.beginPath();ctx.moveTo(m-13,t);ctx.lineTo(px,py);ctx.lineTo(m+13,t)
     ctx.fill();ctx.stroke()
    }
   }
   ctx.beginPath()
   if(cloud){
    // Coquilles sur les quatre côtés de la pensée.
    const corners=[[bx,by],[bx+bw,by],[bx+bw,by+bh],[bx,by+bh],[bx,by]]
    ctx.moveTo(bx,by)
    for(let i=0;i<4;i++){
     const [a,b]=corners[i],[c,d]=corners[i+1]
     const count=Math.ceil(Math.hypot(c-a,d-b)/44),dx=(c-a)/count,dy=(d-b)/count
     for(let j=0;j<count;j++)ctx.quadraticCurveTo(a+dx*(j+.5)+dy*.38,b+dy*(j+.5)-dx*.38,a+dx*(j+1),b+dy*(j+1))
    }
   }else{
    ctx.roundRect(bx,by,bw,bh,q.kind==='parole'?Math.min(bh*.42,46):6)
   }
   ctx.fill();ctx.stroke()
   ctx.fillStyle='#16141e';ctx.font=item.font;ctx.textAlign='center';ctx.textBaseline='middle'
   item.rows.forEach((line,i)=>ctx.fillText(line,bx+bw/2,by+15+item.step*(i+.5)))
   ctx.restore()
   areas.push([bx/2,by/2,bw/2,bh/2])
  }
  return areas
 }
 async function render(n,cfg=defaults,scale=2){
  await ready
  const pg=BOOK.pages[n-1]
  const frames=pg.plans[cfg.l-1]
  const sheet=document.createElement('canvas')
  sheet.width=500*scale;sheet.height=800*scale
  const ctx=sheet.getContext('2d',{alpha:false})
  ctx.scale(scale/2,scale/2)
  ctx.fillStyle=EDITIONS[cfg.s-1].colors[0];ctx.fillRect(0,0,1000,1600)
  const areas=[]
  const images=await Promise.all(pg.panels.map(p=>picture((p.expressions[cfg.e]||p.images)[cfg.s-1])))
  for(const [i,p] of pg.panels.entries()){
   const box=frames[i]
   ctx.save()
   ctx.beginPath();ctx.rect(...box);ctx.clip()
   art(ctx,images[i],box,p.centre)
   annotate(ctx,box,p,cfg)
   areas.push(...drawBubbles(ctx,pg.cues.slice(p.first,p.end),box,n===1))
   ctx.lineWidth=7;ctx.strokeStyle='#17151a';ctx.strokeRect(...box)
   ctx.restore()
  }
  return {sheet,areas}
 }
 async function page(n,cfg,scale){
  const {sheet,areas}=await render(n,cfg,scale)
  const src=sheet.toDataURL('image/jpeg',.942)
  sheet.width=0
  return {src,areas}
 }
 return {load,ready,defaults,page,render}
})()
