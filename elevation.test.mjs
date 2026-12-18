import assert from 'node:assert/strict'
import {elevation} from './src/elevation.ts'
import {Walker} from './src/walking.ts'
import {grid,connect,tile} from './src/grid.ts'
import town from './public/maps/bramblevale.json' with {type:'json'}
import north from './public/maps/route1.json' with {type:'json'}
const {map}=connect(town,north)
const {step}=elevation(map.objects)
const {clear}=grid(map)
assert(!step(20,16,-1,0,false))
assert(!step(22,16,0,1,true))
assert(!step(17,18,1,0,false))
assert(!step(16,19,0,-1,false))
for(const fps of [30,60,120]){
 const walker=new Walker()
 const actor={x:17.5*tile,y:19.5*tile}
 function go(dir,check=clear){
   let frames=0,lift=0
   do{
     walker.advance(actor,tile,check,dir,false,1000/fps,dir,step)
     lift=Math.max(lift,walker.lift)
     assert(++frames<fps)
   }while(walker.moving)
   return {lift,frames}
 }
 const stair=go('Up')
 go('Up');go('Up')
 const level=go('Right')
 assert(stair.frames>level.frames)
 for(let i=0;i<4;i++)go('Right')
 assert(walker.raised)
 assert.equal(actor.x,22.5*tile)
 go('Down')
 assert.equal(actor.y,16.5*tile)
 for(let i=0;i<6;i++)go('Right')
 go('Down')
 assert.equal(go('Down',()=>false).lift,0)
 assert.equal(actor.y,17.5*tile)
 assert(go('Down').lift>.98)
 assert.equal(actor.y,19.5*tile)
 assert(!walker.raised)
 go('Up')
 assert.equal(actor.y,19.5*tile)
 for(let i=0;i<6;i++)go('Left')
 for(let i=0;i<5;i++)go('Up')
 assert.equal(actor.y,14.5*tile)
 assert(!walker.raised)
}
console.log('Upper and lower routes, stairs, blocked landings and jumps passed at 30/60/120 FPS')
