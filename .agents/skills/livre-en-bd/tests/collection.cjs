const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
const root=process.env.ESSAI_COLLECTION
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']})
 const errors=[]
 try{
  const p=await b.newPage({offline:true,viewport:{width:1360,height:890}})
  p.setDefaultTimeout(11000)
  p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
  p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,200))})
  for(const kind of ['adulte','jeunesse']){
   const url=pathToFileURL(path.join(root,'seul-'+kind,'index.html')).href
   await p.goto(url)
   await p.waitForSelector('button[data-read]')
   assert.equal(await p.locator('[data-theme]').count(),20)
   assert.equal(await p.getByRole('link',{name:/Bibliothèque/}).count(),0)
   await p.waitForFunction(()=>document.querySelector('.front')?.naturalWidth>0)
   const stats=await p.evaluate(async()=>{
    const renders=new Set(), shapes=new Set()
    for(let s=1;s<=20;s++){
     for(let l=1;l<=20;l++){
      const {src,areas}=await PRESS.page(2,{...PRESS.defaults,s,l},.48)
      if(!src.startsWith('data:image/jpeg;base64,')||areas.length!==BOOK.pages[1].cues.length)throw Error('Planche invalide')
      if(areas.some(([x,y,w,h])=>!(w>0&&h>0&&x>=0&&y>=0&&x+w<=500&&y+h<=800)))throw Error('Zone hors feuille')
      if(l===1)renders.add(src)
      if(s===1)shapes.add(JSON.stringify(areas))
     }
    }
    const variants=async key=>{
     const levels=new Set()
     for(let i=0;i<4;i++)levels.add((await PRESS.page(2,{...PRESS.defaults,[key]:i},1)).src)
     return levels.size
    }
    return [renders.size,shapes.size,await variants('m'),await variants('o'),await variants('e')]
   })
   assert.deepEqual(stats,[20,20,4,4,4])
   console.log(kind,'400 combinaisons dessin et découpage, trois réglages à quatre intensités OK')
   await p.click('.links [data-route=settings]')
   await p.waitForFunction(()=>document.querySelector('#live img')?.naturalWidth>0)
   await p.click('[data-tab="1"]')
   await p.click('[data-style="7"]')
   await p.click('[data-tab="2"]')
   await p.click('[data-cut="11"]')
   await p.click('[data-tab="3"]')
   const moodsReady=()=>p.waitForFunction(()=>{
    const images=Array.from(document.querySelectorAll('.mood img'))
    return images.length===3&&images.every(img=>img.complete&&img.naturalWidth>0)
   })
   await moodsReady()
   for(const k of ['m','o','e']){
    await p.click('[data-param="'+k+'"][data-val="3"]')
    await moodsReady()
    assert.equal(await p.locator('[data-param="'+k+'"][data-val="3"]').getAttribute('aria-pressed'),'true')
   }
   console.log(kind,'aperçus des gestes, objets et émotions chargés après chaque réglage')
   await p.click('[data-tab="4"]')
   if(kind==='adulte')await p.selectOption('[data-cast=M]','1')
   await p.click('[data-voice=M]')
   await p.waitForFunction(()=>document.querySelector('#sample').currentTime>0)
   await p.click('[data-tab="5"]')
   await p.click('[data-rate="1"]')
   await p.reload()
   assert.deepEqual(await p.evaluate(()=>[cfg.s,cfg.l,cfg.m,cfg.o,cfg.e,speed]),[7,11,3,3,3,1.1])
   if(kind==='adulte')assert.equal(await p.evaluate(()=>cfg.voices.M),1)
   await p.click('.links [data-route=analysis]')
   if(kind==='adulte'){
    assert.equal(await p.locator('.links [data-route=analysis]').textContent(),'Regards sur le récit')
    assert.equal(await p.locator('.tabs [data-section="0"]').textContent(),'Observation')
    assert((await p.locator('.lecture-notes').first().textContent()).includes('Détail à vérifier'))
   }
   if(kind==='jeunesse'){
    await p.click('[data-answer="0"]')
    assert(!await p.isVisible('.solution'))
    await p.click('[data-answer="1"]')
    assert(await p.isVisible('.solution'))
   }
   await p.click('.lecture-notes summary')
   await p.click('.lecture-notes [data-go]')
   await p.waitForFunction(()=>current===2&&loaded===2&&voice.currentTime>0)
   await p.keyboard.press('Space')
   assert(await p.locator('audio#audio').evaluate(el=>el.paused))
   await p.keyboard.press('ArrowRight')
   await p.waitForFunction(()=>loaded===3)
   await p.keyboard.press('ArrowLeft')
   await p.waitForFunction(()=>loaded===1)
   await p.keyboard.press('f')
   await p.waitForFunction(()=>!!isFull())
   await p.keyboard.press('f')
   await p.waitForFunction(()=>!isFull())
   await p.click('#downloads')
   await p.click('#pdfStyle')
   await p.waitForFunction(()=>document.querySelector('#pdfStyle').hasAttribute('download'))
   await p.goto(new URL('apercu.html?page=2',url).href)
   await p.waitForSelector('#sheet:not([hidden])')
   console.log(kind,'studio, rendu, reprises, voix, analyse, PDF et navigation hors ligne OK')
  }
  // Simuler le préfixe du site et deux profondeurs sans serveur ni album publié.
  for(const [kind,folder,target] of [['adulte','bds/livres/essai/adulte/','index.html'],['jeunesse','essai/','accueil.html']]){
   const page=await b.newPage({offline:true})
   const site='https://bibliotheque.test/bds/'
   const base=site+folder
   await page.route(base+'**',route=>{
    const file=route.request().url().slice(base.length)
    return route.fulfill({path:path.join(root,'seul-'+kind,file)})
   })
   await page.goto(base+'index.html')
   const back=page.getByRole('link',{name:/Bibliothèque/})
   assert.equal(await back.evaluate(a=>a.href),site+target)
   await page.close()
  }
  console.log('Retour au catalogue avec le chemin par défaut et le chemin personnalisé OK')
  const family=pathToFileURL(path.join(root,'pack','index.html')).href
  await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('désactivé')}}))
  await p.setViewportSize({width:390,height:844})
  await p.goto(family)
  await p.waitForSelector('.choix-public')
  assert(await p.evaluate(()=>BOOK.jeune))
  for(const young of [false,true,false]){
   await p.click('.choix-public')
   await p.waitForFunction(v=>window.BOOK?.jeune===v,young)
   await p.waitForSelector('[data-read]')
   assert(!await p.locator('dialog[open]').count())
  }
  console.log('Pack famille, bascule directe dans les deux sens sans stockage ni calcul OK')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
