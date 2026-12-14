import {chromium} from 'playwright-core'
import map from './public/maps/bramblevale.json' with {type:'json'}
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({hasTouch:true,viewport:{width:844,height:390}})
 await page.addInitScript(()=>localStorage.setItem("ashenwild.starter","1"))
 page.setDefaultTimeout(6500)
 page.on('pageerror',console.error)
 let spawn
 await page.route('**/maps/bramblevale.json',route=>route.fulfill({json:{...map,spawn}}))
 const a=()=>page.tap('[data-key=A]')
 const wait=text=>page.locator('#speech').filter({hasText:text}).waitFor()
 for(const [x,y,name] of [[14,10,'Fern'],[30,10,'Nessa'],[6,10,'Hollis'],[38,10,'Pip'],[7,19,'Bram']]){
   spawn=[x,y]
   await page.goto('http://localhost:5173')
   await page.tap('#start')
   await wait('Enter')
   await a()
   await wait('Leave')
   await page.keyboard.down('ArrowUp')
   await wait(name)
   await page.keyboard.up('ArrowUp')
   await a()
   await wait('▶')
   if(name==='Fern')await page.screenshot({path:'cottage.png'})
   if(name==="Nessa")await a()
   await a()
   await a()
   if(name==="Pip"||name==="Bram"){
     if(name==="Pip"){
       await page.getByText(/Capture prism/).tap()
       await page.getByText("68 gold").waitFor()
       await page.screenshot({path:"market.png"})
     }
     await page.locator("#actions button").filter({hasText:"Leave"}).tap()
   }
   await page.keyboard.down('ArrowDown')
   await wait('Leave')
   await page.keyboard.up('ArrowDown')
   await a()
   await wait('Enter')
   console.log(name,'passed')
 }
}finally{await browser.close()}
