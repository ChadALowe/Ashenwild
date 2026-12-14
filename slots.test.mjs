import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({hasTouch:true,viewport:{width:640,height:360}})
 p.setDefaultTimeout(13000)
 await p.goto('http://localhost:5173')
 await p.evaluate(()=>{
   localStorage.setItem('ashenwild.starter','1')
   localStorage.setItem('ashenwild.party',JSON.stringify([{id:1,level:7,hp:5,xp:8}]))
 })
 await p.reload()
 await p.tap('#start')
 await p.tap('[data-key=Select]')
 await p.tap('#partyView')
 const tap=text=>p.locator('#actions button').filter({hasText:text}).first().tap()
 await tap('Use potion')
 await tap('1 Mossjaw')
 await p.getByText('2 potions').waitFor()
 await tap('Back')
 await p.tap('#back')
 for(const i of [2,3,1]){
   await p.locator('#slots button').nth(i-1).tap()
   await p.waitForFunction(i=>document.querySelectorAll('#slots button')[i-1]?.getAttribute('aria-pressed')==='true',i)
   await p.tap('#start')
   if(i!==1){
     await p.locator('#cards button').nth(i-1).tap()
     await p.tap('#accept')
   }
   await p.tap('#back')
 }
 const data=await p.evaluate(()=>({...localStorage}))
 assert.equal(JSON.parse(data['ashenwild.party'])[0].hp,25)
 assert.equal(JSON.parse(data['ashenwild.party'])[0].xp,8)
 assert.equal(data['ashenwild.2.starter'],'4')
 assert.equal(data['ashenwild.3.starter'],'7')
 await p.screenshot({path:'slots.png'})
 console.log('migration, potion and slots passed')
}finally{await browser.close()}
