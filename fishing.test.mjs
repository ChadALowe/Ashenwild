import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import town from './public/maps/bramblevale.json' with {type:'json'}
import north from './public/maps/route1.json' with {type:'json'}
import south from './public/maps/saltwick.json' with {type:'json'}
import {grid,connect,appendCoast} from './src/grid.ts'
const {map}=connect(town,north)
const {start}=appendCoast(map,south)
const {free}=grid(map)
const seen=new Set([map.spawn.join()])
for(const cell of seen){
 const [x,y]=cell.split(',').map(Number)
 for(const [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(free(a,b))seen.add([a,b].join())
}
for(const x of [12,22,31])assert(seen.has([x,start+26].join()))
for(const [x,y] of south.zones)assert(seen.has([x,start+y].join()))
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({hasTouch:true,viewport:{width:844,height:390}})
 p.setDefaultTimeout(20000)
 p.on('pageerror',console.error)
 let spawn=[22,56]
 await p.route('**/maps/bramblevale.json',r=>r.fulfill({json:{...town,spawn}}))
 await p.addInitScript(()=>{
  localStorage.setItem('ashenwild.starter','1')
  localStorage.setItem('ashenwild.party',JSON.stringify([1,51,52,53].map(id=>({id,hp:20,xp:0,level:6}))))
 })
 async function enter(){
  await p.goto('http://localhost:5173')
  await p.tap('#start')
  await p.waitForTimeout(650)
 }
 const tap=key=>p.tap('[data-key='+key+']')
 spawn=[22,62]
 await enter()
 await p.evaluate(()=>{Math.random=()=>0})
 await tap('A')
 await p.getByText(/Waiting for a bite/).waitFor()
 await tap('B')
 await p.getByText(/Cast a line/).waitFor()
 await tap('A')
 await p.getByText(/Reel in/).waitFor()
 await tap('A')
 await p.getByText(/Wild Flarefin/).waitFor()
 await p.waitForTimeout(600)
 await p.screenshot({path:'fishing.png'})
 await p.getByText(/Capture [0-9]/).tap()
 await p.getByText('Continue',{exact:true}).tap()
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('ashenwild.party')).at(-1).id),54)
 for(const [x,name] of [[22,'Mira'],[31,'Finn']]){
   spawn=[x,55]
   await enter()
   await tap('A')
   await p.getByText(/Leave /).waitFor()
   await p.keyboard.down('ArrowUp')
   await p.getByText(new RegExp(name)).waitFor()
   await p.keyboard.up('ArrowUp')
   await tap('A')
   await tap('A')
   if(x===22)assert(await p.evaluate(()=>JSON.parse(localStorage.getItem('ashenwild.party'))[0].hp>20))
   else await p.getByText(/Capture prism/).waitFor()
 }
 console.log('Fishing, capture, inn and market passed')
}finally{await browser.close()}
