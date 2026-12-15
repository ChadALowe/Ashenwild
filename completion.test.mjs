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
   const {habitats}=await import('/src/combat.ts')
   const db=await (await fetch('/data/monsters.json')).json()
   const make=()=>battles(db,()=>{},()=>{})
   const click=label=>{
     const b=[...document.querySelectorAll('#actions button')].find(b=>b.textContent.startsWith(label))
     if(!b)throw Error('Missing '+label+' in '+document.querySelector('#actions').textContent)
     b.click()
   }
   // Skip effect delays and fix encounter, capture and damage rolls in this isolated page.
   const delay=window.setTimeout.bind(window)
   window.setTimeout=fn=>delay(fn,0)
   async function ready(){
     for(let n=0;n<80;n++){
       if(document.querySelector('#actions button'))return
       await new Promise(resolve=>delay(resolve,2))
     }
     throw Error('Battle stalled')
   }
   const ids=[]
   for(const base of db.slice(174).filter(m=>m.evolution)){
     const area=Object.keys(habitats).find(key=>habitats[key].includes(base.id))
     const pool=habitats[area]
     const rolls=[0,(pool.indexOf(base.id)+.5)/pool.length,0]
     if(area==='fishing')rolls.shift()
     Math.random=()=>rolls.shift()??0
     localStorage.setItem('ashenwild.party',JSON.stringify([{id:1,level:5,hp:20,xp:0}]))
     const bag=JSON.parse(localStorage.getItem('ashenwild.bag')||'{}')
     localStorage.setItem('ashenwild.bag',JSON.stringify({...bag,prisms:1}))
     const game=make()
     game.start(1)
     game.step(...['depths','caldera','coast','fishing','desert','vault'].map(k=>area===k))
     click('Capture');await ready();click('Continue')
     if(game.party[1]?.id!==base.id)throw Error('Capture failed '+base.name)
     const level=base.evolution.level-1
     localStorage.setItem('ashenwild.party',JSON.stringify([{...game.party[1],level,xp:level*6-1}]))
     const fight=make()
     fight.start(1);fight.step()
     for(let i=0;i<4;i++){
       click('Fight');click(base.moves[0]);await ready()
       if(fight.party[0].id===base.evolution.id)break
     }
     click('Continue')
     const reload=make()
     reload.start(1)
     if(reload.party[0].id!==base.evolution.id||!reload.registered.has(base.id))throw Error('Evolution failed '+base.name)
     ids.push(base.id,reload.party[0].id)
   }
   return ids
 })
 assert.deepEqual(result,Array.from({length:76},(_,i)=>175+i))
 console.log('38 wild encounters, captures, evolutions and save reloads passed')
}finally{await browser.close();await server.close()}
