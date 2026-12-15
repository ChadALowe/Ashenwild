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
await p.addInitScript(()=>localStorage.setItem('ashenwild.party',JSON.stringify([{id:4,level:6,hp:20,xp:0}])))
await begin()
await p.evaluate(()=>{
 window.attacks=[]
 new MutationObserver(records=>{
  for(const record of records)for(const node of record.addedNodes)
   if(node.classList?.contains('flight'))window.attacks.push(node.dataset.kind)
 }).observe(document.querySelector('#battle'),{childList:true})
})
await p.waitForTimeout(500)
await p.locator('#ally.starterPose').waitFor()
await tap('Fight')
const preview=await p.getByText('Ember',{exact:true}).getAttribute('data-detail')
assert.match(preview,/Fire.*[0-9]+ HP/)
await p.screenshot({path:'preview.png'})
const initial=await p.locator('#enemy progress').evaluate(el=>el.value)
await tap('Ember')
await p.locator('#enemy').filter({hasText:'Burn'}).waitFor()
assert.equal(initial-await p.locator('#enemy progress').evaluate(el=>el.value),Number(preview.match(/[0-9]+/)[0]))
await p.getByText('Fight',{exact:true}).waitFor()
assert.equal(await p.locator('.battleEffect,.damage').count(),0)
assert.deepEqual(await p.evaluate(()=>window.attacks),['Fire','Beast'])
await tap('Capture')
await tap('Continue')
assert.equal((await party())[1].id,10)
console.log('Elemental animation, cleanup, burn and capture passed')
}finally{await browser.close()}
