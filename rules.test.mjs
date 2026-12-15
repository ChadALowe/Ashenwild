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
   const {first,catchChance,techniques,passive,movesAt}=await import('/src/combat.ts')
   const db=await (await fetch('/data/monsters.json')).json()
   const make=()=>battles(db,()=>{},()=>{})
   const click=label=>{
     const b=[...document.querySelectorAll('#actions button')].find(b=>b.textContent.startsWith(label))
     if(!b)throw Error('Missing '+label+' in '+document.querySelector('#actions').textContent)
     b.click()
   }
   const delay=window.setTimeout.bind(window)
   window.setTimeout=fn=>delay(fn,0)
   const events=[]
   new MutationObserver(()=>events.push(document.querySelector('#log').textContent))
     .observe(document.querySelector('#log'),{childList:true})
   async function ready(){
     for(let i=0;i<100;i++){
       if(document.querySelector('#actions button'))return
       await new Promise(resolve=>delay(resolve,5))
     }
     throw Error('Turn stalled')
   }
   localStorage.setItem('ashenwild.party',JSON.stringify([{id:6,level:40,hp:80,xp:0}]))
   const game=make()
   game.start(6)
   Math.random=()=>0
   game.step()
   const foeHP=()=>document.querySelector('#enemy progress').value
   const initial=foeHP()
   click('Fight')
   Math.random=()=>.99
   click('Forge Blast')
   await ready()
   const miss=initial===foeHP()&&game.party[0].pp['Forge Blast']===7
   game.heal()
   const recovered=!game.party[0].pp
   click('Fight')
   click('Iron Claw')
   await ready()
   return {
     miss,recovered,critical:events.some(x=>x.includes('Critical!')),
     priority:first(1,100,'Ambush','Bite'),speed:first(20,30,'Scratch','Bite'),
     coverage:db.every(s=>movesAt(s,10).every(m=>techniques[m]?.[2]>0)),
     effects:new Set(db.map(s=>passive(s.ability))).size,
     condition:catchChance(db[0],.5,true)>catchChance(db[0],.5,false),
     species:catchChance(db[0],1,false)>catchChance(db[2],1,false)
   }
 })
 assert.deepEqual(result,{miss:true,recovered:true,critical:true,priority:true,speed:false,coverage:true,effects:7,condition:true,species:true})
 console.log('Miss, PP recovery, critical hit, priority, speed, move coverage, passives and capture odds passed')
}finally{await browser.close();await server.close()}
