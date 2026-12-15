import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({hasTouch:true,viewport:{width:844,height:390}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(!r.ok())errors.push(r.url())})
 await p.addInitScript(()=>localStorage.setItem('ashenwild.starter','1'))
 await p.goto('http://localhost:5173')
 await p.waitForSelector('#start:enabled',{timeout:60000})
 const files=await p.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.includes('/art/')).map(r=>[r.name.split('/').pop(),r.encodedBodySize]))
 const bytes=files.reduce((n,[,size])=>n+size,0)
 assert(files.some(([name])=>name==='guardians.webp'))
 assert(bytes>0 && bytes<18000000,'Unexpected startup art bytes: '+bytes)
 console.log('Startup artwork bytes',bytes)
 await p.tap('#start')
 await p.waitForTimeout(500)
 await p.screenshot({path:'assets.png'})
 assert.deepEqual(errors,[])
}finally{await browser.close()}
