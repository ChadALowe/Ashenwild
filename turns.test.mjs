import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import map from './public/maps/bramblevale.json' with {type:'json'}
import north from './public/maps/route1.json' with {type:'json'}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({hasTouch:true,viewport:{width:568,height:320},reducedMotion:"reduce"})
p.setDefaultTimeout(25000)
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
 if(!localStorage.getItem('ashenwild.party'))localStorage.setItem('ashenwild.party',JSON.stringify([
   {id:1,hp:25,level:5,xp:0},{id:6,hp:40,level:40,xp:0}
 ]))
})
await begin()
await tap('Party');await tap('2 Furnadon')
await tap('Fight')
await p.screenshot({path:'moves.png'})
assert.match(await p.getByText('Forge Blast',{exact:true}).getAttribute('data-cost'),/8\/8 PP/)
await tap('Forge Blast')
await tap('Continue')
assert.deepEqual((await party()).map(m=>m.xp),[6,6])
assert.equal((await party())[0].pp["Forge Blast"],7)
await begin()
await tap('Fight')
assert.match(await p.getByText('Forge Blast',{exact:true}).getAttribute('data-cost'),/7\/8 PP/)
await p.evaluate(()=>{
 const arr=JSON.parse(localStorage.getItem('ashenwild.party'))
 arr[0]={id:1,level:5,xp:0,hp:1,pp:{Bite:0,'Leaf Lash':0}}
 localStorage.setItem('ashenwild.party',JSON.stringify(arr))
})
await begin()
await tap('Fight')
await tap('Desperation')
await tap('Fight')
await tap('Bite')
await p.waitForSelector('#actions button')
assert.equal((await party())[1].hp,0)
assert.equal((await party())[0].pp.Bite,24)
assert.deepEqual(errors,[])
console.log('Participant XP, PP persistence, exhaustion and automatic replacement passed')
}finally{await browser.close()}
