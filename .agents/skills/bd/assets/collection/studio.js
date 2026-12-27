'use strict'
const hub=$('hub'),studio=$('studio'),sample=$('sample')
const levels=['Sans traits','Discrets','Marqués','Très vifs']
const expr=['Retenues','Naturelles','Expressives','Intenses']
const themes=EDITIONS.map(t=>t.id).sort((a,b)=>(b===PRESS.defaults.s)-(a===PRESS.defaults.s))
const labels=['Thèmes','Dessin','Découpage','Mouvement','Voix et sons','Lecture']
const sublabels=['20 associations conseillées','20 styles graphiques','20 mises en page','Gestes et expressions','Distribution et ambiance','Affichage et lecture']
let resumeInfo=null,settingsEntry=null
const printParams=()=>({s:cfg.s,l:cfg.l,m:cfg.m,e:cfg.e,o:cfg.o})
const favLabel=()=>{const v=read('favori4',null);return v?'<button class="textLink" data-fav>Retrouver mon signet · p. '+v.n+' →</button>':''}
function stopSample(){
 sid++;sample.pause()
 if(playingSample){playingSample.innerHTML=icon('play');playingSample.setAttribute('aria-pressed','false');playingSample=null}
 if(sample.src?.startsWith('blob:'))URL.revokeObjectURL(sample.src)
 sample.removeAttribute('src')
}
sample.onended=stopSample
function castList(key){
 const row=voices[key]||['Première voix','Seconde interprétation']
 return row.map((name,i)=>'<option value="'+i+'" '+(i===(cfg.voices[key]||0)?'selected':'')+'>'+name+'</option>').join('')
}
async function previewSound(b){
 const same=b===playingSample;stopSample();if(same)return
 const token=sid
 playingSample=b;b.innerHTML=icon('pause');b.setAttribute('aria-pressed','true')
 try{
  if(b.dataset.fx){sample.src='sfx/'+b.dataset.fx+'.wav';sample.volume=fxLevel}
  else{
   const r=b.dataset.voice
   let [n,i]=demo[r]||[0,0]
   if(!n||pages[n-1].cues[i]?.r!==r){
    const opts=pages.flatMap((p,n)=>p.cues.map((q,i)=>({n:n+1,i,...q}))).filter(q=>q.r===r).sort((a,b)=>Math.abs(a.t.length-48)-Math.abs(b.t.length-48))
    ;({n,i}=opts[0])
   }
   await PRESS.load('audio/'+n+'.js')
   if(token!==sid)return
   const bytes=audioBytes(SON[n][i][selection(pages[n-1].cues[i])])
   sample.src=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));sample.volume=voiceLevel
  }
  sample.playbackRate=b.dataset.fx?1:speed
  await sample.play()
 }catch(err){if(token===sid){stopSample();statusMsg('Extrait indisponible. Réessaie dans un instant.')}}
}
function openIndex(){
 $('indexlist').innerHTML=chapters.map((ch,j)=>'<button data-go="'+ch.start+'" aria-current="'+(ch===chapter(current))+'"><small>'+(ch.number?pad(ch.number):'–')+'</small><span>'+esc(ch.title)+'</span><small>'+ch.start+'</small></button>').join('')
 contents.showModal()
 $('indexlist').querySelector('[aria-current=true]')?.scrollIntoView({block:'center'})
}
$('indexlist').onclick=e=>{let b=e.target.closest('button');if(b){contents.close();if(mode==="reader")navigate(+b.dataset.go);else backToBook(+b.dataset.go,true)}}
$('toSettings').onclick=()=>{contents.close();route('settings')}
$('home').onclick=()=>route('home');$('settings').onclick=()=>route('settings')
$('analyse').onclick=()=>route('analysis')
$('expandBtn').onclick=fullscreen
function statusMsg(s='Enregistré sur cet appareil'){
 if(!$('saveFlag'))return
 $('saveFlag').textContent=s
}
function snapshot(){
 let k=part().cues.findLastIndex(q=>q.at<=position)
 k=Math.max(0,k)
 const q=part().cues[k]
 return {n:current,k,portion:(position-q.at)/q.d[selection(q)],play:wanted}
}
function backToBook(n,play){
 let place=here(),p=resumeInfo,t=0
 if(n==null){
  if(p){
   n=p.n;calculate();let q=pages[n-1].cues[p.k];t=q.at+p.portion*q.d[selection(q)]
  }else{n=place.finished?1:place.n;t=place.finished?0:place.t}
 }
 const start=play??(p?.play??true)
 resumeInfo=null;present(n,t,start)
}
function route(which,reset=true){
 if(mode==='reader'){
  resumeInfo=snapshot();if(wanted)pause()
  if(!loaded||turning){++token;turning=false;canvas.hidden=true}
  $('veil').hidden=true
  peekPage=current<=4?samplePage:Math.min(N-1,base(current)-(base(current)-1)%2)
 }
 stopSample();mode=which;studio.hidden=false;document.body.classList.add('inStudio')
 document.body.classList.remove('sleep')
 document.querySelectorAll('body>header,body>main,body>footer').forEach(el=>el.inert=true)
 $('quitStudio').hidden=!resumeInfo
 document.querySelectorAll('.links button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.route===which)))
 let path=which==='home'?'accueil':which==='settings'?'settings':'analyse'
 try{history.replaceState(null,'','?vue='+path)}catch{}
 if(reset)studio.scrollTop=0
 if(which==='settings')settings()
 if(which==='analysis')showAnalysis()
 if(which==='home')home()
}
$('quitStudio').onclick=()=>backToBook()
function circles(t){return '<span class="swatch">'+t.colors.map(c=>'<i style="background:'+c+'"></i>').join('')+'</span>'}
function settings(){
 hub.innerHTML='<div class="wrap edit"><div class="settingHead"><div><p class="eyebrow">RÉGLAGES &nbsp; / &nbsp; '+esc(BOOK.public)+'</p><h1>Choisir mon style</h1></div><div class="cta"><span id="saveFlag" aria-live="polite">Sauvegarde locale automatique</span><button class="prime" data-read>'+icon('play')+(resumeInfo?'Retour au livre':'Lire ma version')+'</button></div></div><div class="tabs" id="tabs">'+labels.map((t,i)=>'<button data-tab="'+i+'">'+t+'</button>').join('')+'</div><div class="desk"><div id="options"></div><div class="monitor"><div class="previewTitle"><span>APERÇU DU LIVRE</span><button data-peek="-2" aria-label="Aperçu précédent">←</button><span id="range"></span><button data-peek="2" aria-label="Aperçu suivant">→</button></div><button id="live" aria-label="Lire à partir des pages de l’aperçu"><img alt=""><img alt=""></button><div id="summary"></div><div class="cta"><button class="outline" data-readpeek>Lire ces pages</button><button class="textLink" data-reset>Réinitialiser</button></div></div></div></div>'
 showTab()
}
function heading(t,desc=''){return '<h2>'+t+'</h2>'+(desc?'<p>'+desc+'</p>':'')}
function segmented(key,arr,val){
 return '<div class="segments">'+arr.map((t,i)=>'<button data-param="'+key+'" data-val="'+i+'" aria-pressed="'+(val===i)+'">'+t+'</button>').join('')+'</div>'
}
function switcher(k,v,t){return '<button class="toggle" role="switch" aria-checked="'+v+'" data-toggle="'+k+'"><span>'+t+'</span><i></i></button>'}
function slider(k,v,t){return '<label class="volume"><span>'+t+'</span><input type="range" min="0" max="100" step="1" value="'+Math.round(v*100)+'" data-slide="'+k+'"><output>'+Math.round(v*100)+' %</output></label>'}
function voiceRows(rs){
 return rs.map(key=>'<div class="voiceRow"><span>'+esc(roles[key])+'</span><select data-cast="'+key+'" aria-label="Voix de '+esc(roles[key])+'">'+castList(key)+'</select><button class="listen" data-voice="'+key+'" aria-label="Écouter '+esc(roles[key])+'">'+icon('play')+'</button></div>').join('')
}
function showTab(){
 stopSample();const opt=$('options'),s=cfg.s,t=EDITIONS[s-1],l=EDITIONS[cfg.l-1]
 $('tabs').querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===tab)))
 let body=''
 if(tab<3){
  body=heading(sublabels[tab],tab===0?'Chaque thème propose un dessin, un découpage, des effets et une voix de narration. Les autres voix restent les tiennes.':tab===1?t.art:l.pace)
  body+='<div class="gridCards">'+(tab===2?EDITIONS.map(i=>i.id):themes).map(s=>tileMarkup(s,['theme','style','cut'][tab])).join('')+'</div>'
 }else if(tab===3){
  body=heading('Mouvement et émotions','Les trois effets se règlent séparément. Clique sur une intensité pour comparer.')
  for(const [key,caption,hint] of [['m','Gestes des personnages','Course, foulard, mains, mouvements de tête'],['o','Déplacement des objets','Trajectoires et vitesse des objets'],['e','Expressions et émotions','Regards, tension du visage, sueur et signes de surprise']]){
   body+='<div class="mood">'+thumbnail(BOOK.exemples[key],printParams())+'<div><h3>'+caption+'</h3><p>'+hint+'</p>'+segmented(key,key==='e'?expr:levels,cfg[key])+'</div></div>'
  }
 }else if(tab===4){
  body=heading('Voix et sons','Écoute une réplique avant de choisir. Voix françaises locales, répliques et pensées.')
  body+='<div class="stack">'+switcher('effects',effects,'Bruitages')+slider('fx',fxLevel,'Volume des effets')+'<div class="fxlist">'+Object.entries(BOOK.sons).map(([k,v])=>'<span><button class="listen" data-fx="'+k+'" aria-label="Écouter '+v+'">'+icon('play')+'</button>'+esc(v)+'</span>').join('')+'</div>'+slider('voice',voiceLevel,'Volume des voix')+'</div><h3 class="castTitle">Voix principales</h3>'+voiceRows(principals)+'<details><summary>Autres rôles</summary>'+voiceRows(speaking.slice(principals.length))+'</details><button class="textLink" data-original>Rétablir les voix de départ</button>'
 }else{
  body=heading('Lecture et affichage','En plein écran, déplace la souris ou touche la page pour retrouver les commandes.')
  body+='<div class="stack">'+switcher('auto',autoplay,'Tourner les pages automatiquement')+switcher('subtitles',subtitles,'Transcrire la bulle en cours')+'<h3>Affichage</h3>'+segmented('display',['Deux pages','Une page'],Number(single))+'<h3>Vitesse de lecture</h3><div class="speeds"><button data-rate="-1">−</button><strong>'+String(speed).replace('.',',')+'×</strong><button data-rate="1">+</button><button data-rate="0">Vitesse normale</button></div><button data-expand class="outline">'+(isFull()?'Quitter le plein écran':'Plein écran')+' · F</button></div><div class="stack"><h3>Raccourcis</h3><p>Espace pour lire ou faire une pause, flèches pour feuilleter, M pour les gestes, F pour le plein écran, + et − pour la vitesse. Clique sur une bulle pour la réécouter.</p>'+favLabel()+'<button data-dl class="outline">Télécharger le livre</button></div>'
 }
 opt.innerHTML=body;fillPreviews();preview()
}
async function preview(){
 const id=++previewId
 const a=EDITIONS[cfg.s-1],l=EDITIONS[cfg.l-1],n=peekPage
 const el=$('live')
 $('summary').innerHTML='<h3>'+a.name+' <em>/</em> '+l.layout+'</h3><p>'+a.art+'</p><p>'+l.pace+'</p><small>Narration · '+(voices.Z?.[cfg.voices.Z||0]||voices.Z?.[0]||'—')+' &nbsp; / &nbsp; '+(effects?'Avec bruitages':'Sans bruitages')+'</small>'
 $('range').textContent=n+' – '+(n+1)
 document.querySelectorAll('[data-peek]').forEach(x=>x.disabled=n+(+x.dataset.peek)<1||n+(+x.dataset.peek)>N-1)
 el.classList.add('loading')
 const cc=printParams()
 try{
  const fresh=await Promise.all([n,n+1].map(n=>PRESS.page(n,cc,1.3)))
  if(id===previewId){Array.from(el.children).forEach((im,i)=>im.src=fresh[i].src);el.classList.remove('loading')}
 }catch(e){if(id===previewId){el.classList.remove('loading');statusMsg('Aperçu indisponible');console.error(e)}}
}

