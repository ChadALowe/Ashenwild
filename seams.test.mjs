import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

// Inspect the rendered scene before HTML controls obscure the pond and paths.
for(const canvas of [true,false]){
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium',
    args:['--no-sandbox',canvas?'--disable-webgl':'--enable-unsafe-swiftshader']})
  try{
    const p=await browser.newPage({hasTouch:true,viewport:{width:1280,height:576}})
    await p.addInitScript(()=>localStorage.setItem('ashenwild.starter','1'))
    await p.goto('http://localhost:5173')
    await p.tap('#start',{timeout:30000})
    assert.equal(await p.evaluate(()=>!!document.querySelector('canvas').getContext('2d')),canvas)
    for(const [width,height] of [[1280,576],[844,390],[800,360],[640,288],[960,432],[1024,461],[932,430],[568,320]]){
      await p.setViewportSize({width,height})
      await p.waitForFunction(()=>document.querySelector('canvas').width===innerWidth)
      await p.waitForTimeout(400)
      const gaps=await p.evaluate(async()=>{
        const c=document.querySelector('canvas')
        const ctx=c.getContext('2d')
        let pixels
        if(ctx)pixels=ctx.getImageData(0,0,c.width,c.height).data
        else{
          const gl=c.getContext('webgl')||c.getContext('webgl2')
          pixels=new Uint8Array(c.width*c.height*4)
          await new Promise(resolve=>requestAnimationFrame(()=>{
            gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
            resolve()
          }))
        }
        let holes=0,opaque=0
        for(let i=0;i<pixels.length;i+=4){
          if(pixels[i+3]===255&&pixels[i+1]>100)opaque++
          // Phaser background #19142e should never show through Bramblevale.
          if(pixels[i]===25&&pixels[i+1]===20&&pixels[i+2]===46)holes++
        }
        if(opaque<c.width*c.height/2)throw Error('No visible world frame')
        return holes
      })
      assert.equal(gaps,0,(canvas?'Canvas':'WebGL')+' exposed background at '+width+'x'+height)
      if(width===1280&&canvas)await p.screenshot({path:'bramblevale.png'})
    }
    console.log(canvas?'Canvas':'WebGL','passed at eight landscape sizes')
  }finally{await browser.close()}
}
