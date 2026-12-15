import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const server=await createServer({server:{host:'127.0.0.1',port:5189},logLevel:'error'})
await server.listen()
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const page=await browser.newPage({viewport:{width:568,height:320},hasTouch:true,reducedMotion:'reduce'})
 const url=server.resolvedUrls.local[0]
 await page.route(url,r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace(/<script.*<\/script>/,'')}))
 await page.goto(url)
 const result=await page.evaluate(async()=>{
   const {battles}=await import('/src/battle.ts')
   const {unlocked,techniques}=await import('/src/combat.ts')
   const db=await (await fetch('/data/monsters.json')).json()
   const make=()=>battles(db,()=>{},()=>{})
   const click=label=>{
     const b=[...document.querySelectorAll('#actions button')].find(b=>b.textContent.startsWith(label))
     if(!b)throw Error('Missing '+label+' in '+document.querySelector('#actions').textContent)
     b.click()
   }
   await import('/src/style.css')
   await import('/node_modules/@fontsource/press-start-2p/latin.css')
   const {stats,nature}=await import('/src/individual.ts')
   const coverage=db.every(s=>{
     const choices=unlocked(s,100)
     return choices.length===12&&new Set(choices).size===12&&choices.every(m=>techniques[m])
   })
   let rng=300
   crypto.getRandomValues=arr=>{arr[0]=rng++;arr[1]=0;return arr}
   const old={id:1,level:15,xp:89,hp:49,pp:{Bite:4}}
   localStorage.setItem('ashenwild.party',JSON.stringify([old,old]))
   localStorage.setItem('ashenwild.bag',JSON.stringify({box:[old]}))
   const game=make()
   game.start(1)
   const [a,b]=game.party
   const distinct=nature(a)!==nature(b)&&JSON.stringify(stats(db[0],a))!==JSON.stringify(stats(db[0],b))
   const migrated=game.box[0].seed===302&&!a.prism
   game.team()
   click('Training');click('1 Mossjaw');click('Bite')
   const move=unlocked(db[0],15)[4]
   click(move)
   click('Back');click('Back');click('Back')
   const reload=make()
   reload.start(1)
   const saved=reload.party[0].equipped[0]===move&&reload.party[0].pp.Bite===4
   Math.random=()=>0
   const delay=window.setTimeout.bind(window)
   window.setTimeout=fn=>delay(fn,0)
   async function ready(){
     for(let i=0;i<100;i++){
       if(document.querySelector('#actions button'))return
       await new Promise(resolve=>delay(resolve,5))
     }
     throw Error('Turn stalled')
   }
   reload.step()
   const rare=document.querySelector('#foe').classList.contains('prism')
   click('Capture');await ready();click('Continue')
   const again=make()
   again.start(1)
   const captured=again.party[2].prism&&again.party[2].seed===303
   again.step()
   for(let i=0;i<5;i++){
     click('Fight');click('Leaf Lash');await ready()
     if(document.querySelector('#actions button').textContent==='Continue')break
   }
   click('Continue')
   const end=make()
   end.start(1)
   const m=end.party[0]
   const evolved=m.id===2&&m.seed===300&&m.equipped[0]===move
   end.team();click('Training');click('3 Scritch')
   return {distinct,migrated,saved,rare,captured,evolved,coverage}
 })
 assert(Object.values(result).every(Boolean),JSON.stringify(result))
 await page.evaluate(()=>document.fonts.ready)
 await page.screenshot({path:'training.png'})
 console.log(result)
}finally{await browser.close();await server.close()}
