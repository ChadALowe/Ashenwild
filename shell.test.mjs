import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import map from './public/maps/bramblevale.json' with {type:'json'}
import north from './public/maps/route1.json' with {type:'json'}
import db from './public/data/monsters.json' with {type:'json'}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
for(const [id,area] of [[111,'Sunfall dunes'],[114,'Cindercrest'],[117,'Sunfall Temple']]){
const base=db[id-2],middle=db[id-1],final=db[id]
const level=middle.evolution.level-1
const p=await browser.newPage({hasTouch:true,viewport:{width:568,height:320}})
p.setDefaultTimeout(10000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.addInitScript(()=>localStorage.setItem('ashenwild.starter','1'))
await p.route('**/maps/bramblevale.json',r=>r.fulfill({json:{...map,spawn:[22,0]}}))
await p.route('**/maps/route1.json',r=>r.fulfill({json:{...north,zones:[[22,29,1,1]]}}))
const tap=text=>p.locator('#actions button').filter({hasText:text}).first().tap()
const party=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ashenwild.party')))
async function begin(){
 await p.goto('http://localhost:5173')
 await p.tap('#start')
 await p.evaluate(()=>{Math.random=()=>0})
 await p.keyboard.down('ArrowUp')
 await p.waitForSelector('#battle')
 await p.keyboard.up('ArrowUp')
}
await p.addInitScript(member=>localStorage.setItem('ashenwild.party',JSON.stringify([member])),{id,level,hp:80,xp:level*6-1})
await begin()
await tap('Fight')
await tap(middle.moves[0])
await tap('Continue')
assert.equal((await party())[0].id,final.id)
await p.tap('[data-key=Select]')
await p.tap('#browse')
await p.tap('#areaPicker')
await p.getByText(area).tap()
if(!await p.getByText(base.name).count())await p.locator("#info").getByText("▶").tap()
await p.getByText(base.name).tap()
await p.locator('#info').filter({hasText:middle.name}).waitFor()
await p.getByLabel('Next species').tap()
await p.getByLabel('Next species').tap()
await p.tap('#accept')
await p.screenshot({path:final.name.toLowerCase()+'.png'})
const y=await p.locator('#cards i').evaluate(i=>parseFloat(i.style.backgroundPositionY))
assert(Math.abs(y-Math.floor(final.frame/3)*100/(Math.ceil(db.length/3)-1))<.001)
assert.deepEqual(errors,[])
console.log(final.name,'evolution and rear sprite passed')
await p.close()
}
}finally{await browser.close()}
