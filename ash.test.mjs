import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import town from './public/maps/bramblevale.json' with {type:'json'}
import region from './public/maps/cindercrest.json' with {type:'json'}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({hasTouch:true,viewport:{width:640,height:360}})
 p.setDefaultTimeout(14000)
 await p.route('**/maps/bramblevale.json',r=>r.fulfill({json:{...town,spawn:[43,13]}}))
 region.terrain[19]=region.terrain[19].slice(0,13)+'~'+region.terrain[19].slice(14)
 await p.route('**/maps/cindercrest.json',r=>r.fulfill({json:region}))
 await p.addInitScript(()=>localStorage.setItem('ashenwild.starter','4'))
 await p.goto('http://localhost:5173')
 await p.tap('#start')
 await p.getByText(/East pass/).waitFor()
 await p.tap('[data-key=A]')
 await p.getByText(/Hearthgate/).waitFor()
 await p.evaluate(()=>{Math.random=()=>0})
 await p.keyboard.down('ArrowUp')
 await p.getByText(/Wild Grimsilk/).waitFor()
 await p.keyboard.up('ArrowUp')
 await p.waitForTimeout(450)
 await p.screenshot({path:'caldera.png'})
 await p.getByText(/Capture [0-9]/).tap()
 await p.getByText('Continue',{exact:true}).tap()
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('ashenwild.party'))[1].id),19)
 console.log('Cindercrest capture passed')
}finally{await browser.close()}
