'use strict'
const $=id=>document.getElementById(id)
const {parts,size}=pack
const cacheName='bd-famille-'+pack.sha256.slice(0,12)
let cache=null,hasCache=false,running=false,controller,readyUrl=null
const buffers=new Map()
const url=key=>'blocs/'+key+'.bin'
const megas=n=>(n/1e6).toLocaleString('fr-FR',{maximumFractionDigits:1})
const say=(phase,info)=>{$('phase').textContent=phase;$('info').textContent=info}
function update(){
 let bytes=0
 for(const block of buffers.values())bytes+=block.size
 const amount=bytes===size?100:Math.floor(100*bytes/size)
 $('bar').value=amount
 $('pct').textContent=amount+' %'
 $('amount').textContent=megas(bytes)+' Mo sur '+megas(size)+' Mo'
 $('clear').hidden=running||(!hasCache&&!buffers.size)
}
function button(label){
 $('go').textContent=label
 $('go').disabled=false
}
async function check(blob,key,n){
 if(blob.size!==n)return false
 if(!window.crypto?.subtle)return true
 const h=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())
 return Array.from(new Uint8Array(h),b=>b.toString(16).padStart(2,'0')).join('')===key
}
async function readPart(i,signal){
 const [key,length]=parts[i],path=url(key)
 let local
 if(cache){
  try{local=await cache.match(path)}catch{}
  if(local){
   try{
    const b=await local.blob()
    if(await check(b,key,length)){buffers.set(i,b);update();return}
   }catch{}
   await cache.delete(path).catch(()=>{})
  }
 }
 if(signal.aborted)return
 let valid
 for(let attempt=0;attempt<4;attempt++){
  if(signal.aborted)return
  const job=new AbortController()
  const cancel=()=>job.abort()
  signal.addEventListener('abort',cancel,{once:true})
  const timer=setTimeout(cancel,60000)
  try{
   const r=await fetch(path,{cache:'no-store',signal:job.signal})
   if(!r.ok)throw Error('http '+r.status)
   const blob=await r.blob()
   if(!await check(blob,key,length))throw Error('fragment incomplet')
   valid=blob
   break
  }catch(e){
   if(signal.aborted)return
   if(attempt===3)throw e
   await new Promise(resolve=>setTimeout(resolve,700*2**attempt))
  }finally{
   signal.removeEventListener('abort',cancel)
   clearTimeout(timer)
  }
 }
 if(!valid)return
 buffers.set(i,valid)
 update()
 if(cache){
  try{await cache.put(path,new Response(valid));hasCache=true}
  catch{cache=null;$('info').textContent='Garde cet onglet ouvert. Le navigateur manque de place pour conserver les blocs après sa fermeture.'}
 }
}
function complete(){
 const archive=new Blob(parts.map((_,i)=>buffers.get(i)),{type:'application/zip'})
 if(archive.size!==size)throw Error('Taille incorrecte')
 if(readyUrl)URL.revokeObjectURL(readyUrl)
 readyUrl=URL.createObjectURL(archive)
 $('save').href=readyUrl
 $('save').hidden=false
 $('go').hidden=true
 say('Ton ZIP est prêt','Clique sur « Enregistrer le ZIP ». Garde cette page ouverte jusqu’à la fin de l’enregistrement.')
}
async function start(){
 if(running){controller.abort();$('go').disabled=true;return}
 running=true
 controller=new AbortController()
 const signal=controller.signal
 update()
 button('Mettre en pause')
 say('Préparation du ZIP',cache?'Les blocs sont vérifiés et sauvegardés dans ce navigateur. Tu peux mettre en pause puis reprendre.':'Garde cet onglet ouvert pour pouvoir reprendre la préparation.')
 let next=0,failed=false
 async function work(){
  while(next<parts.length&&!signal.aborted){
   const i=next++
   if(buffers.has(i))continue
   try{await readPart(i,signal)}
   catch{failed=true;controller.abort();return}
  }
 }
 await Promise.all(Array.from({length:4},work))
 running=false
 update()
 if(buffers.size===parts.length){
  try{complete();return}
  catch{say('Assemblage interrompu','Ferme les autres onglets pour libérer de la mémoire, puis reprends ici.')}
 }else if(failed)say('Connexion interrompue','Tes blocs déjà reçus sont conservés. Vérifie ta connexion puis clique sur « Reprendre ». Si le problème persiste, ouvre cette page dans un onglet de navigateur.')
 else say('En pause','Les blocs déjà récupérés seront réutilisés.')
 button('Reprendre')
}
$('go').onclick=start
$('save').onclick=()=>say('ZIP prêt à enregistrer','Si rien ne se passe, ouvre cette page dans Chrome, Edge, Firefox ou Safari. Après avoir enregistré le ZIP, tu peux effacer la copie temporaire.')
$('clear').onclick=async()=>{
 if(running)return
 $('clear').disabled=true
 if(readyUrl)URL.revokeObjectURL(readyUrl)
 readyUrl=null
 $('save').hidden=true;$('save').removeAttribute('href')
 $('go').hidden=false;$('go').disabled=true
 buffers.clear()
 try{await caches.delete(cacheName)}catch{}
 cache=null;hasCache=false
 $('clear').disabled=false
 update()
 await init()
}
async function init(){
 try{
  cache=await caches.open(cacheName)
  const keys=await cache.keys()
  if(keys.length){
   hasCache=true
   $('clear').hidden=false
   say('Reprise disponible','Les blocs conservés dans ce navigateur seront vérifiés avant de poursuivre le téléchargement.')
   button('Reprendre')
   return
  }
 }catch{}
 say('Prêt à télécharger','Clique sur « Préparer le ZIP ». Les petits blocs seront réunis ici en un seul fichier, sans logiciel à installer.')
 button('Préparer le ZIP')
}
init()
