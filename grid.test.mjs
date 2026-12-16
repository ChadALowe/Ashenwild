import assert from 'node:assert/strict'
import {grid,tile} from './src/grid.ts'
import map from './public/maps/bramblevale.json' with {type:'json'}
const original=grid(map)
assert(original.free(...map.spawn))
for(const [x,y] of [[14,9],[13,8],[28,17],[27,18],[31,11],[45,13]])assert(!original.free(x,y))
for(let x=0;x<45;x++)assert(original.clear((x+.5)*tile,13.5*tile))
const bigger=grid({...map,terrain:map.terrain.map(row=>row+'....'),blocked:[[46,13]]})
assert.equal(bigger.width,original.width+4*tile)
assert(bigger.free(45,13)&&!bigger.free(46,13))
import {quarter} from './src/autotile.ts'
assert.equal(quarter('w','.','.','.'),'bend')
assert.equal(quarter('.','w','w','w'),'inlet')
assert.equal(quarter('w','w','.','.'),'horizontal')
assert.equal(quarter('w','.','w','.'),'vertical')
assert.equal(quarter('.','=','=','='),'junction')
assert.equal(quarter('.','=','=','.'),'fill')
assert.equal(quarter('=','.','.','.'),'bend')
assert.equal(quarter('=','#','.','.'),'horizontal')
assert(original.free(26,17))
for(const row of [13,14]){
  for(let x=8*tile;x<15*tile;x++)assert(original.clear(x,(row+.5)*tile))
}
assert(!original.free(11,12)&&!original.free(11,15))
assert(!original.free(15,11)&&original.free(16,25))
const noBridge=grid({...map,objects:map.objects.filter(([kind])=>kind!=='bridge')})
assert(!noBridge.free(11,13))
import {connect} from './src/grid.ts'
import north from './public/maps/route1.json' with {type:'json'}
const joined=connect(map,north),route=grid(joined.map)
for(let y=7;y<=joined.map.spawn[1];y++)assert(route.free(22,y))
assert(!route.free(22,6))
assert(joined.inGrass(17,11)&&!joined.inGrass(22,11))
for(const [x,y,w,h] of north.zones)
 for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)assert(route.free(i,j))
