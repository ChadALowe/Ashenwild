import assert from 'node:assert/strict'
import {grid,connect,appendCoast,props} from './src/grid.ts'
import {surface,terrainMask} from './src/autotile.ts'
import town from './public/maps/bramblevale.json' with {type:'json'}
import route from './public/maps/route1.json' with {type:'json'}
import coast from './public/maps/saltwick.json' with {type:'json'}
const {map}=connect(town,route)
appendCoast(map,coast)
grid(map)
let before=0,after=0
for(const [y,row] of map.terrain.entries())for(let x=0;x<row.length;x++){
 const cell=surface(map.terrain,x,y)
 before+=row[x]==='#'?1:4
 after+=1+cell.edges.length
 assert(cell.frame>=100&&cell.frame<(cell.atlas==="banks"?127:116))
 assert.equal(new Set(cell.edges.map(e=>e.dx+','+e.dy)).size,cell.edges.length)
}
assert(after<before/2)
assert.deepEqual(surface(['ww','ww'],0,0),surface(['~~','~~'],0,0))
assert.equal(surface(['...','.w.','...'],1,1).edges.length,4)
for(const prop of Object.values(props)){
 assert(Number.isInteger(prop.width)&&Number.isInteger(prop.height))
 assert(prop.width>=prop.solidWidth&&prop.height>=prop.solidHeight)
}
assert.equal(props.bridge.plane,'decks')
assert.equal(props.oak.solidWidth,1)
assert.equal(props.oak.width,3)
console.log('Connected overworld ground sprites',before,'to',after)
const masks=new Set()
for(let bits=0;bits<256;bits++){
 const connected=Array.from({length:8},(_,i)=>Boolean(bits&(1<<i)))
 const mask=terrainMask(connected)
 masks.add(mask)
 for(const code of ['=','w']){
   const [n,ne,e,se,s,sw,w,nw]=connected.map(c=>c?code:'.')
   const patch=[nw+n+ne,w+code+e,sw+s+se]
   const cell=surface(patch,1,1)
   assert(cell.edges.every(edge=>['trailTop','trailSide','trail','horizontal','vertical','pondBend'].includes(edge.corner)))
   if(mask===255)assert.equal(cell.edges.length,0)
 }
}
assert.equal(masks.size,47)
assert.equal(surface(['ww.','w..','...'],1,1).edges[0].corner,'inlet')
assert.equal(surface(['==.','=..','...'],1,1).edges[0].corner,'junction')
assert.equal(surface(['......'],0,0).frame,surface(['......'],3,0).frame)
assert.equal(surface(['.','.','.','.'],0,3).flipY,false)
console.log('47 neighbour masks, path junctions, pond inlets and upright grass passed')

import village from './public/art/village.json' with {type:'json'}
const frames=Object.values(village.frames).map(entry=>entry.frame)
for(const [key,p] of Object.entries(props)){
 if(p.atlas!=='village')continue
 const rect=village.frames[p.frame].frame
 assert.equal(rect.w,p.width*32,key)
 assert.equal(rect.h,p.height*32,key)
}
assert.equal(village.frames.fenceRun.frame.w,village.frames.fence.frame.w)
assert.notEqual(props.bakery.frame,props.shop.frame)
for(const [i,a] of frames.entries()){
 assert(a.x+a.w<=512&&a.y+a.h<=512)
 for(const b of frames.slice(i+1)){
  assert(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y)
 }
}
console.log(frames.length,'village frames fit the grid without overlaps')
