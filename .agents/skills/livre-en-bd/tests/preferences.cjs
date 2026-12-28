const assert=require('node:assert/strict')
const entries=new Map()
global.window={localStorage:{getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v)}}
require('../assets/preferences.js')
const prefs=window.BDSPreferences
assert(prefs.remember('adulte',{s:7,l:15,m:2,o:10,e:3,fx:false,voices:{Z:1},n:48,speed:1.2,narrateur:'fr_FR-siwis-medium'}))
assert.deepEqual(prefs.get('jeunesse'),{})
assert.deepEqual(prefs.apply('adulte',{s:13,l:13,o:1},{l:9}),{s:7,l:9,m:2,o:1,e:3,fx:false,speed:1.2,narrateur:'fr_FR-siwis-medium'})
window.localStorage=null
assert.deepEqual(prefs.get('adulte'),{})
assert.equal(prefs.remember('adulte',{s:1}),false)
console.log('Préférences par public, priorités et stockage bloqué validés.')
