const {chromium} = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const base = 'http://127.0.0.1:8765/bds/'
const books = require('node:vm').runInNewContext(fs.readFileSync('catalogue.js','utf8'),{window:{}})
const entries = books.flatMap(b => b.editions)
const reference = books.find(b => b.slug==='le-meilleur-des-mondes').editions
const adult = reference.find(ed=>ed.id==='adulte')
const child = reference.find(ed=>ed.id==='jeunesse')
// GitHub Pages fournit 404.html pour les anciennes URL après le déplacement.
const redirect = fs.readFileSync('404.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1]
for (const [old, target] of [
 ['bds/le-meilleur-des-mondes/', 'index.html'],
 ['bds/le-meilleur-des-mondes/enfant/lire.html', 'enfant/lire.html'],
 ['bds/le-meilleur-des-mondes/pack-famille/', 'pack-famille/'],
 ['analyse.html', 'analyse.html'],
 ['bds/sports/snowboard/', null],
 ['bds/livres/le-meilleur-des-mondes/absent.html', null]
]){
 let dest = null
 const location = {pathname:'/bds/'+old,search:'?page=42',hash:'#lecture',replace:url=>{dest=url}}
 require('node:vm').runInNewContext(redirect,{location})
 assert.equal(dest,target?'/bds/bds/livres/le-meilleur-des-mondes/'+target+'?page=42#lecture':null)
}
async function run(){
 const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']})
 const errors = []
 const page = await browser.newPage({locale:'fr-FR',viewport:{width:1440,height:940}})
 page.setDefaultTimeout(18000)
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 page.on('console',m=>{if(m.type()==='error') console.error('Console',m.text().slice(0,350))})
 page.on('response', r=>{if(r.status()>=400 && !r.url().endsWith('favicon.ico')){errors.push(r.url());console.error('HTTP',r.status(),r.url())}})
 fs.mkdirSync('captures',{recursive:true})
 async function capture(name){
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()))})
  await page.screenshot({path:'captures/'+name+'.jpg',type:'jpeg',quality:92,fullPage:true})
 }
 try{
  await page.goto(base)
  assert.equal(await page.locator('article').count(),entries.length)
  assert((await page.locator('article .detail').first().getAttribute('href')).startsWith('bds/livres/'))
  for(const [w,h,file] of [[1440,940,'ordinateur'],[390,844,'mobile'],[320,700],[920,900],[1024,840],[1280,800]]){
   await page.setViewportSize({width:w,height:h})
   if(file)await capture(file)
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Débordement à '+w)
   assert(await page.locator('article').evaluateAll(cards=>cards.every(a=>a.scrollWidth<=a.clientWidth+1)))
  }
  await page.setViewportSize({width:1440,height:940})
  await page.fill('#query','cerf volant')
  assert.equal(await page.locator('article').count(),1)
  await page.click('.mark')
  await page.click('#theme')
  await page.reload()
  assert.equal(await page.locator('html').getAttribute('data-theme'),'nuit')
  await page.click('#theme')
  await page.click('#saved')
  assert.equal(await page.locator('article').count(),1)
  assert.match(await page.textContent('.detail'),/Cerf-volant/)
  const ids = await page.locator('[id]').evaluateAll(els=>els.map(e=>e.id))
  assert.equal(new Set(ids).size,ids.length)
  await page.click('.mark')
  await page.click('#empty button')
  await page.fill('#query','zzzzzz')
  assert(await page.isVisible('#empty'))
  await page.click('#empty button')
  await page.click('#offline')
  assert(await page.locator('#view a').count()>1)
  await page.keyboard.press('Escape')
  console.log('Recherche, favoris, préférences et téléchargement OK')
  for(const e of [adult,child]){
   const i=entries.indexOf(e)
   const card=page.locator('article').nth(i)
   const before=await page.evaluate(key=>localStorage.getItem(key),e.progression)
   await card.locator('.peek').click()
   for(const [j,n] of e.extraits.entries()){
    if(j)await page.keyboard.press('ArrowRight')
    const frame=page.frameLocator('iframe')
    await frame.locator('#sheet:not([hidden])').waitFor()
    await page.waitForFunction(p=>document.querySelector('iframe').contentWindow.location.search==='?page='+p && !document.querySelector('iframe').contentDocument.querySelector('#sheet')?.hidden && document.querySelector('iframe').contentDocument.querySelector('#sheet')?.naturalWidth>0,n)
    console.log('Planche',e.id,n,'OK')
    assert((await frame.locator('#sheet').getAttribute('alt')).length>1)
    if(e===adult&&j===0){
     await capture('feuilletage')
     assert(await page.evaluate(()=>document.querySelector('.pager').getBoundingClientRect().bottom<=innerHeight))
    }
   }
   await page.keyboard.press('ArrowLeft')
   await page.keyboard.press('Escape')
   assert.equal(await page.evaluate(key=>localStorage.getItem(key),e.progression),before)
   await card.locator('.context').click()
   assert.equal(await page.locator('.sceneLink').count(),e.angles.length)
   if(e===adult)await capture('lecture-2027')
   await page.click('#close')
   await card.locator('.detail').click()
   await page.locator('.homeView a.online').first().click()
   await page.waitForSelector('article')
   console.log(e.titre,'retour OK')
  }
  for(const ed of [child,adult]){
   const i=entries.indexOf(ed)
   await page.locator('article .read').nth(i).click()
   await page.waitForFunction(()=>document.querySelector('#book img')?.naturalWidth>0 && document.querySelector('#audio').readyState>=2)
   assert.equal(await page.evaluate(()=>BOOK.pages.length),ed.pages)
   console.log(ed.titre,'première planche et voix OK')
   await page.click('#home')
   await page.locator('.homeView a.online').first().click()
   await page.waitForSelector('article')
  }
  await page.evaluate(key=>localStorage.setItem(key,JSON.stringify({n:69,t:0})),adult.progression)
  await page.reload()
  assert.match(await page.locator('.read').nth(entries.indexOf(adult)).innerText(),/69/)
  await page.locator('.read').nth(entries.indexOf(adult)).click()
  await page.waitForFunction(()=>current===69&&loaded===69)
  console.log('Reprise OK')
  assert.deepEqual(errors,[])
 }finally{
  await browser.close()
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