function setTheme(s){
 const t=EDITIONS[s-1],{m,o,e,z}=t.preset
 Object.assign(cfg,{s,l:s,e,m,o});cfg.voices.Z=Math.min(z,(voices.Z?.length||1)-1);changed();calculate()
}
function saveVisible(){changed();statusMsg()}
function fullSetting(){fullscreen()}
studio.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return
 const d=b.dataset
 if(d.route){if(d.route==='settings'&&mode==='home')tab=0;route(d.route);return}
 if('read'in d){backToBook();return}
 if('theme'in d){
  setTheme(+d.theme)
  if(mode==='home'){tab=0;peekPage=samplePage;route('settings')}
  else{showTab();statusMsg('Thème appliqué · réglages enregistrés')}
  return
 }
 if('dl'in d){openDownloads();return}
 if('fav'in d){
  const m=read('favori4',null);if(m){Object.assign(cfg,m.cfg);resumeInfo=null;present(m.n,m.t,true)}
  return
 }
 if('chaps'in d){openIndex();return}
 if('go'in d){backToBook(+d.go,true);return}
 if('expand'in d){fullSetting();return}
 if('tab'in d){
  tab=+d.tab
  if(tab===3)peekPage=samplePage
  if(tab===2&&peekPage<5)peekPage=samplePage
  showTab();b.scrollIntoView({block:'nearest',inline:'nearest'});return
 }
 if('style'in d||'cut'in d){
  if(d.style)cfg.s=+d.style
  if(d.cut)cfg.l=+d.cut
  saveVisible();showTab();return
 }
 if('peek'in d){peekPage=bound(peekPage+(+d.peek),1,N-1);preview();return}
 if(b.id==='live'||'readpeek'in d){backToBook(peekPage,true);return}
 if('param'in d){
  if(d.param==='display'){single=!!+d.val;write('single',single)}
  else{cfg[d.param]=+d.val;peekPage=BOOK.exemples[d.param];changed()}
  statusMsg();showTab();return
 }
 if('toggle'in d){
  if(d.toggle==='effects'){effects=!effects;write('fx',effects);stopFX()}
  if(d.toggle==='auto'){autoplay=!autoplay;write('auto',autoplay)}
  if(d.toggle==='subtitles'){subtitles=!subtitles;write('subtitles',subtitles)}
  configure();statusMsg();showTab();return
 }
 if('rate'in d){setSpeed(+d.rate?speed+.1*(+d.rate):1);showTab();return}
 if('reset'in d){
  Object.assign(cfg,PRESS.defaults,{voices:{}})
  single=phone.matches;effects=autoplay=true;speed=voiceLevel=1;fxLevel=.66;subtitles=false
  for(const [key,val] of Object.entries({speed,single,fx:effects,auto:autoplay,subtitles,voiceLevel,fxLevel}))write(key,val)
  configure();calculate();saveVisible();showTab();return
 }
 if('original'in d){cfg.voices={};calculate();saveVisible();showTab();return}
 if(d.voice||d.fx){previewSound(b);return}
 if(mode==='analysis')analysisClick(b)
})
studio.addEventListener('change',ev=>{
 const el=ev.target
 if(el.dataset.cast){
  const k=el.dataset.cast;cfg.voices[k]=+el.value
  calculate();saveVisible();preview()
  stopSample();previewSound(el.nextElementSibling)
 }
})
studio.addEventListener('input',ev=>{
 const el=ev.target
 if(el.dataset.slide){
  const val=+el.value/100
  if(el.dataset.slide==='fx'){fxLevel=val;write('fxLevel',val)}
  else{voiceLevel=val;write('voiceLevel',val)}
  el.nextElementSibling.textContent=el.value+' %'
  if(playingSample)sample.volume=playingSample.dataset.fx?fxLevel:voiceLevel
  configure();statusMsg()
 }
})
document.addEventListener('keydown',ev=>{
 if(ev.repeat||ev.ctrlKey||ev.altKey||ev.metaKey||document.querySelector('dialog[open]')||ev.target.matches('input,select,textarea'))return
 if(ev.key==='Escape'&&document.body.classList.contains('immerse')){fullscreen();return}
 if(mode==='reader')return
 if(ev.key.toLowerCase()==='f'){ev.preventDefault();fullscreen()}
 if(ev.key==='Escape'){if(resumeInfo)backToBook();else route('home')}
 if(mode==='settings'&&['ArrowLeft','ArrowRight'].includes(ev.key)){ev.preventDefault();peekPage=bound(peekPage+(ev.key==='ArrowLeft'?-2:2),1,N-1);preview()}
})
const from=params.get('vue')
const routeName=location.pathname.split('/').pop()
if(from)route(({analyse:'analysis',settings:'settings',accueil:'home'})[from]||'home')
else if((!isZip&&routeName==='lire.html')||params.has('lecture')||params.has('page')){
 const pageParam=num('page',saved.n,1,N)
 const n=pageParam
 present(n,params.has('page')?0:saved.t,true)
}else route(({ 'settings.html':'settings','analyse.html':'analysis'})[routeName]||'home')

