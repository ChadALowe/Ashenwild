import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import map from './public/maps/bramblevale.json' with {type:'json'}
import north from './public/maps/route1.json' with {type:'json'}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({hasTouch:true,viewport:{width:568,height:320}})
p.setDefaultTimeout(10000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.addInitScript(()=>localStorage.setItem('ashenwild.starter','1'))
await p.route('**/maps/bramblevale.json',r=>r.fulfill({json:{...map,spawn:[22,0]}}))
await p.route('**/maps/route1.json',r=>r.fulfill({json:{...north,zones:[[22,29,1,1]]}}))
let release
const blocked=new Promise(resolve=>{release=resolve})
let requests=0
await p.route('**/art/clearing.webp',async route=>{
  requests++
  await blocked
  await route.continue()
})
await p.goto('http://localhost:5173')
await p.tap('#start',{timeout:30000})
await p.waitForTimeout(350)
assert.equal(requests,1,'background should be requested before entering grass')
await p.evaluate(()=>{Math.random=()=>0})
await p.keyboard.down('ArrowUp')
await p.waitForSelector('#battle')
await p.keyboard.up('ArrowUp')
const panel=p.locator('#battle')
const layers=()=>panel.evaluate(el=>getComputedStyle(el).backgroundImage)
assert.match(await layers(),/clearing\.webp.*data:image\/webp/)
await p.waitForTimeout(350)
await p.screenshot({path:'preview-battle.png'})
const loaded=p.waitForResponse('**/art/clearing.webp')
release()
await (await loaded).finished()
await p.waitForTimeout(400)
await p.screenshot({path:'loaded-battle.png'})
assert.equal(requests,1)
for(const [region,name] of Object.entries({underground:'cavern',volcano:'caldera',shore:'shore',desert:'sunfall',vault:'sanctum'})){
  await panel.evaluate((el,c)=>el.className=c,region)
  assert.match(await layers(),new RegExp(name+'\\.webp.*data:image/webp'))
}
assert.deepEqual(errors,[])
console.log('Early request, cold-cache fallback and all six scene layers passed')
}finally{await browser.close()}
