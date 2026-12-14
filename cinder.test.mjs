import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
const p=await browser.newPage({hasTouch:true,viewport:{width:844,height:390}})
try{
 p.setDefaultTimeout(20000)
 p.on('pageerror',console.error)
 const wait=t=>p.locator('#speech').filter({hasText:t}).waitFor()
 const walk=async(d,t)=>{
   await p.keyboard.down('Arrow'+d)
   await wait(t)
   await p.keyboard.up('Arrow'+d)
 }
 const a=()=>p.tap('[data-key=A]')
 const bag=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ashenwild.bag')))
 await p.goto('http://localhost:5173')
 await p.evaluate(()=>{
   localStorage.setItem('ashenwild.starter','1')
   localStorage.setItem('ashenwild.party',JSON.stringify([{id:3,level:45,hp:110,xp:0,partner:true}]))
   localStorage.setItem('ashenwild.bag',JSON.stringify({flags:['boss','fern'],coins:168,box:[]}))
 })
 async function enter(){
   await p.reload();await p.tap('#start')
   await p.keyboard.down('x')
   await walk('Right','East pass')
   await p.keyboard.up('x')
   await a()
   await p.getByText(/Hearthgate/).waitFor()
 }
 async function fight(){
   const boss=await p.getByText("A  Geodread",{exact:true}).count()
   await a()
   if(boss){await p.waitForTimeout(400);await p.screenshot({path:"caldera.png"})}
   for(let i=0;i<6;i++){
     await p.getByText('Fight',{exact:true}).tap()
     await p.getByText('Quake',{exact:true}).tap()
     await p.waitForSelector('#actions button')
     if(await p.getByText('Continue',{exact:true}).isVisible())break
   }
   await p.getByText('Continue',{exact:true}).tap()
 }
 await enter()
 await p.screenshot({path:'hearthgate.png'})
 await walk('Right','Foreman')
 await fight()
 assert((await bag()).flags.includes('vale'))
 await walk('Down','Return to Bramblevale')
 await a()
 await wait('East pass')
 await a()
 await walk('Up','Geodread')
 await p.screenshot({path:'mine.png'})
 await fight()
 assert((await bag()).flags.includes('sentinel'))
 await enter()
 await walk('Right','Foreman')
 const gold=(await bag()).coins
 await a()
 await wait('licence')
 await a()
 await a()
 await wait('furnaces')
 assert.equal((await bag()).coins,gold+120)
 assert((await bag()).flags.includes('fern'))
 console.log('Region transition, duels, licence and old progress passed')
}catch(e){await p.screenshot({path:'/tmp/error.png'});throw e}finally{await browser.close()}
