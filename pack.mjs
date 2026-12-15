import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright-core'
import fs from 'node:fs'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
const page=await browser.newPage()
// Atlas packing only. Copy the generated poses into identical, bottom-aligned cells.
for(const [side,boxes] of Object.entries({
front:[[10,103,265,319],[280,80,588,321],[592,0,971,322],
[8,425,271,628],[272,369,589,628],[592,325,971,627],
[0,707,265,936],[266,666,608,943],[609,628,971,925],
[3,1030,264,1239],[269,977,638,1239],[659,938,937,1240],
[5,1322,294,1604],[301,1274,551,1618],[574,1243,971,1619]],
back:[[35,114,250,316],[300,89,556,317],[597,5,956,325],
[14,418,265,616],[272,380,577,618],[592,345,957,622],
[25,708,273,935],[275,696,592,943],[594,629,964,925],
[20,1012,263,1225],[285,985,595,1236],[658,936,926,1224],
[19,1320,297,1586],[320,1274,566,1598],[578,1235,953,1614]]
})){
 boxes.push(...(side==="front"?[[4,130,510,441],[560,220,870,440],[950,20,1536,445]]:[[25,600,490,963],[578,705,890,942],[969,520,1521,969]]))
 boxes.push(...(side==="front"?[[118,66,363,250],[420,0,840,274],[910,85,1117,251],[23,255,432,584],[470,359,765,588],[797,274,1238,585]]:[[108,636,329,855],[412,589,805,868],[916,685,1119,859],[16,865,426,1235],[464,984,765,1227],[811,872,1231,1230]]))
 const data=await page.evaluate(async({boxes,url,extra,ash,sheets,side,coast,angling,arena,reef,relics,vault,solara,frostUrl,shellUrl,emberUrl,briarUrl,batchUrls,expansion})=>{
 const poses=await Promise.all(sheets.map(async src=>{const im=new Image();im.src=src;await im.decode();return im}))
 for(const [n,rows] of [[0,86,172,255,346,432,520],[1,84,171,255,340,426,520],[2,83,166,256,342,425,520]].entries()){
   for(let i=0;i<(n===2?8:9);i++){
     const row=Math.floor(i/3)+(side==='back'?3:0),col=i%3
     const edges=n===2?[0,82,167,260]:[0,84,172,260]
     boxes.push([edges[col],rows[row],edges[col+1],rows[row+1]].map(v=>Math.round(v*887/260)))
   }
 }
 const image=new Image();image.src=url;await image.decode()
 const cave=new Image();cave.src=extra;await cave.decode()
 const fire=new Image();fire.src=ash;await fire.decode()
 const sea=new Image();sea.src=coast;await sea.decode()
 boxes.push(...(side==="front"?[[0,35,390,371],[400,33,800,376],[810,70,1254,370]]:[[0,390,390,724],[400,380,800,724],[810,420,1254,710]]))
 const fish=new Image();fish.src=angling;await fish.decode()
 const y=side==="front"?0:512
 for(const x of [0,512,1024])boxes.push([x,y,x+512,y+512])
 const tide=new Image();tide.src=arena;await tide.decode()
 const [top,end]=side==="front"?[0,390]:[391,758]
 for(const [l,r] of [[0,440],[440,800],[800,1254]])boxes.push([l,top,r,end])
 const coral=new Image();coral.src=reef;await coral.decode()
 for(const [l,r] of [[0,512],[512,1000],[1000,1536]])boxes.push([l,y,r,y+512])
 const sand=new Image();sand.src=relics;await sand.decode()
 const sy=side==="front"?0:386
 for(const [l,r] of [[0,420],[420,810],[810,1254]])boxes.push([l,sy,r,sy+380])
 const tomb=new Image();tomb.src=vault;await tomb.decode()
 boxes.push(...(side==="front"?[[10,90,370,380],[380,88,798,375],[808,0,1240,371]]:[[10,440,370,735],[380,430,798,740],[808,372,1240,737]]))
 const sun=new Image();sun.src=solara;await sun.decode()
 boxes.push(...(side==="front"?[[0,100,413,360],[419,90,783,366],[790,0,1254,372]]:[[0,420,400,725],[420,425,770,727],[785,374,1254,746]]))
 const newArt=await Promise.all(expansion.map(async src=>{const im=new Image();im.src=src;await im.decode();return im}))
 const cuts=[
   [[248,466,856,1120],[228,497,863,1090],[271,478,857,1104],[210,475,860,1101]],
   [[223,507,891,1082],[193,484,789,1034],[214,483,888,1084],[195,485,785,1036]],
   [[273,550,848,1091],[238,472,845,1155],[262,548,851,1104],[228,472,861,1135]]
 ]
 for(let sheet=0;sheet<3;sheet++){
   const ys=[0,sheet===0?266:280,549,818,1122]
   for(let j=0;j<(sheet===2?9:10);j++){
     const row=Math.floor(j/5)+(side==='front'?0:2),col=j%5
     const xs=[0,...cuts[sheet][row],1402]
     boxes.push([xs[col],ys[row],xs[col+1],ys[row+1]])
   }
 }
 const frost=new Image();frost.src=frostUrl;await frost.decode()
 boxes.push(...(side==="front"?[
   [55,100,265,296],[370,38,701,296],[760,0,1250,294],
   [38,666,284,890],[345,586,661,892],[744,569,1263,876]
 ]:[
   [54,367,263,572],[348,303,670,570],[757,295,1220,568],
   [23,954,289,1210],[363,896,685,1222],[722,878,1220,1225]
 ]))
 const shell=new Image();shell.src=shellUrl;await shell.decode()
 boxes.push(...(side==='front'?[
   [40,190,255,365],[302,80,636,365],[650,0,1075,360],
   [35,894,244,1054],[299,807,610,1050],[628,715,1086,1055]
 ]:[
   [39,540,255,712],[309,439,627,710],[651,361,1080,710],
   [38,1230,245,1420],[264,1140,604,1419],[610,1060,1086,1420]
 ]))
 const ember=new Image();ember.src=emberUrl;await ember.decode()
 boxes.push(...(side==='front'?[
   [31,130,278,337],[295,70,638,337],[642,0,1086,332],
   [50,770,241,1016],[292,700,549,1010],[564,640,1086,1016]
 ]:[
   [45,408,282,656],[308,370,642,658],[662,333,1086,638],
   [36,1122,231,1380],[273,1060,536,1390],[559,1017,1086,1448]
 ]))
 const briar=new Image();briar.src=briarUrl;await briar.decode()
 const cuts26=side==='front'?[
   [12,50,80,106],[89,13,201,106],[210,32,275,106],[281,0,395,106],
   [3,246,80,302],[71,210,205,301],[205,233,279,301],[281,211,399,301]
 ]:[
   [15,146,85,211],[93,109,202,211],[216,129,276,211],[289,106,398,211],
   [3,330,80,398],[80,302,208,398],[209,325,280,398],[285,302,400,398]
 ]
 boxes.push(...cuts26.map(rect=>rect.map(v=>Math.round(v*briar.width/400))))
 // Layer four rows as front/back pairs. Column breaks follow the transparent gutters.

 const gutters=[
   [[88,207,280],[92,205,280],[66,191,276],[70,190,271]],
   [[79,201,287],[80,197,280],[81,197,270],[80,193,277]],
   [[86,189,271],[87,194,276],[76,186,268],[74,182,268]],
   [[79,202,284],[79,193,283],[77,207,279],[77,205,278]],
   [[71,202,278],[71,202,278],[68,202,269],[68,202,270]],
   [[87,205,287],[82,205,287],[86,205,281],[86,205,281]]
 ]
 // Row boundaries and column gutters measured in a 300px-wide preview.
 const layouts=[
   [[0,80,161,230,297,374,450],[74,153,220],[72,153,220],[69,147,219],[70,151,217],[70,148,214],[69,147,214]],
   [[0,84,158,231,305,373,450],[65,151,206],[66,150,207],[58,133,210],[58,133,210],[59,141,202],[60,140,203]],
   [[0,76,148,220,294,371,450],[69,153,215],[69,152,215],[64,151,211],[65,151,211],[63,152,210],[64,152,210]],
   [[0,73,150,224,298,374,450],[65,150,215],[62,150,218],[58,153,216],[58,154,213],[58,142,202],[58,142,202]],
   [[0,78,150,228,302,375,450],[62,128,196],[62,127,194],[55,149,203],[63,150,207],[57,141,200],[60,139,197]],
   [[0,74,148,223,295,370,450],[59,149,212],[61,149,214],[62,147,209],[62,146,208],[58,147,210],[58,144,205]],
   [[0,70,150],[66,149,211],[66,149,209]]
 ]
 const batchFrames=[]
 for(const [sheet,url] of batchUrls.entries()){
   const img=new Image();img.src=url;await img.decode()

   const scan=document.createElement('canvas')
   scan.width=img.width;scan.height=img.height
   const pixels=scan.getContext('2d')
   pixels.drawImage(img,0,0)
   const data=pixels.getImageData(0,0,img.width,img.height).data
   const layout=layouts[sheet-6]
   const rows=layout?layout.length-1:4
   for(let row=side==='front'?0:1;row<rows;row+=2){
     const width=layout?300:400
     const edges=[0,...(layout?layout[row+1]:gutters[sheet][row]),width].map(x=>Math.round(x*img.width/width))
     for(let col=0;col<4;col++){
       const boundary=n=>{
         if(layout)return layout[0][n]/layout[0][rows]
         if(sheet===2&&n===3)return [288,288,300,288][col]/400
         if(sheet===4)return [0,98,196,295,400][n]/400
         if(sheet===5)return [0,100,188,292,400][n]/400
         return n/4
       }
       let l=img.width,t=img.height,r=0,b=0
       for(let y=Math.round(boundary(row)*img.height);y<Math.round(boundary(row+1)*img.height);y++){
         for(let x=edges[col];x<edges[col+1];x++){
           if(data[(y*img.width+x)*4+3]<60)continue
           l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1)
         }
       }
       if(r<=l||b<=t)throw Error('Missing pose '+[sheet,row,col])
       batchFrames.push(img)
       boxes.push([l,t,r,b])
     }
   }
 }
 if(boxes.length!==250)throw Error('Unexpected frame count '+boxes.length)
 const atlas=document.createElement('canvas');atlas.width=288;atlas.height=Math.ceil(boxes.length/3)*96
 const ctx=atlas.getContext('2d');ctx.imageSmoothingQuality='high'
 boxes.forEach(([x,y,r,b],i)=>{
   const w=r-x,h=b-y,k=92/Math.max(w,h),a=Math.round(w*k),d=Math.round(h*k)
   if(i===123&&side==='front'){
     // The baby narwhal's tail sits below the adult's horn. Pack the two strips separately.
     const dx=i%3*96+Math.floor((96-a)/2),dy=Math.floor(i/3)*96+94-d
     const split=Math.round(h*.45),top=Math.round(d*split/h)
     const inset=Math.round(w*.08),gap=Math.round(a*inset/w)
     ctx.drawImage(briar,x,y,w,split,dx,dy,a,top)
     ctx.drawImage(briar,x+inset,y+split,w-inset,h-split,dx+gap,dy+top,a-gap,d-top)
     return
   }
   ctx.drawImage(i>=126?batchFrames[i-126]:i>=118?briar:i>=112?ember:i>=106?shell:i>=100?frost:i>=71?newArt[Math.floor((i-71)/10)]:i>=68?sun:i>=65?tomb:i>=62?sand:i>=59?coral:i>=56?tide:i>=53?fish:i>=50?sea:i>=24?poses[Math.floor((i-24)/9)]:i>=18?fire:i>=15?cave:image,x,y,w,h,i%3*96+Math.floor((96-a)/2),Math.floor(i/3)*96+94-d,a,d)
 })
 return atlas.toDataURL().split(',')[1]
 },
 {boxes,side,batchUrls:['surf','ash','veil','kelp','dusk','gale','final-wood','final-brine','final-ore','final-blaze','final-sand','final-relic','final-zenith'].map(name=>'data:image/png;base64,'+fs.readFileSync('sources/'+name+'.png','base64')),briarUrl:'data:image/png;base64,'+fs.readFileSync('sources/briar.png','base64'),emberUrl:'data:image/png;base64,'+fs.readFileSync('sources/ember.png','base64'),shellUrl:'data:image/png;base64,'+fs.readFileSync('sources/shell.png','base64'),frostUrl:"data:image/png;base64,"+fs.readFileSync("sources/frost.png","base64"),expansion:['bloom','crystal','wyrm'].map(n=>'data:image/png;base64,'+fs.readFileSync('sources/'+n+'.png','base64')),solara:"data:image/png;base64,"+fs.readFileSync("sources/originals/solara.png","base64"),vault:"data:image/png;base64,"+fs.readFileSync("sources/originals/vault.png","base64"),relics:"data:image/png;base64,"+fs.readFileSync("sources/originals/relics.png","base64"),reef:"data:image/png;base64,"+fs.readFileSync("sources/reef.png","base64"),arena:"data:image/png;base64,"+fs.readFileSync("sources/originals/arena.png","base64"),angling:"data:image/png;base64,"+fs.readFileSync("sources/angling.png","base64"),coast:"data:image/png;base64,"+fs.readFileSync("sources/originals/coast.png","base64"),sheets:['grove','tide','forge'].map(n=>'data:image/png;base64,'+fs.readFileSync('sources/'+n+'.png','base64')),ash:"data:image/png;base64,"+fs.readFileSync("sources/cinder.png","base64"),extra:"data:image/png;base64,"+fs.readFileSync("sources/depths.png","base64"),url:'data:image/png;base64,'+fs.readFileSync('sources/'+side+'.png','base64')})
 fs.writeFileSync('sources/originals/'+side+'.png',Buffer.from(data,'base64'))
}
await browser.close()
execFileSync(process.execPath,['optimize.mjs','--monsters'])
