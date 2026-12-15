import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import town from './public/maps/bramblevale.json' with {type:'json'}
import {atBridge,journal} from './src/story.ts'
import {chooseResponse} from './src/combat.ts'
const flags=['trainer','boss','fern','vale','sentinel','license','wave','sunfall','sphinx','sun']
assert(atBridge(new Set(flags)))
for(const skip of flags)assert(!atBridge(new Set(flags.filter(f=>f!==skip))))
assert.equal(journal(new Set(['sun','wave'])).name,'Three notes')
assert.equal(chooseResponse([{minimum:9,expected:10,ailment:true},{minimum:10,expected:10,ailment:false}],10),1)
assert.equal(chooseResponse([{minimum:9,expected:10,ailment:true},{minimum:10,expected:11,ailment:false}],40),0)
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({hasTouch:true,viewport:{width:640,height:360},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 let spawn=[11,13]
 await p.route('**/maps/bramblevale.json',r=>r.fulfill({json:{...town,spawn}}))
 await p.addInitScript(flags=>{
   if(localStorage.getItem('ashenwild.starter'))return
   localStorage.setItem('ashenwild.starter','1')
   localStorage.setItem('ashenwild.bag',JSON.stringify({flags,coins:40}))
   localStorage.setItem('ashenwild.party',JSON.stringify([{id:3,level:65,hp:150,xp:0}]))
 },flags)
 const a=()=>p.tap('[data-key=A]')
 const speech=text=>p.locator('#speech').filter({hasText:text}).waitFor()
 await p.goto('http://localhost:5173')
 await p.tap('#start')
 await speech('Play the whistle')
 await p.tap('[data-key=Start]')
 await p.getByText('An answer at last').waitFor()
 await p.screenshot({path:'journal.png'})
 await p.tap('#resume')
 await p.keyboard.press('Enter')
 await p.keyboard.press('ArrowDown')
 assert.equal(await p.evaluate(()=>document.activeElement.id),'menuParty')
 await p.keyboard.press('x')
 await p.waitForSelector('#settings',{state:'hidden'})
 await a()
 await speech('Three notes')
 await a();await a();await a()
 await speech('Play the whistle')
 await a()
 await p.getByText('Fight',{exact:true}).waitFor()
 await p.waitForTimeout(600)
 await p.screenshot({path:'undertow.png'})
 for(let i=0;i<10;i++){
   await p.getByText('Fight',{exact:true}).tap()
   await p.locator('#actions button').first().tap()
   await p.waitForSelector('#actions button')
   if(await p.getByText('Continue',{exact:true}).isVisible())break
 }
 await p.getByText(/Orrin climbs/).waitFor()
 await p.getByText('Continue',{exact:true}).tap()
 const bag=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ashenwild.bag')))
 assert((await bag()).flags.includes('undertow'))
 const coins=(await bag()).coins
 spawn=[14,10]
 await p.reload();await p.tap('#start');await speech('Enter Hearth')
 await a();await speech('Leave Hearth')
 await p.keyboard.down('ArrowUp');await speech('Fern');await p.keyboard.up('ArrowUp')
 await a();await speech('whistle')
 await p.screenshot({path:'reunion.png'})
 await p.tap('[data-key=B]');await a();await speech('Four notes')
 assert.equal((await bag()).coins,coins+500)
 assert((await bag()).flags.includes('homecoming'))
 assert.deepEqual(errors,[])
 console.log('Journal, move scoring, bridge finale, reloading and one-time reunion reward passed')
}finally{await browser.close()}
