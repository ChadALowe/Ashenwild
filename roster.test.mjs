import assert from 'node:assert/strict'
import db from './public/data/monsters.json' with {type:'json'}
import {habitats,element,movesAt,multiplier} from './src/combat.ts'
const reachable=new Set([...Object.values(habitats).flat(),18,24,59,68,71])
for(const id of reachable){
 const s=db[id-1]
 assert.equal(s.frame,id-1)
 if(s.evolution)reachable.add(s.evolution.id)
 for(const [level,count] of [[5,2],[6,3],[10,4]]){
   const moves=movesAt(s,level)
   assert.equal(new Set(moves).size,count,s.name)
   for(const move of moves)assert.ok(element[move],move)
 }
}
assert.equal(new Set(db.map(m=>m.name)).size,db.length)
assert.equal(reachable.size,db.length)
assert.equal(reachable.size,150)
assert.equal(multiplier('Ember',db[0]),1.5)
assert.equal(multiplier('Ember',db[6]),.75)
console.log('150 reachable species and learnsets passed')
