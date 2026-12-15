import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import map from './public/maps/bramblevale.json' with {type:'json'}
import north from './public/maps/route1.json' with {type:'json'}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({hasTouch:true,viewport:{width:568,height:320}})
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
await p.addInitScript(()=>localStorage.setItem('ashenwild.party',JSON.stringify([{id:111,level:31,hp:80,xp:185}])))
await begin()
await tap('Fight')
await tap('Spark')
await tap('Continue')
assert.equal((await party())[0].id,112)
await p.tap('[data-key=Select]')
await p.tap('#browse')
await p.tap('#areaPicker')
await p.getByText('Sunfall dunes').tap()
await p.getByText('Zapbug').tap()
await p.locator('#info').filter({hasText:'Arcarab'}).waitFor()
await p.getByLabel('Next species').tap()
await p.getByLabel('Next species').tap()
await p.tap('#accept')
await p.screenshot({path:'voltarch.png'})
assert.equal(await p.locator('#cards i').evaluate(i=>i.style.backgroundPosition),'0% 100%')
assert.deepEqual(errors,[])
console.log('Voltarch evolution and rear sprite passed')
}finally{await browser.close()}
