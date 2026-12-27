/* The selection is shared, but each edition owns all its text, art, voices and bookmarks. */
;(()=>{
 const kid=document.documentElement.hasAttribute('data-child')
 const solo=document.documentElement.hasAttribute('data-solo')
 const modal=document.getElementById('versions')
 const house='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8l8-6 8 6-8 9zM4 8h16M12 2v15c0 3-5 0-5 5"/></svg>'
 const bookIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6C9 4 5 4 2 4v14c3 0 7 0 10 2 3-2 7-2 10-2V4c-3 0-7 0-10 2zm0 0v14"/></svg>'
 const icon=kid?house:bookIcon, label=kid?'Enfant':'Adulte'
 const toggle='<div class="familySwitch" role="group" aria-label="Version de la BD"><button type="button" aria-pressed="'+kid+'" data-ed="enfant">'+house+'Enfant</button><button type="button" aria-pressed="'+(!kid)+'" data-ed="adulte">'+bookIcon+'Adulte</button></div><button type="button" class="familyCompact" aria-label="Changer de version. Mode '+label+'" aria-haspopup="dialog">'+icon+label+'</button>'
 const tag='<span class="familyTag">'+house+'Enfant</span>'
 const each=(s,f)=>document.querySelectorAll(s).forEach(f)
 document.querySelector('.readnav').insertAdjacentHTML('beforeend',solo?tag:toggle)
 document.querySelector('.topact').insertAdjacentHTML('afterbegin',solo?tag:toggle)
 if(solo){modal.remove();return}
 let paused=false,leaving=false
 const choice=window.choixFamille
 function stop(){
  if(mode==='reader'&&wanted){paused=true;pause()}
  stopSample();stopFX()
 }
 function change(toKids){
  if(leaving)return
  leaving=true
  try{stop();save()}catch{}
  choice.remember(toKids?'enfant':'adulte')
  try{location.replace(toKids?choice.childUrl:choice.adultUrl)}
  catch{
   leaving=false
   choice.remember(kid?'enfant':'adulte')
   draw('<p>Impossible d’ouvrir l’autre édition. Vérifie que le pack famille est entièrement décompressé.</p>')
  }
 }
 function keepSafe(){
  if(!kid&&!leaving&&choice.selected()==='enfant')change(true)
 }
 window.addEventListener('pageshow',e=>{
  if(e.persisted){
   leaving=false;paused=false
   if(modal.open)modal.close()
   document.documentElement.style.visibility=''
  }
  keepSafe()
 })
 window.addEventListener('storage',e=>{
  if(e.key===choice.key&&e.storageArea===localStorage){
   choice.clearFallback()
   keepSafe()
  }
 })
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)keepSafe()})
 modal.addEventListener('close',()=>{if(paused&&!leaving&&mode==='reader'&&!wanted)toggleResume();paused=false})
 function toggleResume(){document.getElementById('play').click()}
 modal.addEventListener('keydown',e=>e.stopPropagation())
 function draw(s){
  stop()
  modal.innerHTML='<button class="close" type="button" aria-label="Fermer">×</button>'+s
  modal.querySelector('.close').onclick=()=>modal.close()
  if(!modal.open)modal.showModal()
 }
 function select(k){
  if(k===kid){if(modal.open)modal.close();return}
  change(k)
 }
 each('[data-ed]',x=>x.onclick=()=>select(x.dataset.ed==='enfant'))
 each('.familyCompact',x=>x.onclick=()=>{
  draw('<div class="eyebrow">MODE DE LECTURE</div><h2>Choisir la version</h2><button class="choice" data-child-pick aria-pressed="'+kid+'">'+house+'<span>Enfant<small>Dès 7 ans · Le cerf-volant rouge · 76 pages</small></span></button><button class="choice" data-adult-pick aria-pressed="'+(!kid)+'">'+bookIcon+'<span>Adulte<small>Édition originale de la BD · 216 pages</small></span></button>')
  modal.querySelector('[data-child-pick]').onclick=()=>select(true)
  modal.querySelector('[data-adult-pick]').onclick=()=>select(false)
 })
})()
