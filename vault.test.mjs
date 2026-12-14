import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import town from './public/maps/bramblevale.json' with {type:'json'}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({hasTouch:true,viewport:{width:640,height:360}})
 p.setDefaultTimeout(14000)
 await p.route('**/maps/bramblevale.json',r=>r.fulfill({json:{...town,spawn:[1,13]}}))
 await p.addInitScript(()=>localStorage.setItem('ashenwild.starter','4'))
 const tap=()=>p.tap('[data-key=A]')
 const move=async(dir,label)=>{
   await p.keyboard.down('Arrow'+dir)
   await p.getByText(label).waitFor()
   await p.keyboard.up('Arrow'+dir)
 }
 const vault=(await import('./public/maps/vault.json',{with:{type:'json'}})).default
 const desert=(await import('./public/maps/sunfall.json',{with:{type:'json'}})).default
 let spawn=vault.spawn
 await p.route('**/maps/vault.json',r=>r.fulfill({json:{...vault,spawn}}))
 await p.route('**/maps/sunfall.json',r=>r.fulfill({json:{...desert,spawn:[13,7]}}))
 await p.addInitScript(()=>{
   if(!localStorage.getItem('ashenwild.bag')){
     localStorage.setItem('ashenwild.bag',JSON.stringify({flags:['sunfall','dawn','dusk']}))
     localStorage.setItem('ashenwild.party',JSON.stringify([{id:3,hp:105,level:45,xp:0}]))
   }
 })
 async function enter(x,y){
   spawn=[x,y]
   await p.goto('http://localhost:5173')
   await p.tap('#start')
   await p.getByText(/West pass/).waitFor()
   await tap()
   await p.getByText(/Sunfall Temple/).waitFor()
   await tap()
   await p.getByText(/temple is quiet/).waitFor()
   await tap()
 }
 const bag=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ashenwild.bag')))
 await enter(13,23)
 await p.waitForTimeout(400)
 await p.screenshot({path:'vault.png'})
 await move('Down',/Return to Sunfall/)
 await tap()
 await p.getByText(/Sunfall Temple/).waitFor()
 await enter(17,21)
 await tap()
 await p.getByText(/stays cold/).waitFor()
 assert(!(await bag()).flags.includes('horizon'))
 for(const [x,y,key] of [[9,21,'horizon'],[17,13,'eclipse']]){
   await enter(x,y)
   await tap()
   await p.getByText(/seal crumbles/).waitFor()
   assert((await bag()).flags.includes(key))
 }
 await enter(13,23)
 await move('Up',/Aurephinx/)
 await tap()
 await p.getByText('Fight',{exact:true}).waitFor()
 assert.equal(await p.getByText(/Capture/).count(),0)
 await p.waitForTimeout(500)
 await p.screenshot({path:'sphinx.png'})
 while(await p.getByText('Fight',{exact:true}).isVisible()){
   await p.getByText('Fight',{exact:true}).tap()
   await p.getByText('Canopy Crash',{exact:true}).tap()
   await p.waitForSelector('#actions button')
 }
 await p.getByText(/Aurephinx joined/).waitFor()
 assert((await bag()).flags.includes('sphinx'))
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('ashenwild.party'))[1].id),68)
 await enter(13,23)
 await p.getByText(/Vault cleared/).waitFor()
 await enter(8,22)
 await p.evaluate(()=>{Math.random=()=>0})
 await move('Left',/Wild Urnlet/)
 await p.getByText(/Capture [0-9]/).tap()
 await p.getByText('Continue',{exact:true}).tap()
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('ashenwild.party'))[2].id),66)
 console.log('Vault exit, wrong switch, saved seals, guardian and recruitment passed')
}finally{await browser.close()}
