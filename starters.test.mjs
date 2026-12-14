import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import db from './public/data/monsters.json' with {type:'json'}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 for(const [i,m] of db.filter(m=>m.starter).entries()){
 const page=await browser.newPage({hasTouch:true,viewport:[{width:844,height:390},{width:640,height:360},{width:568,height:320}][i]})
 page.setDefaultTimeout(12000)
 page.on('pageerror',console.error)
 await page.goto('http://localhost:5173')
 await page.tap('#start')
 await page.locator('#cards button').nth(i).tap()
 await page.waitForTimeout(300)
 await page.screenshot({path:i?'/tmp/s'+i+'.png':'starters.png'})
 await page.getByText('Choose '+m.name).tap()
 await page.reload()
 await page.tap('#start')
 await page.tap('[data-key=Select]')
 await page.locator('#cards').getByText(m.name).waitFor()
 await page.tap('#accept')
 await page.getByText('Front view').waitFor()
 if(i===2)await page.screenshot({path:'/tmp/guide.png'})
 await page.tap('[aria-label="Next species"]')
 await page.tap('#closeBook')
 assert.equal(await page.evaluate(()=>localStorage.getItem('ashenwild.starter')),String(m.id))
 await page.close()
 console.log(m.name,'passed')
 }
}finally{await browser.close()}
