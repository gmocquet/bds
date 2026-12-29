"""Réemployer la liseuse du dépôt sans embarquer l’histoire d’origine."""
from html import escape
from pathlib import Path
import re
import shutil

from catalogue import ROOT, require

BASE = ROOT / "bds/livres/le-meilleur-des-mondes/enfant"
ASSETS = Path(__file__).resolve().parents[1] / "assets"
UI = ASSETS / "collection"


def section(text, start, end, replacement):
    require(text.count(start)==1, f"vérifier le moteur, repère modifié {start}")
    left=text.index(start)
    right=text.index(end,left+len(start))
    return text[:left]+replacement+text[right:]


def replace(text, old, new):
    require(old in text, f"vérifier le moteur, instruction modifiée {old[:45]}")
    return text.replace(old,new)


def read(path):
    return path.read_text(encoding="utf-8")


def core():
    js=read(BASE/"liseuse.js")
    # Le compositeur de collection ne fournit ni repères de mots ni tracés des bulles.
    for hook in ("const guideAudio=creerGuideAudio(REPERES)", " guideAudio.update(i)", " guideAudio.clear()"):
        js=replace(js,hook+"\n","")
    js=replace(js,";q.guide=data.guide[j]","")
    js=replace(js,"guideAudio.zoomWrap","$('detail')")
    js=section(js,"const read=(k,d)","const bound=",r"""
const profilId=BOOK.jeune?'jeunesse':'adulte'
const memKey=k=>k==='place4'?BOOK.progression:BOOK.progression+'.'+k
const read=(k,d)=>{
 const p=BDSPreferences.get(profilId)
 try{
  const v=JSON.parse(localStorage.getItem(memKey(k)))
  if(k==='edition'){
   const attrs={}
   for(const name of ['s','l','m','o','e'])if(name in p)attrs[name]=p[name]
   const z=BOOK.voix.Z?.indexOf(p.narrateur)
   if(z>=0)attrs.voices={Z:z}
   return {...attrs,...v}
  }
  return v??p[k]??d
 }catch{return d}
}
const write=(k,v)=>{
 try{localStorage.setItem(memKey(k),JSON.stringify(v))}catch{}
 if(k==='edition')BDSPreferences.remember(profilId,{...v,narrateur:BOOK.voix.Z?.[v.voices?.Z??0]})
 if(['fx','auto','subtitles','speed','fxLevel','voiceLevel'].includes(k))BDSPreferences.remember(profilId,{[k]:v})
}
""")
    js=section(js,"const fxFiles={};","function stopFX()",r"""
const fxFiles={}
for(const key of Object.keys(BOOK.sons)){
 const a=new Audio('sfx/'+key+'.wav')
 a.preload=key==='paper'?'auto':'none'
 a.loop=key.startsWith('amb')
 a.volume=a.loop ? .10 : key==='paper' ? .26 : .32
 a.dataset.max=a.volume
 fxFiles[key]=a
}
voice.addEventListener('playing',()=>{
 const name=part().ambiance
 if(effects&&name)fxFiles[name].play().catch(()=>{})
})
""")
    js=replace(js,"Bravo ! Retrouve tes amis dans les jeux de lecture.","Fin du livre · retrouve les pistes de lecture dans le sommaire.")
    js=replace(js,"a.download='Enfant-'","a.download=BOOK.id+'-'")
    js=replace(js,"for(let i=0;i<2;i++){await getArt(left+i)","for(let i=0;i<2&&left+i<=N;i++){await getArt(left+i)")
    js=replace(js,"sheet.width=2000;sheet.height=1600","sheet.width=left===N?1000:2000;sheet.height=1600")
    return js


