import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import map from './public/maps/bramblevale.json' with {type:'json'}
import north from './public/maps/route1.json' with {type:'json'}
import db from './public/data/monsters.json' with {type:'json'}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
const cases=[[111,'Sunfall dunes'],[114,'Cindercrest'],[117,'Sunfall Temple'],[119,'Route 1'],[121,'Route 1'],[123,'Saltwick fishing'],[125,'Echo Cave'],
 [127,'Saltwick fishing'],[129,'Route 2'],[131,'Saltwick fishing'],[133,'Route 2'],
 [135,'Cindercrest'],[137,'Echo Cave'],[139,'Sunfall dunes'],[141,'Sunfall dunes'],
 [143,'Sunfall Temple'],[145,'Route 1'],[147,'Sunfall Temple'],[149,'Route 1'],
 [151,"Saltwick fishing"],[153,"Route 2"],[155,"Saltwick fishing"],[157,"Route 2"],[159,"Echo Cave"],[161,"Cindercrest"],[163,"Sunfall dunes"],[165,"Sunfall dunes"],[167,"Route 1"],[169,"Route 1"],[171,"Sunfall Temple"],[173,"Sunfall Temple"],
 [175,"Route 1"],
 [177,"Route 1"],
 [179,"Route 2"],
 [181,"Route 1"],
 [183,"Route 1"],
 [185,"Route 2"],
 [187,"Saltwick fishing"],
 [189,"Saltwick fishing"],
 [191,"Route 2"],
 [193,"Route 2"],
 [195,"Saltwick fishing"],
 [197,"Saltwick fishing"],
 [199,"Echo Cave"],
 [201,"Echo Cave"],
 [203,"Echo Cave"],
 [205,"Echo Cave"],
 [207,"Sunfall Temple"],
 [209,"Echo Cave"],
 [211,"Cindercrest"],
 [213,"Cindercrest"],
 [215,"Cindercrest"],
 [217,"Cindercrest"],
 [219,"Cindercrest"],
 [221,"Cindercrest"],
 [223,"Sunfall dunes"],
 [225,"Sunfall dunes"],
 [227,"Sunfall dunes"],
 [229,"Sunfall dunes"],
 [231,"Sunfall dunes"],
 [233,"Sunfall dunes"],
 [235,"Sunfall Temple"],
 [237,"Sunfall Temple"],
 [239,"Sunfall Temple"],
 [241,"Sunfall Temple"],
 [243,"Sunfall Temple"],
 [245,"Sunfall Temple"],
 [247,"Saltwick fishing"],
 [249,"Sunfall Temple"]]
for(const [id,area] of cases){
if(id<Number(process.argv[2]??0))continue
const middle=db[id-1],final=db[middle.evolution.id-1]
const base=db.find(m=>m.evolution?.id===id)??middle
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
 await p.tap('#start',{timeout:30000})
 await p.evaluate(()=>{Math.random=()=>0})
 await p.keyboard.down('ArrowUp')
 await p.waitForSelector('#battle')
 await p.keyboard.up('ArrowUp')
}
await p.addInitScript(member=>localStorage.setItem('ashenwild.party',JSON.stringify([member])),{id,level,hp:50,xp:level*6-1})
await begin()
assert.equal((await party())[0].id,id)
for(let turn=0;turn<3;turn++){
 await tap('Fight')
 await tap(middle.moves[0])
 await p.waitForSelector('#actions button')
 if(await p.getByText('Continue',{exact:true}).isVisible())break
}
await tap('Continue')
assert.equal((await party())[0].id,final.id)
await p.tap('[data-key=Select]')
await p.tap('#browse')
await p.tap('#areaPicker')
await p.locator('#cards').getByText(area).tap()
const card=p.locator('#cards').getByText(base.name,{exact:true})
for(let page=1;page<Math.ceil(db.length/10)&&!await card.count();page++){
 await p.locator('#info').getByText('▶').tap()
}
await card.tap()
await p.locator('#info').filter({hasText:db[base.evolution.id-1].name}).waitFor()
for(let i=base.id;i<final.id;i++)await p.getByLabel('Next species').tap()
await p.tap('#accept')
await p.screenshot({path:final.name.toLowerCase()+'.png'})
const y=await p.locator('#cards i').evaluate(i=>parseFloat(i.style.backgroundPositionY))
assert(Math.abs(y-Math.floor(final.frame/3)*100/(Math.ceil(db.length/3)-1))<.001)
assert.deepEqual(errors,[])
console.log(final.name,'evolution and rear sprite passed')
await p.close()
}
}finally{await browser.close()}
