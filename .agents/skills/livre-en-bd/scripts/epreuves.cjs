#!/usr/bin/env node
// Épreuves du moteur de collection PRESS, contrôles sur serveur local uniquement.
const fs=require('node:fs')
const path=require('node:path')
const {chromium}=require('playwright-core')
const check=(ok,message)=>{if(!ok)throw new Error(message)}
const [, , address, output, first='6', options='']=process.argv
const profile=JSON.parse(fs.readFileSync(process.env.PROFIL_BD||path.join(__dirname,'../assets/profil.json'),'utf8'))
const flags=options.split(',')
async function main(){
 check(address&&output,'epreuves.cjs URL_DE_EDITION NOUVEAU_DOSSIER [premiere_page] [audio,integrale,jeunesse]')
 const root=new URL(address.endsWith('/')?address:address+'/')
 check(['localhost','127.0.0.1','[::1]'].includes(root.hostname)&&root.protocol==='http:','Servir le dépôt localement')
 const base=Number(first)
 check(Number.isInteger(base)&&base>0,'Première page incorrecte')
 const dest=path.resolve(output)
 const rel=path.relative(path.resolve(__dirname,'../../../..'),dest)
 check(rel==='..'||rel.startsWith('..'+path.sep),'Conserver les épreuves hors du dépôt')
 fs.mkdirSync(dest)
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:process.env.CI?['--no-sandbox']:[]})
 try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.goto(new URL('apercu.html?page='+base,root).href)
  await page.waitForSelector('#sheet:not([hidden])')
  const count=await page.evaluate(()=>BOOK.pages.length)
  check(count>=base&&profile.themes.length===20,'Vérifier la première page et les 20 thèmes')
  check(new Set(profile.themes.map(t=>t.id)).size===20,'Identifiants de styles dupliqués')
  const last=Math.min(count,base+9)
  const comparison=[]
  const preset=profile[flags.includes('jeunesse')?'jeunesse':'adulte']
  async function render(n,cfg,save){
   return await page.evaluate(async({n,cfg,save})=>{
    const {src,areas}=await PRESS.page(n,cfg,1.3)
    const cues=BOOK.pages[n-1].cues
    if(!src.startsWith('data:image/jpeg;base64,')||!areas||areas.length!==cues.length)throw Error('Planche ou zones manquantes p.'+n)
    for(const [x,y,w,h] of areas){
     if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0)throw Error('Zone invalide p.'+n)
    }
    return save?src.split(',')[1]:null
   },{n,cfg,save})
  }
  for(const t of profile.themes){
   const cfg={...preset,...t.reglages,s:t.id,l:t.id}
   const names=[]
   for(let n=base;n<=last;n++){
    const name='style-'+String(t.id).padStart(2,'0')+'-p'+n+'.jpg'
    const jpeg=await render(n,cfg,true)
    fs.writeFileSync(path.join(dest,name),Buffer.from(jpeg,'base64'))
    names.push(name)
   }
   comparison.push({titre:t.id+' · '+t.dessin+' / '+t.decoupage,images:names})
  }
  const gallery=JSON.stringify(comparison).replaceAll('<','\\u003c')
  fs.writeFileSync(path.join(dest,'index.html'),`<!doctype html><html lang="fr"><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1"><title>Épreuves</title>
  <style>body{background:#171922;color:#fff4db;font:18px system-ui;margin:0}header{position:sticky;top:0;padding:16px;background:#171922}select{font:inherit;max-width:100%;padding:8px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(290px,100%),1fr));gap:10px;padding:12px}img{width:100%;display:block}</style>
  <header><select aria-label="Thème"></select></header><main></main><script>
  const data=${gallery}, menu=document.querySelector('select'), main=document.querySelector('main')
  data.forEach((v,i)=>menu.add(new Option(v.titre,i)))
  menu.onchange=()=>{main.replaceChildren();data[menu.value].images.forEach(name=>{const a=document.createElement('a'),img=new Image();a.href=name;img.alt=name;img.src=name;a.append(img);main.append(a)})}
  menu.onchange()
  </script></html>`)
  console.log(20*(last-base+1),'épreuves produites')
  if(flags.includes('integrale')){
   for(let n=1;n<=count;n++)await render(n,preset,false)
   console.log(count,'pages composées avec le profil de référence')
  }
  if(flags.includes('audio')){
   let total=0
   const decode=flags.includes("decoder")
   for(let n=1;n<=count;n++){
    total+=await page.evaluate(async ({n,decode})=>{
     await PRESS.load('audio/'+n+'.js')
     const cues=BOOK.pages[n-1].cues, rows=SON[n]
     if(!rows||cues.length!==rows.length)throw Error('Pistes absentes p.'+n)
     let tracks=0
     for(const [i,row] of rows.entries()){
      const q=cues[i]
      if(row.length!==q.d.length||q.d.some(d=>!(Number.isFinite(d)&&d>0)))throw Error('Durées incorrectes p.'+n+' bulle '+i)
      for(const encoded of row){
       if(!encoded||atob(encoded).length<20)throw Error('Fichier vide p.'+n+' bulle '+i)
       if(decode){
        window.decodeur=window.decodeur||new OfflineAudioContext(1,1,24000)
        const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
        const audio=await window.decodeur.decodeAudioData(bytes.buffer)
        if(!audio.length||!audio.duration)throw Error('Audio vide p.'+n+' bulle '+i)
       }
       tracks++
      }
     }
     return tracks
    },{n,decode})
   }
   console.log(total,decode?'pistes décodées par Chromium':'pistes présentes avec une durée dans le scénario')
  }
  check(!errors.length,errors.join(', '))
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
