// Module facultatif pour les liseuses de collection. Isoler les profils par public.
;(function(global){
 'use strict'
 function accept(v,low,high,integer=false){
  return Number.isFinite(v)&&v>=low&&v<=high&&(!integer||Number.isInteger(v))
 }
 function clean(input){
  const out={}
  for(const name of ['s','l'])if(accept(input[name],1,20,true))out[name]=input[name]
  for(const name of ['m','o','e'])if(accept(input[name],0,3,true))out[name]=input[name]
  for(const name of ['fxLevel','voiceLevel'])if(accept(input[name],0,1))out[name]=input[name]
  if(accept(input.speed,.5,2))out.speed=input.speed
  for(const name of ['auto','fx','subtitles'])if(typeof input[name]==='boolean')out[name]=input[name]
  if(typeof input.narrateur==='string'&&input.narrateur.length<=80)out.narrateur=input.narrateur
  return out
 }
 function key(publicId){
  if(!['adulte','jeunesse'].includes(publicId))throw Error('Public inconnu')
  return 'bds.sport.profil.1.'+publicId
 }
 function get(publicId){
  const storageKey=key(publicId)
  try{return clean(JSON.parse(global.localStorage.getItem(storageKey))||{})}catch{return {}}
 }
 function remember(publicId,settings){
  const storageKey=key(publicId)
  try{
   global.localStorage.setItem(storageKey,JSON.stringify({...get(publicId),...clean(settings)}))
   return true
  }catch{return false}
 }
 function apply(publicId,defaults,book={}){
  return {...defaults,...get(publicId),...book}
 }
 global.BDSPreferences={get,remember,apply}
})(typeof window==='undefined'?globalThis:window)
