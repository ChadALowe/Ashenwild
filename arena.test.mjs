import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import town from './public/maps/bramblevale.json' with {type:'json'}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({hasTouch:true,viewport:{width:844,height:390}})
 p.setDefaultTimeout(16000)
 p.on('pageerror',console.error)
 await p.route('**/maps/bramblevale.json',r=>r.fulfill({json:{...town,spawn:[17,51]}}))
 await p.addInitScript(()=>{
  let profile=1
  crypto.getRandomValues=arr=>{arr[0]=profile=(Math.imul(profile,1664525)+1013904223)>>>0;arr[1]=1;return arr}
  localStorage.setItem('ashenwild.starter','1')
  if(!localStorage.getItem('ashenwild.party'))localStorage.setItem('ashenwild.party',JSON.stringify([2,2,2].map(id=>({id,hp:55,level:16,xp:0}))))
 })
 const tap=()=>p.tap('[data-key=A]')
 const enter=async label=>{
  await p.goto('http://localhost:5173')
  await p.tap('#start')
  await p.getByText(/Enter Tide Arena/).waitFor()
  await p.waitForTimeout(450)
  await p.screenshot({path:'arena.png'})
  await tap()
  await p.getByText(/Leave Tide Arena/).waitFor()
  await p.keyboard.down('ArrowUp')
  await p.getByText(label).waitFor()
  await p.keyboard.up('ArrowUp')
 }
 await enter(/Deckhand Kit/)
 // Keep combat rolls stable while testing the badge and reload path.
 await p.evaluate(()=>{let seed=1;Math.random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)})
 for(const label of [/Deckhand Kit/,/Navigator Ren/,/Captain Nerida/]){
  await p.getByText(label).waitFor()
  await tap()
  await p.getByText('Fight',{exact:true}).waitFor()
  assert.equal(await p.getByText(/Capture/).count(),0)
  if(label.source==='Captain Nerida'){
    await p.waitForTimeout(400)
    await p.screenshot({path:'captain.png'})
  }
  while(await p.getByText('Fight',{exact:true}).isVisible()){
    await p.getByText('Fight',{exact:true}).tap()
    await p.getByText('Leaf Lash',{exact:true}).tap()
    await p.waitForSelector('#actions button')
  }
  await p.getByText('Continue',{exact:true}).tap()
 }
 await enter(/Wave Badge/)
 await tap()
 await p.getByText(/Orcrown will/).waitFor()
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('ashenwild.party')).map(m=>m.id)),[2,2,2,59])
 await tap()
 await p.tap('[data-key=Select]')
 await p.locator('#book.wave').waitFor()
 await p.tap('#badges')
 await p.getByText(/Wave Badge · Earned/).waitFor()
 await p.screenshot({path:'badge.png'})
 console.log('Three trainers, badge persistence and reward passed')
}finally{await browser.close()}
