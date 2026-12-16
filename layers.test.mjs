import assert from 'node:assert/strict'
import {grid,connect,appendCoast,props} from './src/grid.ts'
import {surface} from './src/autotile.ts'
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
 assert(cell.frame>=100&&cell.frame<116)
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
