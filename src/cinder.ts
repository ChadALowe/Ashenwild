import type Phaser from 'phaser'
import {tile as t} from './grid'
type MapData={vault?:boolean,spawn?:[number,number],terrain:string[],objects:[string,number,number][]}
const sprites:Record<string,[number,number,string]>={
 sun1:[0,2,'Sun of the horizon'],moon1:[1,2,'Moon of the horizon'],
 sun2:[0,2,'Sun of the eclipse'],moon2:[1,2,'Moon of the eclipse'],
 horizon:[2,3,'Horizon seal'],eclipse:[2,3,'Eclipse seal'],
 stairs:[2,3,'Return to Sunfall'],sphinx:[67,4,'Aurephinx · Lv 18'],
 rest:[0,5,'Solara Inn'],colosseum:[1,7,'Enter Sun Arena'],bazaar:[2,5,'Solara Bazaar'],
 temple:[0,5,'Sunfall Temple'],dawn:[2,2,'Dawn pillar'],dusk:[2,2,'Dusk pillar'],
 gate:[2,2,'Return to Bramblevale'],cactus:[1,2,''],
 inn:[3,5,'Ember Inn'],forge:[4,5,'Copper Forge'],clinic:[5,5,'Supply post'],
 pass:[6,3,'Return to Bramblevale'],ore:[7,2,''],miner:[8,2,'Foreman Vale'],
 sentinel:[23,4,'Geodread']
}
export function cindercrest(scene:Phaser.Scene,map:MapData,flags:Set<string>,desert=false){
 const layer=scene.add.container().setVisible(false)
 const vault=map.vault
 const bossKey=vault?'sphinx':'sentinel'
 const doors=new Map<string,Phaser.GameObjects.Image>()
 if(vault){
   const atlas=scene.textures.get('vault')
   atlas.add(100,0,32,760,335,452)
   atlas.add(101,0,430,770,315,440)
   atlas.add(102,0,780,744,474,480)
 }else if(desert){
   const town=scene.textures.get('solara')
   town.add(100,0,0,783,377,449)
   town.add(101,0,380,740,495,501)
   town.add(102,0,880,790,374,443)
   const relics=scene.textures.get('relics')
   relics.add(100,0,0,790,470,440)
   relics.add(101,0,480,785,308,440)
   relics.add(102,0,820,775,430,465)
   const dunes=scene.textures.get('dunes')
   for(let n=0;n<4;n++)for(let j=0;j<3;j++)for(let i=0;i<3;i++){
     dunes.add(200+n*9+j*3+i,0,12+n%2*627+i*200,12+Math.floor(n/2)*627+j*200,200,200)
   }
 }else{
   const atlas=scene.textures.get('ash')
   const crops=[[45,46,336,310],[457,45,340,315],[868,42,343,310],
   [10,404,403,414],[421,383,407,432],[845,436,398,375],
   [7,827,405,404],[423,828,402,398],[862,825,365,404]]
   crops.forEach(([x,y,w,h],i)=>atlas.add(100+i,0,x,y,w,h))
   for(const n of [0,1,2]){
     const [x,y]=crops[n]
     for(let j=0;j<3;j++)for(let i=0;i<3;i++)
       atlas.add(200+9*n+j*3+i,0,x+100*i,y+100*j,100,100)
   }
 }
 const blocked=new Set<string>()
 map.terrain.forEach((row,y)=>[...row].forEach((cell,x)=>{
   if(cell==='#')blocked.add(x+','+y)
   const road=!desert&&cell==='='
   const width=road?4:3
   const mirror=(i:number)=>i%(2*width)>=width
   const phase=(i:number)=>mirror(i)?width-1-i%width:i%width
   const base=road?100:200+9*(desert?'.~=#':'.~#').indexOf(cell)
   const floor=scene.add.image((x+.5)*t,(y+.5)*t,desert?'dunes':road?'ground':'ash',base+width*phase(y)+phase(x))
   if(vault)floor.setTint(cell==='#'?0x352d49:cell==='~'?0x63efff:0xaf9ace)
   if(road)floor.setTint(0xc3947a)
   layer.add(floor.setDisplaySize(t,t).setFlip(mirror(x),mirror(y)))
 }))
 const actors=scene.add.container()
 layer.add(actors)
 const points:{x:number,y:number,label:string,kind:string}[]=[]
 let boss:Phaser.GameObjects.Image|undefined
 for(const [kind,x,y] of map.objects){
   if(kind==='lamp'||kind==='barrel'){
     const size=kind==='lamp'?2:1
     actors.add(scene.add.image((x+.5)*t,(y+1)*t,'details',kind==='lamp'?18:27).setOrigin(.5,1).setDisplaySize(size*t,size*t))
     blocked.add(x+','+y)
     continue
   }
   const [frame,size,label]=sprites[kind]
   const town=['rest','colosseum','bazaar'].includes(kind)
   if(label)points.push({x,y:town?y+1:kind==="pass"||kind==="gate"||kind==="stairs"?y-1:y,kind,label})
   const monster=kind===bossKey
   const art=scene.add.image((x+.5)*t,(y+1)*t,town?'solara':monster?'front':vault?'vault':desert?'relics':'ash',monster?frame:frame+100)
   actors.add(art.setOrigin(.5,1).setDisplaySize(size*t,size*t))
   if(kind==='horizon'||kind==='eclipse'){doors.set(kind,art);continue}
   if(monster){boss=art;continue}
   const radius=Math.floor((size-1)/2)
   for(let i=x-radius;i<=x+radius;i++)for(let j=0;j<Math.max(1,size-1);j++)blocked.add(i+','+(y-j))
 }
 const actor=scene.add.image(0,0,'traveler',5).setOrigin(.5,1).setScale(.34)
 actors.add(actor)
 let active=false
 function clear(x:number,y:number){
   const row=Math.floor(y/t)
   if(vault&&points.some(a=>a.y===row&&(doors.has(a.kind)||a.kind===bossKey)&&!flags.has(a.kind)))return false
   return [-13,13].every(dx=>{
     const col=Math.floor((x+dx)/t)
     return !!map.terrain[row]?.[col]&&!blocked.has(col+','+row)&&
       (desert||flags.has('sentinel')||row!==4||Math.abs(col-13)>1)
   })
 }
 function layout(w:number,h:number){
   const s=Math.ceil(Math.max(w/map.terrain[0].length,h/10,w/23))
   layer.setScale(s/t)
   const axis=(n:number,v:number,total:number)=>Math.round(Math.min(0,Math.max(n-total*s,n/2-v*s/t)))
   layer.setPosition(axis(w,actor.x,map.terrain[0].length),axis(h,actor.y,map.terrain.length))
   actors.sort('y')
   boss?.setVisible(!flags.has(bossKey))
   doors.forEach((art,key)=>art.setVisible(!flags.has(key)))
 }
 return {layer,actor,clear,layout,get active(){return active},
   get targets(){return points.filter(a=>(a.kind!==bossKey&&!doors.has(a.kind))||!flags.has(a.kind))},
   resume(){active=true},
   enter(at?:[number,number]){active=true;const [x,y]=at??map.spawn??[13,20];actor.setPosition((x+.5)*t,(y+.5)*t)},leave(){active=false;layer.setVisible(false)},
   gravel(x:number,y:number){return map.terrain[y]?.[x]==='~'}}
}
