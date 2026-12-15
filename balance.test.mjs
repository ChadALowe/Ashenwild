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
   const db=await (await fetch('/data/monsters.json')).json()
   const make=()=>battles(db,()=>{},()=>{})
   const click=label=>{
     const b=[...document.querySelectorAll('#actions button')].find(b=>b.textContent.startsWith(label))
     if(!b)throw Error('Missing '+label+' in '+document.querySelector('#actions').textContent)
     b.click()
   }
   window.setTimeout=fn=>{queueMicrotask(fn);return 1}
   const results=[]
   for(let seed=1;seed<=50;seed++){
     let x=seed
     let profile=seed
     crypto.getRandomValues=arr=>{arr[0]=profile=(Math.imul(profile,1664525)+1013904223)>>>0;arr[1]=1;return arr}
     Math.random=()=>((x=(x*1664525+1013904223)>>>0)/4294967296)
     localStorage.clear()
     localStorage.setItem('ashenwild.party',JSON.stringify([2,2,2].map(id=>({id,hp:55,level:16,xp:0}))))
     const game=make()
     game.start(1)
     for(const trainer of ['tide1','tide2','wave']){
       game.challenge(trainer)
       for(let turn=0;turn<30;turn++){
         click('Fight');click('Leaf Lash')
         for(let n=0;n<200&&!document.querySelector('#actions button');n++)await Promise.resolve()
         if(document.querySelector('#actions button')?.textContent==='Continue')break
       }
       if(!game.flags.has(trainer)){results.push(document.querySelector('#log').textContent);break}
       click('Continue')
     }
     if(game.flags.has('wave'))results.push('won')
   }
   return results
 })
 console.log(result.filter(x=>x==='won').length,'wins out of 50',result.slice(0,4))
 assert(result.filter(x=>x==='won').length>=35)
}finally{await browser.close();await server.close()}
