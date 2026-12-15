import fs from 'node:fs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({hasTouch:true,viewport:{width:844,height:390}})
 const errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 if(process.argv[2]){
   await p.context().setOffline(true)
   await p.setContent(fs.readFileSync(process.argv[2],'utf8'))
 }
 else{
   await p.goto('http://localhost:5173')
   await p.tap('#gallery')
 }
 await p.waitForSelector('article',{timeout:8000})
 const cards=p.locator('article:visible')
 assert.equal(await cards.count(),250)
 await p.evaluate(()=>document.fonts.ready)
 await p.waitForTimeout(450)
 await p.screenshot({path:'gallery.png'})
 await cards.last().scrollIntoViewIfNeeded()
 assert.match(await cards.last().innerText(),/Prismane/)
 await p.fill('input','#250')
 assert.equal(await cards.count(),1)
 await p.tap('#turn')
 assert.equal(await p.locator('.rear article:visible').count(),1)
 await p.fill('input','mossjaw')
 assert.equal(await cards.count(),1)
 await p.selectOption('select','Fire')
 await p.tap('#reset')
 assert.equal(await cards.count(),250)
 await p.selectOption('select','Nature')
 assert((await cards.allTextContents()).every(s=>s.includes('Nature')))
 await p.setViewportSize({width:360,height:740})
 await p.waitForTimeout(350)
 await p.screenshot({path:'gallery-mobile.png'})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
 console.log('250 entries, search, types, reset, rear view and portrait layout passed')
}finally{await browser.close()}
