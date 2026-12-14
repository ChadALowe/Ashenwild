import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({hasTouch:true})
 await page.addInitScript(()=>localStorage.setItem("ashenwild.starter","1"))
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
await page.addInitScript(()=>{
 Element.prototype.requestFullscreen=async()=>{window.requested=true;throw Error('unsupported')}
})
await page.goto('http://localhost:5173')
await page.waitForSelector('canvas')
for(const [width,height] of [[1280,720],[844,390],[390,844],[640,360]]){
 await page.setViewportSize({width,height})
 await page.waitForTimeout(350)
 const canvas=page.locator('canvas')
 const box=await canvas.boundingBox()
 console.log(box,errors)
 assert.equal(box.width,width)
 assert.equal(box.height,height)
 await page.waitForFunction(()=>document.querySelector("canvas").width===innerWidth&&document.querySelector("canvas").height===innerHeight)
 await page.screenshot({path:'/tmp/'+width+'.png'})
 await page.tap('#start')
 assert.ok(await page.evaluate(()=>window.requested))
 if(width<height){
   await page.waitForSelector('#rotate')
   await page.setViewportSize({width:height,height:width})
   await page.waitForSelector('#rotate',{state:'hidden'})
 }
 if(width===844){
   await page.waitForTimeout(600)
   await page.screenshot({path:'village.png'})
   const client=await page.context().newCDPSession(page)
   const d=await page.locator('#cross').boundingBox()
   const b=await page.locator('[data-key=B]').boundingBox()
   const points=[{x:d.x+d.width*.85,y:d.y+d.height/2,id:1},{x:b.x+b.width/2,y:b.y+b.height/2,id:2}]
   const touch=(type,touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints})
   await touch('touchStart',points)
   await page.waitForSelector('#cross.held')
   await page.waitForSelector('[data-key=B].held')
   await touch('touchEnd',[])
   await page.waitForSelector('.held',{state:'detached'})
   await page.tap("[data-key=L]")
   await page.getByText("Shoreline").waitFor()
   await page.waitForTimeout(250)
   await page.tap("[data-key=A]")
   await page.tap('[data-key=Start]')
   await page.fill('input','70')
   await page.tap('#resume')
 }
 await page.touchscreen.tap(width/2,height/2)
 await page.tap('#back')
}
await page.tap('#sound')
assert.equal(await page.getAttribute('#sound','aria-pressed'),'true')
await page.reload()
await page.waitForSelector('canvas')
assert.equal(await page.inputValue('input'),'70')
assert.deepEqual(errors,[])
}finally{await browser.close()}
