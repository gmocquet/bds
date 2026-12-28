'use strict'
const $ = s=>document.querySelector(s)
const {pages, progression:key} = window.ALBUM
const audio = $('audio'), book = $('main'), dialog = $('dialog')
const small = matchMedia('(max-width:700px), (max-aspect-ratio: 1/1)')
const params = new URLSearchParams(location.search)
let saved = {}
try { saved=JSON.parse(localStorage.getItem(key)) || {} } catch {}
let n=1, speed=1, token=0, lastSaved=-1
let playing=false
document.title=$('h1').textContent=ALBUM.titre
const save = finished=>{
 try{localStorage.setItem(key,JSON.stringify({n,t:audio.currentTime,finished,speed}))}catch{}
}
function rate(x){
 speed=Math.round(Math.max(.6, Math.min(2,x))*10)/10
 audio.playbackRate=speed
 $('#vitesse').textContent=speed.toFixed(1)+'×'
}
function button(){
 $('#jouer').textContent=playing?'Pause':(audio.ended&&n===pages.length?'Relire':'Lire')
}
function play(){
 const id=token
 playing=true
 button()
 audio.play().catch(()=>{
  if(id===token && playing){playing=false;button()}
 })
}
function stop(){
 playing=false
 audio.pause()
 save(audio.ended&&n===pages.length)
 button()
}
function toggle(){
 if(playing)stop()
 else if(audio.ended&&n===pages.length)go(1,0,true)
 else play()
}
function show(turn){
 const start=small.matches ? n : n-(n-1)%2
 book.replaceChildren()
 book.classList.remove('tourne')
 for(let i=start;i<=Math.min(pages.length,start+(small.matches?0:1));i++){
  const article=document.createElement('article')
  const page=pages[i-1]
  const img=new Image()
  img.src=page.image
  img.alt='Page '+i+' · '+page.chapitre
  article.append(img)
  page.bulles.forEach((b,j)=>{
   const [x,y,w,h]=b.zone
   const target=document.createElement('button')
   target.dataset.id=i+'-'+j
   target.setAttribute('aria-label', [ALBUM.roles[b.role],b.texte||b.type].filter(Boolean).join(' · '))
   target.style.cssText='left:'+x/10+'%;top:'+y/16+'%;width:'+w/10+'%;height:'+h/16+'%'
   target.onclick=()=>go(i,b.debut,true)
   article.append(target)
  })
  book.append(article)
 }
 if(turn){void book.offsetWidth;book.classList.add('tourne')}
 $('output').textContent=n+' / '+pages.length
 $('#avant').disabled=n===1
 $('#apres').disabled=n===pages.length
}
function go(num,t=0,start=playing){
 const next=Math.max(1,Math.min(pages.length,Math.floor(num)||1))
 const turn=!!book.childElementCount&&(small.matches||Math.ceil(n/2)!==Math.ceil(next/2))&&n!==next
 token++
 audio.pause()
 n=next
 lastSaved=-1
 audio.src=pages[n-1].audio
 audio.currentTime=Number.isFinite(t)&&t>=0?t:0
 rate(speed)
 show(turn)
 playing=false
 button()
 if(start)play()
}
audio.ontimeupdate=()=>{
 if(audio.readyState<1)return
 const i=pages[n-1].bulles.findIndex(q=>q.debut<=audio.currentTime&&audio.currentTime<q.fin)
 book.querySelectorAll('button').forEach(el=>el.classList.toggle('active',el.dataset.id===n+'-'+i))
 if(lastSaved!==Math.floor(audio.currentTime)){
  lastSaved=Math.floor(audio.currentTime)
  save(false)
 }
}
audio.onended=()=>{
 if(playing&&n<pages.length)go(n+1,0,true)
 else stop()
}
audio.onerror=()=>{playing=false;button();$('output').textContent='Audio indisponible'}
small.onchange=()=>show(false)
$('#jouer').onclick=toggle
$('#avant').onclick=()=>go(n-1)
$('#apres').onclick=()=>go(n+1)
$('#moins').onclick=()=>{rate(speed-.1);save(false)}
$('#plus').onclick=()=>{rate(speed+.1);save(false)}
$('#plein').onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
 }catch{$('#plein').textContent='Indisponible'}
}
document.onfullscreenchange=()=>{$('#plein').textContent=document.fullscreenElement?'Quitter':'Plein écran'}
document.addEventListener('keydown',ev=>{
 if(dialog.open||ev.metaKey||ev.ctrlKey||ev.altKey||ev.repeat)return
 const commands={ArrowRight:'apres',ArrowLeft:'avant',' ':'jouer',f:'plein','+':'plus','-':'moins'}
 const id=commands[ev.key]
 if(id){ev.preventDefault();$('#'+id).click()}
})
function add(tag,text,num){
 const el=document.createElement(tag)
 el.textContent=text
 if(num)el.onclick=()=>{dialog.close();go(num)}
 $('section').append(el)
}
add('h2','Sommaire')
pages.forEach((p,i)=>{
 if(p.chapitre!==pages[i-1]?.chapitre)add('button',p.chapitre+' · p. '+(i+1),i+1)
})
if(ALBUM.analyse.length)add('h2',ALBUM.rubrique)
for(const a of ALBUM.analyse){
 add('h3',[a.rubrique,a.titre].filter(Boolean).join(' · '))
 add('p',a.texte)
 if(a.objection)add('p',(a.precision||'Correction')+' · '+a.objection)
 add('small',a.source)
 add('button','Voir p. '+a.page,a.page)
 for(const n of a.liens||[])add('button','Voir aussi p. '+n,n)
}
add('h2','Crédits')
add('p',ALBUM.credits)
$('#options').onclick=()=>{stop();dialog.showModal()}
addEventListener('pagehide',()=>save(audio.ended&&n===pages.length))
rate(Number(saved.speed)||1)
const resume=!params.has('page')&&!saved.finished
go(resume?Number(saved.n)||1:Number(params.get('page'))||1,resume?Number(saved.t)||0:0,params.has('lecture')||params.has('page'))
