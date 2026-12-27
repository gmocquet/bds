// Éléments du studio dont le contenu dépend de l’album.
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const samplePage=BOOK.extrait
const voices=Object.fromEntries(Object.entries(BOOK.voix).map(([id,row])=>[id,row.map(esc)]))
const speaking=Object.keys(roles).filter(r=>pages.some(p=>p.cues.some(q=>q.r===r)))
const principals=speaking.slice(0,8)
const demo={}
const here=()=>read('place4',{n:1,t:0})
let tab=0,peekPage=samplePage,openedSettings=false,previewId=0,drawId=0,playingSample=null,sid=0,volumeTimer
function thumbnail(n,option){
 return '<img alt="" data-vue="'+n+'" data-option="'+encodeURIComponent(JSON.stringify(option))+'">'
}
function fillPreviews(){
 const batch=++drawId
 const queue=Array.from(hub.querySelectorAll('img[data-vue]'))
 async function worker(){
  while(queue.length&&batch===drawId){
   const el=queue.shift(),opts=JSON.parse(decodeURIComponent(el.dataset.option))
   try{
    el.src=(await PRESS.page(+el.dataset.vue,opts,.83)).src
   }catch(error){el.alt='Planche à vérifier';console.error(error)}
  }
 }
 worker();worker()
}
function tileMarkup(s,kind){
 const t=EDITIONS[s-1],lay=kind==='cut',pres=kind==='theme'
 const active=lay?cfg.l===s:pres?cfg.l===s&&cfg.s===s:cfg.s===s
 const option={...printParams(),...(lay?{l:s}:pres?{s,l:s,...t.preset}:{s})}
 return '<button class="option '+kind+'" data-'+kind+'="'+s+'" aria-pressed="'+active+'"><span class="picture">'+thumbnail(samplePage,option)+'</span><span class="title">'+pad(s)+' · '+esc(lay?t.layout:t.name)+'</span><span class="sub">'+esc(lay?t.pace:pres?t.layout:t.art)+'</span>'+(lay?'':circles(t))+'</button>'
}
function home(){
 const p=here(),label=p.n>1&&!p.finished?'Reprendre · page '+p.n:'Lire et écouter'
 const back=isZip?'':'<a style="display:inline-block;margin:18px 2% 0;color:var(--gold)" href="'+esc(BOOK.retour)+'">← Bibliothèque</a>'
 const opt=printParams()
 hub.innerHTML='<div class="wrap homeView">'+back+
 '<div class="hero"><div class="synopsis"><p class="eyebrow">'+esc(BOOK.auteur)+' · '+esc(BOOK.public)+'</p><h1>'+esc(BOOK.titre)+'<span>.</span></h1><p class="pitch">'+esc(BOOK.resume)+'</p>'+
 '<div class="cta"><button class="prime" data-read>'+icon('play')+label+'</button><button class="outline" data-route="settings">Composer ma version</button></div>'+
 '<div class="meta">'+N+' pages · '+chapters.filter(c=>c.number).length+' chapitres · '+Math.max(1,Math.round(duration/60/speed))+' min · Audio français</div></div>'+
 '<button class="bookHero" data-read aria-label="Ouvrir mon livre">'+thumbnail(Math.min(N,3),opt)+thumbnail(2,opt)+thumbnail(1,opt).replace("<img ","<img class=\"front\" ")+'<i>Feuilleter →</i></button></div>'+
 '<div class="between"><div><p class="eyebrow">MA SÉLECTION · '+pad(cfg.s)+'</p><h2>'+esc(EDITIONS[cfg.s-1].name)+' · '+esc(EDITIONS[cfg.l-1].layout)+'</h2></div>'+
 '<div class="cta">'+favLabel()+'<button class="outline" data-go="1">Couverture</button><button class="outline" data-chaps>Sommaire</button></div></div>'+
 '<div class="heading"><h2>Les 20 thèmes conseillés</h2><p>Choisis un dessin puis adapte la mise en page, les gestes et les voix.</p></div>'+
 '<div class="gridCards">'+themes.map(s=>tileMarkup(s,'theme')).join('')+'</div>'+
 '<div class="endLinks"><button data-route="analysis">'+esc(BOOK.rubrique||(BOOK.jeune?'Jeux de lecture':'Analyse de l’œuvre'))+'</button><button data-dl>Exporter</button><a href="credits.txt">Crédits</a></div></div>'
 fillPreviews()
}
let category=0
function readingCard(a){
 const id=BOOK.analyse.indexOf(a)
 const choices=a.choix?'<div class="answers">'+a.choix.map((x,j)=>'<button class="outline" data-quiz="'+id+'" data-answer="'+j+'">'+esc(x)+'</button>').join('')+'</div><p role="status"></p>':''
 const related=(a.liens||[]).map(n=>'<button class="outline" data-go="'+n+'">Voir aussi p. '+n+'</button>').join('')
 const body='<p>'+esc(a.texte)+'</p>'+(a.objection?'<h3>'+esc(a.precision||'Un autre point de vue')+'</h3><p>'+esc(a.objection)+'</p>':'')+
  '<p><small>'+esc(a.source)+'</small></p>'
 return '<section class="stack"><h2>'+esc(a.titre)+'</h2>'+
  (choices?'<h3>'+esc(a.question)+'</h3>'+choices+'<div class="solution" hidden>'+body+'</div>':
   '<details><summary>'+esc(a.question||'Découvrir')+'</summary>'+body+'</details>')+
  '<button class="outline" data-go="'+a.page+'">Lire la scène p. '+a.page+'</button>'+related+'</section>'
}
function showAnalysis(){
 const topics=[...new Set(BOOK.analyse.map(x=>x.rubrique))]
 const articles=BOOK.analyse.filter(x=>x.rubrique===topics[category])
 hub.innerHTML='<div class="wrap edit"><div class="settingHead"><div><p class="eyebrow">'+esc(BOOK.titre)+'</p><h1>'+esc(BOOK.rubrique||(BOOK.jeune?'Jeux de lecture':'Analyse de l’œuvre'))+'</h1></div></div>'+
 '<div class="tabs">'+topics.map((t,i)=>'<button data-section="'+i+'" aria-pressed="'+(i===category)+'">'+esc(t)+'</button>').join('')+'</div>'+
 '<div class="lecture-notes">'+articles.map(readingCard).join('')+'</div></div>'
}
function analysisClick(el){
 if(el.dataset.section!==undefined){category=+el.dataset.section;showAnalysis();return}
 if(el.dataset.quiz===undefined)return
 const a=BOOK.analyse[+el.dataset.quiz], section=el.closest('section')
 const ok=+el.dataset.answer===a.reponse
 section.querySelector('[role=status]').textContent=ok?'Bien vu !':'Observe la scène p. '+a.page+' et réessaie.'
 section.querySelector('.solution').hidden=!ok
}
