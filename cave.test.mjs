import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import map from './public/maps/bramblevale.json' with {type:'json'}
import north from './public/maps/route1.json' with {type:'json'}
import cave from './public/maps/echo.json' with {type:'json'}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({hasTouch:true,viewport:{width:844,height:390}})
 p.setDefaultTimeout(13000)
 p.on('pageerror',console.error)
 let spawn=[22,7-north.terrain.length],testLoot=false
 await p.route('**/maps/bramblevale.json',r=>r.fulfill({json:{...map,spawn}}))
 await p.route('**/maps/echo.json',r=>r.fulfill({json:testLoot?{...cave,objects:[['chest',11,14],['cache',12,10]]}:cave}))
 const a=()=>p.tap('[data-key=A]')
 const wait=text=>p.locator('#speech').filter({hasText:text}).waitFor()
 const bag=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ashenwild.bag')))
 const walk=async text=>{
   await p.keyboard.down('ArrowUp')
   await wait(text)
   await p.keyboard.up('ArrowUp')
 }
 async function fight(){
   await a()
   for(let i=0;i<8;i++){
     await p.getByText('Fight',{exact:true}).tap()
     await p.getByText('Bite',{exact:true}).tap()
     await p.waitForSelector('#actions button')
     if(await p.getByText('Continue',{exact:true}).isVisible())break
   }
   await p.getByText('Continue',{exact:true}).tap()
 }
 await p.goto('http://localhost:5173')
 await p.evaluate(()=>{
   localStorage.setItem('ashenwild.starter','1')
   localStorage.setItem('ashenwild.party',JSON.stringify([{id:1,level:15,hp:50,xp:0}]))
 })
 async function enter(){
   await p.reload();await p.tap('#start');await wait('Enter Echo');await a()
 }
 await enter()
 await walk('Scout Mara')
 await p.screenshot({path:'cave.png'})
 await fight()
 assert((await bag()).flags.includes('trainer'))
 await walk('Ferrivore')
 await fight()
 assert((await bag()).flags.includes('boss'))
 await enter()
 await p.keyboard.down('ArrowUp')
 await p.getByText(/Return to Fern/).waitFor()
 await p.keyboard.up('ArrowUp')
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('ashenwild.party'))[1].id),18)
 testLoot=true
 for(let i=0;i<2;i++){
   await enter()
   for(const label of ['Supply chest','Inspect mushrooms']){
     await walk(label)
     await a()
     await wait(i?'Nothing else':label==='Supply chest'?'three capture':'Two potions')
     await a()
   }
 }
 spawn=[14,10]
 const coins=(await bag()).coins
 for(let i=0;i<2;i++){
   await p.reload();await p.tap('#start');await wait('Enter Hearth');await a();await walk('Fern');await a()
   await wait(i?'follow them':'dent')
   assert.equal((await bag()).coins,coins+100)
 }
 console.log('Cave quest and rewards passed')
}finally{await browser.close()}
