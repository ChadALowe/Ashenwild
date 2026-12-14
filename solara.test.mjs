import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import town from './public/maps/bramblevale.json' with {type:'json'}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({hasTouch:true,viewport:{width:844,height:390}})
 p.setDefaultTimeout(16000)
 p.on('pageerror',console.error)
 await p.route('**/maps/bramblevale.json',r=>r.fulfill({json:{...town,spawn:[1,13]}}))
 await p.addInitScript(()=>{
  localStorage.setItem('ashenwild.starter','1')
  if(!localStorage.getItem('ashenwild.party'))localStorage.setItem('ashenwild.party',JSON.stringify([9,9,9].map(id=>({id,hp:90,level:36,xp:0}))))
 })
 const tap=()=>p.tap('[data-key=A]')
 const enter=async label=>{
  await p.goto('http://localhost:5173')
  await p.tap('#start')
  await p.getByText(/West pass/).waitFor()
  await tap()
  await p.getByText(/Sandstorm/).waitFor()
  await p.keyboard.down('ArrowRight')
  await p.getByText(/Solara Inn/).waitFor()
  await p.keyboard.up('ArrowRight')
  await tap()
  await p.getByText(/Everyone is rested/).waitFor()
  await tap()
  await p.keyboard.down('ArrowRight')
  await p.getByText(/Enter Sun Arena/).waitFor()
  await p.keyboard.up('ArrowRight')
  await p.waitForTimeout(450)
  await p.screenshot({path:'solara.png'})
  await tap()
  await p.getByText(/Leave Sun Arena/).waitFor()
  await p.keyboard.down('ArrowUp')
  await p.getByText(label).waitFor()
  await p.keyboard.up('ArrowUp')
 }
 await enter(/Scout Ivo/)
 for(const label of [/Scout Ivo/,/Ranger Suri/,/Warden Azra/]){
  await p.getByText(label).waitFor()
  await tap()
  await p.getByText('Fight',{exact:true}).waitFor()
  assert.equal(await p.getByText(/Capture/).count(),0)
  if(label.source==='Warden Azra'){
    await p.waitForTimeout(400)
    await p.screenshot({path:'azra.png'})
  }
  while(await p.getByText('Fight',{exact:true}).isVisible()){
    await p.getByText('Fight',{exact:true}).tap()
    await p.getByText('Tidal Echo',{exact:true}).tap()
    await p.waitForSelector('#actions button')
  }
  await p.getByText('Continue',{exact:true}).tap()
 }
 await enter(/Sun Badge/)
 await tap()
 await p.getByText(/Solflare has/).waitFor()
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('ashenwild.party')).map(m=>m.id)),[9,9,9,71])
 await tap()
 await p.tap('[data-key=Select]')

 await p.tap('#badges')
 await p.getByText(/Wave Badge · Locked/).waitFor()
 await p.tap('#changeBadge')
 await p.getByText(/Sun Badge · Earned/).waitFor()
 await p.screenshot({path:'sunbadge.png'})
 console.log('Three trainers, badge persistence and reward passed')
}finally{await browser.close()}
