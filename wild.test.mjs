import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import map from './public/maps/bramblevale.json' with {type:'json'}
import north from './public/maps/route1.json' with {type:'json'}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({hasTouch:true,viewport:{width:640,height:360}})
 p.setDefaultTimeout(18000)
 await p.addInitScript(()=>localStorage.setItem('ashenwild.starter','1'))
 await p.route('**/maps/bramblevale.json',r=>r.fulfill({json:{...map,spawn:[22,7-north.terrain.length]}}))
 await p.goto('http://localhost:5173')
 await p.tap('#start')
 await p.getByText(/Enter Echo/).waitFor()
 await p.tap('[data-key=A]')
 await p.getByText(/Exit to Whisperwood/).waitFor()
 await p.evaluate(()=>{Math.random=()=>0})
 const key=p.keyboard
 await key.down('ArrowUp')
 await p.getByText(/Scout Mara/).waitFor()
 await p.waitForTimeout(510)
 await key.up('ArrowUp')
 await key.down('ArrowRight')
 await p.getByText(/Wild Rivolt/).waitFor()
 await key.up('ArrowRight')
 await p.waitForTimeout(400)
 await p.screenshot({path:'rivolt.png'})
 await p.getByText(/Capture [0-9]/).tap()
 await p.getByText('Continue',{exact:true}).tap()
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('ashenwild.party'))[1].id),16)
 console.log('Wild cave capture passed')
}finally{await browser.close()}
