import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import town from './public/maps/bramblevale.json' with {type:'json'}
import north from './public/maps/route1.json' with {type:'json'}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']})
try{
 const p=await browser.newPage({hasTouch:true,viewport:{width:844,height:390}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>localStorage.setItem('ashenwild.starter','1'))
 let spawn=[17,19-north.terrain.length]
 await p.route('**/maps/bramblevale.json',r=>r.fulfill({json:{...town,spawn}}))
 await p.goto('http://localhost:5173')
 await p.tap('#start')
 const hold=async(key,time)=>{
   await p.keyboard.down('Arrow'+key)
   await p.waitForTimeout(time)
   await p.keyboard.up('Arrow'+key)
   await p.waitForTimeout(380)
 }
 await hold('Up',1700)
 await p.screenshot({path:'terraces.png'})
 await p.keyboard.down('ArrowRight')
 await p.waitForTimeout(1470)
 await p.screenshot({path:'highwalk.png'})
 const wait=text=>p.locator('#speech').filter({hasText:text}).waitFor({timeout:9000})
 await wait('Trail supplies')
 await p.keyboard.up('ArrowRight')
 const a=()=>p.tap('[data-key=A]')
 const bag=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ashenwild.bag')))
 const before=(await bag()).prisms
 await a();await wait('three capture prisms')
 await a();await a();await wait('empty')
 assert.equal((await bag()).prisms,before+3)
 await a()
 await hold('Down',520)
 await p.screenshot({path:'landing.png'})
 spawn=[22,16-north.terrain.length]
 await p.reload();await p.tap('#start')
 await p.waitForTimeout(450)
 await p.screenshot({path:'underpass.png'})
 assert.deepEqual(errors,[])
 console.log('Stair ascent, deck crossing and one-time supplies passed')
}finally{await browser.close()}