def studio():
    js=read(BASE/"studio.js")
    js=js.replace("/* Le Meilleur des mondes · Lecture guidée 1 */\n","")
    js=replace(js,"guideAudio.sample()+","")
    js=section(js,"  if(d.toggle==='guidePanel'","  if(d.toggle==='effects'","")
    js=replace(js,"  guideAudio.reset()\n","")
    js=section(js,"const themes=","const labels=",r"""const themes=EDITIONS.map(t=>t.id).sort((a,b)=>(b===PRESS.defaults.s)-(a===PRESS.defaults.s))
""")
    js=section(js,"const artAt=","let resumeInfo=",read(UI/"interface.js")+"\n")
    js=section(js,"function tileMarkup(s,kind){\n const t=EDITIONS[s-1],lay=kind==='cut',pres=kind==='theme',active=",
               "function settings(){","")
    js=replace(js,"'+ch.title+'","'+esc(ch.title)+'")
    js=replace(js,"'+roles[key]+'","'+esc(roles[key])+'")
    js=replace(js,"current<=4?23:","current<=4?samplePage:")
    js=replace(js,"peekPage=23","peekPage=samplePage")
    js=replace(js,"({m:75,o:29,e:15})[d.param]","BOOK.exemples[d.param]")
    js=replace(js,"Appareils en vol, cerf-volant, réveils","Trajectoires et vitesse des objets")
    js=replace(js,"&nbsp; ENFANT","&nbsp; '+esc(BOOK.public)+'")
    js=replace(js,"Les 11 rôles sont enregistrés avec Piper en français.","Voix françaises locales, répliques et pensées.")
    js=replace(js,"Les deux autres rôles","Autres rôles")
    js=section(js,"[['paper','Page']",".map(([k,v])=>","Object.entries(BOOK.sons)")
    js=replace(js,"'+v+'</span>').join('')+'</div>'+slider","'+esc(v)+'</span>').join('')+'</div>'+slider")
    js=replace(js,"<img alt=\"'+caption+'\" src=\"'+artAt(s,key+cfg[key])+'\">",
               "'+thumbnail(BOOK.exemples[key],printParams())+'")
    js=replace(js,"opt.innerHTML=body;preview()","opt.innerHTML=body;fillPreviews();preview()")
    js=replace(js,"voices.Z[cfg.voices.Z||0]","(voices.Z?.[cfg.voices.Z||0]||voices.Z?.[0]||'—')")
    js=replace(js,"cfg.voices.Z=z","cfg.voices.Z=Math.min(z,(voices.Z?.length||1)-1)")
    js=replace(js,"||params.has('page')){","||params.has('lecture')||params.has('page')){")
    js=section(js,"if(isZip){\n const rule=","const from=params.get","")
    return js


def shell(book):
    src=read(BASE/"index.html")
    src=section(src,"<script>","<meta name=\"viewport\"","")
    src=src.replace(" data-child>"," >")
    src=re.sub(r'^.*(?:Enfant\.zip|family\.css|family\.js|cast\.js|geometrie\.js|analyse\.js|guide-audio\.(?:css|js)|reperes\.js|id="versions").*\n','',src,flags=re.M)
    src=replace(src,"../export-pdf.js","export-pdf.js")
    src=replace(src,'<script defer src="liseuse.js">','<script defer src="preferences.js"></script>\n<script defer src="liseuse.js">')
    src=replace(src,'class="online format" id="pdfStyle"','class="format" id="pdfStyle"')
    src=replace(src,'<em>7+</em>',"<em>"+escape(book["public"])+"</em>")
    if not book["jeune"]:
        src=src.replace("Jeux<span> de lecture</span>","Analyse").replace("Jeux de lecture","Analyse").replace(">Jeux<",">Analyse<")
    src=section(src,"<title>","</title>","<title>"+escape(book["titre"]))
    src=replace(src,"<span>Le Meilleur des mondes</span>","<span>"+escape(book["titre"])+"</span>")
    return src


def install(album,book):
    require(BASE.is_dir(),"copie du dépôt BDS nécessaire pour l’édition de collection")
    for name in ("Modern.ttf","Barlow-Medium.ttf","IBMPlexMono-Medium.ttf","style.css","nuit.svg","marque.svg"):
        shutil.copyfile(BASE/name,album/name)
    (album/"licences").mkdir()
    for licence in ("barlow.txt","bodonimoda.txt","ibmplexmono.txt"):
        shutil.copyfile(BASE/"licences"/licence,album/"licences"/licence)
    shutil.copyfile(BASE/"sfx/paper.wav",album/"sfx/paper.wav")
    shutil.copyfile(UI/"compose.js",album/"compose.js")
    shutil.copyfile(ASSETS/"preferences.js",album/"preferences.js")
    preview=read(BASE/"apercu.html")
    preview=re.sub(r'^.*(?:cast\.js|geometrie\.js).*\n','',preview,flags=re.M)
    pdf=read(BASE.parent/"export-pdf.js")
    pdf=section(pdf,"action.download = 'Le-Meilleur-des-mondes-'","'-' + pad(settings.s)","action.download = BOOK.id + ")
    css=read(BASE/"studio.css")+"""
#studio .lecture-notes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(290px,100%),1fr));gap:18px;padding:24px 0}
#studio .lecture-notes section{padding:22px;border:1px solid var(--line);border-radius:16px;background:var(--panel)}
#studio .lecture-notes h2{line-height:1.15;margin-bottom:15px}
#studio .lecture-notes summary{cursor:pointer;color:var(--gold);margin:14px 0}
#studio .lecture-notes p{font-size:17px;line-height:1.55}
#studio .lecture-notes button{margin-top:16px}
#studio .option .title{display:block;font-weight:600;margin:8px 0 3px}
#studio .bookHero img{object-fit:cover}
#studio .option .picture img{object-position:center 38%}
"""
    for name,data in {"index.html":shell(book),"apercu.html":preview,"studio.css":css,
                      "studio.js":studio(),"liseuse.js":core(),"export-pdf.js":pdf,
                      "credits.txt":book["credits"]+"\n"}.items():
        (album/name).write_text(data,encoding="utf-8")
