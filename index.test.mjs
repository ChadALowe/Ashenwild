import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import map from './public/maps/bramblevale.json' with {type:'json'}
import north from './public/maps/route1.json' with {type:'json'}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({hasTouch:true,viewport:{width:640,height:360}})
p.setDefaultTimeout(10000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.addInitScript(()=>localStorage.setItem('ashenwild.starter','1'))
await p.route('**/maps/bramblevale.json',r=>r.fulfill({json:{...map,spawn:[22,0]}}))
await p.route('**/maps/route1.json',r=>r.fulfill({json:{...north,zones:[[22,29,1,1]]}}))
const tap=text=>p.locator('#actions button').filter({hasText:text}).first().tap()
const party=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ashenwild.party')))
async function begin(){
 await p.goto('http://localhost:5173')
 await p.tap('#start')
 await p.evaluate(()=>{Math.random=()=>0})
 await p.keyboard.down('ArrowUp')
 await p.waitForSelector('#battle')
 await p.keyboard.up('ArrowUp')
}
await p.addInitScript(()=>{
 if(!localStorage.getItem('ashenwild.party'))localStorage.setItem('ashenwild.party',JSON.stringify([{id:72,level:6,hp:29,xp:35}]))
})
await begin()
for(let i=0;i<6;i++){
 await tap('Fight')
 await tap('Needle')
 await p.waitForSelector('#actions button')
 if(await p.getByText('Continue',{exact:true}).isVisible())break
}
assert.equal((await party())[0].id,73)
await p.reload()
await p.setViewportSize({width:568,height:320})
await p.tap('#start')
await p.tap('[data-key=Select]')
await p.tap('#browse')
await p.getByText(/Registered · 3/).waitFor()
await p.getByText('Registered',{exact:true}).tap()
assert.equal(await p.locator('#cards button').count(),3)
await p.getByText('Missing',{exact:true}).tap()
assert.equal(await p.locator('#cards .caught').count(),0)
await p.getByText('All',{exact:true}).tap()
await p.locator('#info').getByText('◀').tap()
for(const name of ['Prismane','Knightaur','Plumerush','Djinnash','Rubytan','Ferrhino','Medusky','Belloracle','Cragavan','Dracoral','Honeyreign','Geckinder']){
 await p.getByText(name).waitFor()
 await p.screenshot({path:name+'.png'})
 await p.locator('#info').getByText('◀').tap()
}
await p.getByText('Gearquill').waitFor()
await p.screenshot({path:'briar.png'})
await p.locator('#info').getByText('◀').tap()
await p.getByText('Voltarch').waitFor()
await p.getByText('Aurelume').waitFor()
await p.screenshot({path:'ember.png'})
await p.locator('#info').getByText('◀').tap()
await p.getByText('Hareclipse').waitFor()
await p.screenshot({path:'frost.png'})
await p.locator('#info').getByText('◀').tap()
await p.getByText('Omenrook').waitFor()
await p.screenshot({path:'index.png'})
await p.getByText('Gillit').tap()
await p.getByText(/Rillcrest/).waitFor()
await p.tap('#accept')
await p.screenshot({path:'gillit.png'})
assert(await p.locator('#closeBook').evaluate(b=>b.getBoundingClientRect().bottom<=innerHeight))
await p.tap('#closeBook')
// Load a completed collection without modifying real saves.
await p.evaluate(()=>{
 const key='ashenwild.bag'
 const bag=JSON.parse(localStorage.getItem(key))
 bag.registered=Array.from({length:250},(_,i)=>i+1)
 localStorage.setItem(key,JSON.stringify(bag))
})
await p.reload()
await p.tap('#start',{timeout:30000})
await p.tap('[data-key=Select]')
await p.tap('#browse')
await p.getByText(/Registered · 250 \/ 250/).waitFor()
await p.locator('#info').getByText('◀').tap()
assert.equal(await p.locator('#cards .caught').count(),10)
await p.screenshot({path:'complete.png'})
await p.getByText('Missing',{exact:true}).tap()
await p.getByText('All species registered!').waitFor()
assert.deepEqual(errors,[])
console.log('Evolution history, mobile index, filters, pagination and details passed')
}finally{await browser.close()}
