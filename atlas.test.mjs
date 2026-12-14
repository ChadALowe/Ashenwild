import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import town from './public/maps/bramblevale.json' with {type:'json'}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({hasTouch:true,viewport:{width:568,height:320}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(15000)
 await p.addInitScript(()=>localStorage.setItem('ashenwild.starter','1'))
 await p.route('**/maps/bramblevale.json',r=>r.fulfill({json:{...town,spawn:[1,13]}}))
 await p.goto('http://localhost:5173')
 await p.tap('#start')
 await p.tap('[data-key=Start]')
 await p.tap('#openAtlas')
 assert.equal(await p.locator('.here').getAttribute('aria-label'),'Bramblevale')
 await p.screenshot({path:'world.png'})
 for(const b of await p.locator('#land button').all()){
   await b.tap()
   assert.equal(await p.locator('#place').textContent(),await b.getAttribute('aria-label'))
   assert(await p.locator('#closeAtlas').evaluate(b=>b.getBoundingClientRect().bottom<=innerHeight))
 }
 await p.tap('#closeAtlas')
 await p.tap('[data-key=A]')
 await p.getByText(/Sunfall · Sandstorm/).waitFor()
 await p.keyboard.press('m')
 assert.equal(await p.locator('.here').getAttribute('aria-label'),'Sunfall')
 await p.keyboard.press('ArrowRight')
 assert.equal(await p.locator('#place').textContent(),'Bramblevale')
 await p.keyboard.press('m')
 await p.locator('#atlas').waitFor({state:'hidden'})
 assert.deepEqual(errors,[])
 console.log('Touch and keyboard map, all landmarks, current region and resume passed')
}finally{await browser.close()}
