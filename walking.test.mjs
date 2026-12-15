import assert from 'node:assert/strict'
import {Walker} from './src/walking.ts'
for(const fps of [30,60,120]){
 for(const run of [false,true]){
  const walker=new Walker()
  const actor={x:32,y:32}
  let face='Down'
  function tick(held,clear=()=>true){
   const r=walker.advance(actor,64,clear,held,run,1000/fps,face)
   face=r.facing??face
   return r.arrived
  }
  walker.tap('Right')
  tick()
  assert.equal(face,'Right')
  assert.equal(actor.x,32)
  walker.tap('Right')
  tick()
  walker.tap('Up')
  while(walker.moving)tick()
  assert.deepEqual(actor,{x:96,y:32})
  tick()
  while(walker.moving)tick()
  assert.deepEqual(actor,{x:96,y:-32})
  for(let i=0;i<fps;i++)tick('Up',()=>false)
  assert.deepEqual(actor,{x:96,y:-32})
  let steps=0
  for(let i=0;i<fps*4+1;i++)if(tick('Up'))steps++
  assert.equal(steps,run?30:15)
 }
}
console.log('Turning, one-tile taps, corner buffering, collision and pacing passed at 30, 60 and 120 FPS')
