'use strict';
const $=id=>document.getElementById(id);
const {pages,roles,chapters}=window.BOOK,N=pages.length;let duration=BOOK.duration;
const shapes={
 list:'M8 6h13M8 12h13M8 18h13M3 6h.4M3 12h.4M3 18h.4',down:'m6 9 6 6 6-6',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
 single:'M6 3H18V21H6Z',zoom:'M20 20l-5-5M10 7v6M7 10h6M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
 sound:'M3 10v4m4-8v12m5-15v18m5-13v8m4-6v4',quiet:'M3 10v4M7 8v9M12 12v9m5-13v4m4-2v4M3 3l18 18',
 full:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',exit:'M10 4v6H4m16 0h-6V4M4 14h6v6m4 0v-6h6',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
 play:'M6 4Q6 2 8 3L21 11Q22.5 12 21 13L8 21Q6 22 6 20Z',
 pause:'M5 4Q5 3 6 3H9Q10 3 10 4V20Q10 21 9 21H6Q5 21 5 20ZM14 4Q14 3 15 3H18Q19 3 19 4V20Q19 21 18 21H15Q14 21 14 20Z',
 next:'M4 5Q4 3 6 4L17 11Q18 12 17 13L6 20Q4 21 4 19ZM18 4H21V20H18Z',
 prev:'M20 5Q20 3 18 4L7 11Q6 12 7 13L18 20Q20 21 20 19ZM6 4H3V20H6Z',
 text:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM6 11h5m4 0h3m-12 5h2m4 0h6',
 minus:'M5 12h14',plus:'M5 12h14M12 5v14',x:'M5 5l14 14m0-14L5 19',save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4'
};
const icon=k=>'<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" '+(['next','prev','play','pause'].includes(k)?'fill="currentColor"':'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"')+'><path d="'+shapes[k]+'"/></svg>';
document.querySelectorAll('i[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const file=location.protocol==='file:';
const isZip=file||document.documentElement.hasAttribute('data-offline');
if(isZip)document.querySelectorAll('.online').forEach(x=>x.hidden=true);
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('mondes4.'+k))??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem('mondes4.'+k,JSON.stringify(v))}catch{}};
const bound=(n,m=1,M=N)=>Math.max(m,Math.min(M,n)), pad=n=>String(n).padStart(2,'0');
const fmt=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
const chapter=n=>chapters.filter(c=>c.start<=n).pop();
const chapterTitle=c=>c.number?'Ch. '+pad(c.number)+' · '+c.title:c.title;
const atTime=t=>{const n=pages.findIndex(p=>p.offset>t);return n<0?N:Math.max(n,1)};
const phone=matchMedia('(max-aspect-ratio: 9/10)');
const params=new URLSearchParams(location.search);
const num=(name,d,min,max)=>params.has(name)&&Number.isInteger(+params.get(name))?bound(+params.get(name),min,max):d;
const chosen=read('edition',{}),saved=read('place4',{n:1,t:0})
const cfg={...PRESS.defaults,...chosen,voices:{...chosen.voices}}
cfg.s=num('style',cfg.s,1,20);cfg.l=num('rythme',params.has('style')?cfg.s:cfg.l,1,20)
cfg.m=num('traits',cfg.m,0,3);cfg.o=num('objets',cfg.o,0,3);cfg.e=num('emotion',cfg.e,0,3)
const changed=()=>{write('edition',cfg)}
let single=read('single',phone.matches),speed=read('speed',1),effects=read('fx',true),subtitles=read('subtitles',false),autoplay=read('auto',true),fxLevel=read('fxLevel',.66),voiceLevel=read('voiceLevel',1)
let album=[],opened=false,mode='home',lastOpen=null
function selection(q){return Math.min(q.d.length-1,Math.max(0,cfg.voices[q.r]||0))}
function calculate(){
 let t=0
 for(const p of pages){
  p.offset=t;let a=0
  for(const q of p.cues){q.at=a;a+=q.d[selection(q)]}
  p.dur=a;t+=a
 }
 duration=t
}
calculate()
let current=1,shown=0,displaySingle=single,wanted=false,loaded=0,position=0,liveCue='',sounded='',finished=false,token=0,playRequest=0;
const book=$('book'),voice=$('audio'),seek=$('seek'),leaves=[$('a'),$('b')],canvas=$('turn');
const part=()=>pages[current-1], base=n=>single?n:n-(n-1)%2;
const save=()=>{if(opened&&loaded===current)write('place4',{n:current,t:position,finished,cue:Math.max(0,part().cues.findLastIndex(q=>q.at<=position))})}
let toastTimer;
function notify(s,ms=2000){
 clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=s;
 toastTimer=setTimeout(()=>$('toast').hidden=true,ms);
}
const fxFiles={};
for(const key of ['paper','glass','bell','lock','wave','heart','boom']){
 const a=new Audio('sfx/'+key+'.wav');a.preload='auto';
 a.volume={paper:.26,glass:.31,bell:.31,lock:.37,wave:.29,heart:.36,boom:.36}[key];a.dataset.max=a.volume;fxFiles[key]=a;
}
function stopFX(){for(const a of Object.values(fxFiles))a.pause()}
function sound(k){if(!effects||!k)return;const a=fxFiles[k];a.currentTime=0;a.play().catch(()=>{})}
function configure(){
 voice.volume=voiceLevel
 Object.values(fxFiles).forEach(a=>a.volume=Math.min(1,+a.dataset.max*fxLevel/.66))

 $('sound').innerHTML=icon(effects?'sound':'quiet');$('sound').setAttribute('aria-pressed',String(effects));
 $('sound').title=effects?'Couper les bruitages':'Activer les bruitages';
 $('layout').innerHTML=icon(single?'single':'book');$('layout').title=single?'Afficher deux pages':'Afficher une page';
 $('captions').setAttribute('aria-pressed',String(subtitles));
 $('rate').textContent=String(speed).replace('.',',')+'×';voice.defaultPlaybackRate=speed;voice.playbackRate=speed;voice.preservesPitch=true;
 $('slow').disabled=speed<=.6;$('fast').disabled=speed>=2;
}
$('sound').onclick=()=>{effects=!effects;if(!effects)stopFX();write('fx',effects);configure();notify(effects?'Bruitages activés':'Bruitages coupés')};
function setSpeed(v){speed=bound(Math.round(v*10)/10,.6,2);write('speed',speed);configure()}
$('fast').onclick=()=>setSpeed(speed+.1);$('slow').onclick=()=>setSpeed(speed-.1);$('rate').onclick=()=>setSpeed(1);
$('captions').onclick=()=>{subtitles=!subtitles;write('subtitles',subtitles);configure();liveCue='';sync()};
function changeLayout(value){single=value;configure();navigate(current,position,false)}
$('layout').onclick=()=>{write('single',!single);changeLayout(!single);notify(single?'Une page':'Double page',1200)};
phone.addEventListener('change',()=>{if(read('single',null)===null){if(mode==='reader')changeLayout(phone.matches);else single=phone.matches}});
function updateControls(){
 if(current>0){keepUrl();setFavorite()}
 $('play').innerHTML=icon(finished?'play':wanted?'pause':'play');
 if(!wanted)document.body.classList.remove('sleep');const text=finished?'Recommencer':wanted?'Pause':'Lecture';
 $('play').setAttribute('aria-label',text);$('play').title=text+' (Espace)';
 document.body.classList.toggle('playing',wanted);
 const start=base(current),end=single?start:Math.min(start+1,N);
 $('prev').disabled=$('back').disabled=start===1;
 $('next').disabled=$('forward').disabled=end===N;
 $('chapter').textContent=chapterTitle(chapter(current));
 $('pages').textContent=(single?'Page '+current:'Pages '+start+' – '+end)+' / '+N;
 book.setAttribute('aria-label',$('pages').textContent);
}
const guideAudio=creerGuideAudio(REPERES)
function sync(){
 const q=part().cues;let i=q.length-1;
 while(i>0&&position+.003<q[i].at)i--;
 const line=q[i], key=current+':'+i;
 if(liveCue!==key){
  liveCue=key;
  const speaker=roles[line.r]||(line.kind==='effet'?'Bruitage':'Silence');
  $('speaker').textContent=line.kind==='pensée'?'Pensée · '+speaker:speaker;
  $('speaker').title=$('speaker').textContent;
  book.querySelectorAll('.speaking').forEach(el=>el.classList.remove('speaking'));
  document.getElementById('cue-'+current+'-'+i)?.classList.add('speaking');
  $('caption').textContent=line.t;$('caption').hidden=!(subtitles&&line.t);
 }
 if(wanted&&!voice.paused&&sounded!==key&&loaded===current){sounded=key;if(position-line.at<.5)sound(line.fx)}
 guideAudio.update(i)
 const t=part().offset+position;
 if(!scrub){seek.value=t;$('elapsed').textContent=fmt(t);$('rail').style.setProperty('--pct',(t/duration*100)+'%')}
}
const artCache=new Map(),audioCache=new Map();
function imagePage(n){
 if(!artCache.has(n)){
  const img=new Image();img.draggable=false;img.alt='Page '+n+' · '+chapterTitle(chapter(n));img.src=album[n-1];
  artCache.set(n,img);
 }
 return artCache.get(n)
}
const audioBytes=str=>Uint8Array.from(atob(str),ch=>ch.charCodeAt(0))
function getSound(n){
 if(!audioCache.has(n)){
  const pick=pages[n-1].cues.map(selection)
  const x=PRESS.load('audio/'+n+'.js').then(()=>{
   const bytes=SON[n].map((row,i)=>audioBytes(row[pick[i]]))
   return URL.createObjectURL(new Blob(bytes,{type:'audio/mpeg'}))
  })
  audioCache.set(n,x)
 }
 return audioCache.get(n)
}
function forget(n){
 const p=audioCache.get(n)
 p?.then(src=>URL.revokeObjectURL(src)).catch(()=>{})
 audioCache.delete(n)
}
let revision=0
async function getArt(n){
 if(n<1||n>N||album[n-1])return
 const id=revision
 const data=await PRESS.page(n,{...cfg})
 if(id!==revision)return
 album[n-1]=data.src
 pages[n-1].cues.forEach((q,j)=>{q.area=data.areas[j];q.guide=data.guide[j]})
}
async function prepare(n){
 const a=base(n)
 await Promise.all([getArt(a),!single&&getArt(a+1)])
}
function warm(){
 for(const n of [current+1,current+2])if(n<=N)getSound(n).catch(()=>forget(n))
 for(let i=shown-2;i<=shown+3;i++){
  if(i>=1&&i<=N)getArt(i).then(()=>{if(album[i-1])imagePage(i)}).catch(()=>{})
 }
 for(const n of artCache.keys())if(Math.abs(n-shown)>5){artCache.delete(n);delete album[n-1]}
 for(const [n,p] of audioCache)if(Math.abs(n-current)>3)forget(n)
}
function drawPage(n,leaf){
 const image=imagePage(n);
 leaf.replaceChildren(image);leaf.dataset.page=n;
 leaf.className='leaf'+(n<6?' front':'')+(n===1?' cover':'');
 pages[n-1].cues.forEach((q,i)=>{
  const [x,y,w,h]=q.area,btn=document.createElement('button');
  btn.className='hit'+(q.kind==='pensée'?' thought':'');
  btn.classList.toggle('storyText',q.kind==='narration');btn.classList.toggle('empty',!q.t);btn.id='cue-'+n+'-'+i;
  btn.setAttribute('aria-label','Lire · '+(roles[q.r]||'Ambiance')+' · '+q.t);
  Object.assign(btn.style,{left:x/5+'%',top:y/8+'%',width:w/5+'%',height:h/8+'%',zIndex:w*h>290000?'0':'1'});
  btn.onclick=()=>{if(swiped)return;wanted=true;navigate(n,q.at,false)};
  leaf.append(btn)
 });
}
function display(n){
 const start=base(n);
 book.classList.toggle('single',single);drawPage(start,leaves[0]);
 if(!single&&start<N)drawPage(start+1,leaves[1]);else leaves[1].replaceChildren();
 shown=start;displaySingle=single;liveCue='';
}
const motion=matchMedia('(prefers-reduced-motion: reduce)');
// Bend a sheet around the spine. Each strip projects a section of the front
// or the reverse, depending on the direction of its local surface normal.
async function flip(target,serial){
 const dir=target>shown?1:-1;
 const old=leaves[dir>0&&!single?1:0].querySelector('img');
 const rev=imagePage(dir>0?target:target+(single?0:1));
 const other=imagePage(target+(dir>0&&!single?1:0));
 await Promise.all([old,rev,other].map(im=>im.decode().catch(()=>{})));
 if(serial!==token)return;
 if(!old.naturalWidth||!rev.naturalWidth||!other.naturalWidth)return;
 const W=canvas.width=Math.ceil(book.clientWidth*1.1*Math.min(devicePixelRatio,2));
 const H=canvas.height=Math.ceil(book.clientHeight*1.12*Math.min(devicePixelRatio,2));
 const ctx=canvas.getContext('2d'),h=H/1.12,w=W/1.1/(single?1:2);
 const spine=single?(dir>0?.05*w:1.05*w):W/2,y0=(H-h)*.5;
 const strips=Math.ceil(w/2.5),time=single?410:590;
 let begin;
 if(single)drawPage(target,leaves[0]);else drawPage(target+(dir>0?1:0),leaves[dir>0?1:0]);
 sound('paper');canvas.hidden=false;
 await new Promise(resolve=>{
  function frame(now){
   if(serial!==token)return resolve();
   begin??=now;
   const t=Math.min(1,(now-begin)/time);
   const p=(1-Math.cos(t*Math.PI))*.5,angle=p*Math.PI*(single?.5:1);
   const fold=Math.sin(p*Math.PI),extent=Math.cos(angle);
   ctx.clearRect(0,0,W,H);
   const curve=u=>u*extent+.235*fold*Math.sin(u*Math.PI);
   const edge=spine+dir*w*extent;
   const shadow=ctx.createLinearGradient(edge-dir*w*.18,0,edge+dir*w*.26,0);
   shadow.addColorStop(0,'rgba(0,0,18,0)');shadow.addColorStop(.4,'rgba(0,0,18,'+(.56*fold)+')');shadow.addColorStop(1,'rgba(0,0,18,0)');
   ctx.fillStyle=shadow;ctx.fillRect(spine+dir*w*-1,y0,dir*w*2,h);
   for(let z=0;z<strips;z++){
    const u=z/strips,v=(z+1)/strips;
    let x=curve(u),x2=curve(v);
    const front=x2>x;
    if(single&&!front)continue;
    const im=front?old:rev,ww=im.naturalWidth;
    const src=(dir>0)===front?u:1-v;
    const xx=spine+w*Math.min(dir*x,dir*x2),width=Math.abs(x2-x)*w+.85;
    const bend=fold*(Math.sin(u*Math.PI)*.029+.019*u);
    const y=y0-bend*h,hh=h*(1+1.6*bend);
    ctx.drawImage(im,Math.max(0,src*ww),0,ww/strips,im.naturalHeight,xx,y,width,hh);
    const k=fold*(.19+.23*Math.cos(5*u-2.1*p));
    ctx.fillStyle='rgba(12,5,28,'+Math.max(0,k)+')';ctx.fillRect(xx,y,width,hh);
    ctx.fillStyle='rgba(255,230,245,'+(.22*fold*Math.pow(Math.sin(Math.PI*u),6))+')';ctx.fillRect(xx,y,width,hh);
   }
   if(t<1)requestAnimationFrame(frame);else resolve();
  }
  frame(performance.now());
 });
}
let turning=false;
async function navigate(n,t=0,animate=true){
 n=bound(n);const serial=++token;
 voice.pause();stopFX();playRequest++;$('veil').hidden=true;
 if(turning){canvas.hidden=true;display(current);turning=false}
 current=n;loaded=0;finished=false;position=bound(t,0,part().dur-.03);liveCue=sounded='';
 updateControls();sync();
 const spinner=setTimeout(()=>{if(serial===token)$('veil').hidden=false},320)
 let src
 try{[src]=await Promise.all([getSound(n),prepare(n)])}
 catch(err){
  if(serial===token){console.error(err);forget(n);wanted=false;updateControls();notify('Page indisponible. Relance la lecture pour réessayer.',4500)}
  return
 }finally{clearTimeout(spinner);if(serial===token)$('veil').hidden=true}
 if(serial!==token)return

 const start=base(n);
 if(start!==shown||displaySingle!==single){
  if(animate&&shown&&displaySingle===single&&!motion.matches&&!document.hidden){
   turning=true;try{await flip(start,serial)}catch(e){console.warn(e)}
   if(serial!==token)return;
   turning=false;canvas.hidden=true;
  }
  display(n);
 }
 if(serial!==token)return;
 sync();warm();
 if($('large').open)zoomPage();

 if(serial!==token)return;
 const offset=position
 const reuse=voice.src===src && !voice.error && voice.readyState>=1
 voice.onloadedmetadata=null
 if(!reuse)voice.src=src
 voice.playbackRate=speed
 loaded=n
 function seekReady(){
  if(serial!==token||voice.src!==src)return
  voice.onloadedmetadata=null
  voice.playbackRate=speed
  if(reuse||offset>0)voice.currentTime=offset
  sync()
 }
 if(voice.readyState>=1)seekReady()
 else voice.onloadedmetadata=seekReady
 if(wanted)startVoice();
 save();
}
async function startVoice(){
 if(loaded!==current||!wanted)return;
 const req=++playRequest;
 try{
  await voice.play();
  if(req===playRequest)sync();
 }catch(e){
  if(req!==playRequest||e.name==='AbortError')return;
  wanted=false;updateControls();sync();
  notify('Appuie sur Lecture ou sur la barre d’espace pour démarrer le son.',4500);
 }
}
function pause(){
 wanted=false;playRequest++;
 if(loaded===current&&!voice.onloadedmetadata&&!voice.ended)position=voice.currentTime;
 voice.pause();stopFX();updateControls();sync();save()
}
function toggle(){
 if(!album.length&&loaded!==0)return;
 if(wanted){pause();return}
 wanted=true;wake();updateControls();
 if(finished){navigate(1);return}
 if(voice.ended&&current<N){navigate(current+1);return}
 if(voice.error||!loaded){forget(current);navigate(current,position,false);return}
 startVoice()
}
function step(d){if(!album.length)return;const n=base(current)+d*(single?1:2);if(n>=1&&n<=N)navigate(n)}
$('back').onclick=$('prev').onclick=()=>step(-1);$('forward').onclick=$('next').onclick=()=>step(1);
$('play').onclick=toggle;
voice.addEventListener('ended',()=>{
 guideAudio.clear()
 if(!wanted||!voice.ended||loaded!==current)return;
 if(current<N){if(!autoplay&&(single||current%2===0)){pause();notify('Fin de la page · Espace pour poursuivre');return}navigate(current+1)}
 else{finished=true;position=part().dur;pause();sync();notify('Fin du livre · Retrouve les clés de lecture dans Analyse',3700)}
});
voice.addEventListener('error',()=>{if(loaded===current){pause();notify('Audio indisponible. Relancez la lecture pour réessayer.')}});
function follow(){
 if(loaded===current&&!voice.onloadedmetadata&&voice.readyState>=1&&!voice.ended&&voice.currentTime!==position){
  position=voice.currentTime;sync()
 }
}
voice.ontimeupdate=follow;voice.onplaying=()=>{follow();sync()};
let lastSaved=0,lastSync=0,frameId=0
function tick(now){
 frameId=0
 if(!wanted||voice.paused||voice.ended)return
 if(now-lastSync>=27){follow();lastSync=now}
 if(now>lastSaved+3000){save();lastSaved=now}
 frameId=requestAnimationFrame(tick)
}
voice.addEventListener('playing',()=>{if(!frameId)frameId=requestAnimationFrame(tick)})
window.addEventListener('pagehide',save);
let scrub=false,wasPlaying=false,swiped=false,down=null;
function timeline(){seek.max=duration;$('duration').textContent=fmt(duration);$('markers').replaceChildren();
for(const c of chapters.filter(c=>c.number)){
 let m=document.createElement('span');m.style.left=pages[c.start-1].offset/duration*100+'%';$('markers').append(m);
}
}timeline();function tooltip(t){
 const n=atTime(t),el=$('peek'),offset=bound(t/duration*seek.clientWidth,Math.min(96,seek.clientWidth/2),Math.max(seek.clientWidth-96,seek.clientWidth/2));
 el.textContent=fmt(t)+' · p. '+n+' · '+chapter(n).title;el.style.left=offset+'px';el.hidden=false
}
seek.onpointermove=e=>{if(!scrub&&e.pointerType==='mouse')tooltip(duration*e.offsetX/seek.clientWidth)};
seek.onpointerleave=()=>{if(!scrub)$('peek').hidden=true};
seek.oninput=()=>{
 if(!scrub){scrub=true;wasPlaying=wanted;pause()}
 $('rail').style.setProperty('--pct',(seek.value/duration*100)+'%');$('elapsed').textContent=fmt(+seek.value);tooltip(+seek.value)
};
seek.onchange=()=>{
 const t=+seek.value,n=atTime(t);scrub=false;wanted=wasPlaying;$('peek').hidden=true;navigate(n,t-pages[n-1].offset,false)
};
book.onpointerdown=e=>{swiped=false;down=[e.clientX,e.clientY]};
book.onpointerup=e=>{
 if(!down)return;
 const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;
 if(Math.abs(dx)>40&&Math.abs(dx)>1.4*Math.abs(dy)){swiped=true;step(dx<0?1:-1)}
};book.onpointercancel=()=>{down=null};
const contents=$('contents'),go=$('go'),large=$('large');
function keepUrl(){
 if(mode!=='reader'||!opened)return
 const p=new URLSearchParams({style:cfg.s,rythme:cfg.l,page:current,traits:cfg.m,objets:cfg.o,emotion:cfg.e,livre:1})
 try{history.replaceState(null,'','?'+p)}catch{}
}
function setFavorite(){
 const mark=read('favori4',null)
 $('star').setAttribute('aria-pressed',String(mark?.n===current))
 $('star').title=mark?.n===current?'Retirer le marque-page':'Marquer cette page et ses réglages'
}
$('star').onclick=()=>{
 const yes=$('star').getAttribute('aria-pressed')!=='true'
 write('favori4',yes?{n:current,t:position,cfg}:null);setFavorite();notify(yes?'Marque-page enregistré dans Settings':'Marque-page retiré')
}
function invalidate(){
 revision++;album=[];artCache.clear();shown=0
 for(const [n] of audioCache)forget(n)
}
function present(n,t=0,start=true){
 changed();stopSample();mode='reader';opened=true
 $('studio').hidden=true;document.body.classList.remove('inStudio')
 document.querySelectorAll('body>header,body>main,body>footer').forEach(el=>el.inert=false)
 invalidate();configure();calculate();timeline()
 wanted=start;wake();navigate(n,t,false)
}
$('motion').onclick=()=>{if(loaded!==current)return;cfg.m=(cfg.m+1)%4;present(current,position,wanted);notify('Gestes · '+levels[cfg.m])}
$('chapters').onclick=()=>openIndex()
function openDownloads(){
 const art=EDITIONS[cfg.s-1]
 $('pdfTitle').innerHTML='Créer le PDF · '+art.name+'<small>'+N+' pages · '+EDITIONS[cfg.l-1].layout+' · Sans audio</small>'
 $('saveSpread').hidden=mode!=='reader'
 $('saveBook').showModal()
}
$('downloads').onclick=openDownloads
$('saveSpread').onclick=async()=>{
 const left=current-(current-1)%2
 const sheet=document.createElement('canvas');sheet.width=2000;sheet.height=1600
 const ctx=sheet.getContext('2d')
 for(let i=0;i<2;i++){await getArt(left+i);let im=imagePage(left+i);await im.decode();ctx.drawImage(im,i*1000,0)}
 const a=document.createElement('a');a.href=sheet.toDataURL('image/jpeg',.965);a.download='Le-Meilleur-des-mondes-'+pad(cfg.s)+'-'+pad(cfg.l)+'-p'+left+'.jpg';a.click()
}
$('of').textContent='/ '+N;$('number').max=N;
$('pages').onclick=()=>{go.showModal();$('number').value=current;$('number').focus();$('number').select()};
go.querySelector('form').onsubmit=e=>{e.preventDefault();go.close();navigate(+$('number').value)};
for(const d of [contents,go,large,$('saveBook')]){
 d.querySelector('.close').onclick=()=>d.close();
 d.onclick=e=>{if(e.target===d&&d!==large){const box=d.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)d.close()}}
}
let magnify=1;
function scale(v){
 magnify=bound(v,.65,3);guideAudio.zoomWrap.style.width='max('+Math.round(magnify*96)+'%, '+Math.round(680*magnify)+'px)';
 $('smaller').disabled=magnify<=.65;$('larger').disabled=magnify>=3;
}
function zoomPage(){
 $('lp').disabled=current===1;$('ln').disabled=current===N;
 $('pageZoom').textContent=current+' / '+N;$('detail').src=album[current-1];
 $('zoomArea').scrollTo(0,0);sync();
}
large.addEventListener('close',()=>{if(mode==='reader')sync()})
$('zoom').onclick=()=>{large.showModal();scale(innerWidth>760?.9:.75);zoomPage()};
$('larger').onclick=()=>scale(magnify*1.25);$('smaller').onclick=()=>scale(magnify/1.25);
$('lp').onclick=()=>navigate(current-1,0,false);$('ln').onclick=()=>navigate(current+1,0,false);
async function fullscreen(){
 if(document.body.classList.contains('immerse')){document.body.classList.remove('immerse');checkFull();return}
 try{
  if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
  else await (document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement);
 }catch{document.body.classList.add('immerse');checkFull();notify('Lecture immersive · F pour quitter')}
}
function checkFull(){
 const active=!!isFull();wake();document.body.classList.toggle('isFull',active);if($('expand'))$('expand').textContent=active?'Quitter le plein écran':'Plein écran';
 $('full').innerHTML=icon(active?'exit':'full');$('full').title=active?'Quitter le plein écran (F)':'Plein écran (F)';
}
$('full').onclick=fullscreen;document.onfullscreenchange=checkFull;document.onwebkitfullscreenchange=checkFull;
document.addEventListener('keydown',e=>{
 if(mode!=="reader"||!album.length||e.ctrlKey||e.altKey||e.metaKey||$('saveBook').open||go.open||contents.open||e.target.matches('input:not([type=range]),textarea,select'))return;
 if(e.code==='Space'||e.key===' '){e.preventDefault();if(!e.repeat)toggle()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();const d=e.key==='ArrowRight'?1:-1;
  if(large.open){if(current+d>=1&&current+d<=N)navigate(current+d,0,false)}else step(d)
 }
 if(e.key.toLowerCase()==='f'&&!e.repeat)fullscreen()
 if(e.key==='+')setSpeed(speed+.1);
 if(e.key==='-')setSpeed(speed-.1);
});
window.addEventListener('keydown',e=>{if(mode==='reader'&&!document.querySelector('dialog[open]')&&!e.ctrlKey&&!e.metaKey&&e.key.toLowerCase()==='m'&&!e.repeat)$('motion').click()});
let rest
function wake(){
 clearTimeout(rest);document.body.classList.remove('sleep')
 rest=setTimeout(()=>{if(mode==='reader'&&wanted&&isFull()&&!document.querySelector('dialog[open]'))document.body.classList.add('sleep')},2900)
}
function isFull(){return document.fullscreenElement||document.webkitFullscreenElement||document.body.classList.contains('immerse')}
for(const t of ['pointermove','pointerdown','keydown','touchstart'])window.addEventListener(t,wake,{passive:true})
configure();
