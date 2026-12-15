import type Phaser from 'phaser'
import {tile as t} from './grid'
type MapData={terrain:string[],objects:[string,number,number][]}
const frames:Record<string,number>={crystal:3,cap:4,stone:5,cache:4,arch:6,chest:7,rune:8}
export function cavern(scene:Phaser.Scene,map:MapData,flags:Set<string>){
 const layer=scene.add.container().setVisible(false)
 const atlas=scene.textures.get('cave')
 const boxes=[[43,42,334,320],[460,40,330,320],[870,40,344,320],
 [5,388,400,370],[426,390,388,370],[838,390,410,370],[4,780,412,435],[428,800,402,402],[834,785,417,425]]
 boxes.forEach(([x,y,w,h],i)=>atlas.add(i+100,0,x,y,w,h))
 const blocked=new Set<string>()
 map.terrain.forEach((row,y)=>[...row].forEach((cell,x)=>{
   if(cell==='#')blocked.add(x+','+y)
   const floor=scene.add.image((x+.5)*t,(y+.5)*t,'cave',100+'.~#'.indexOf(cell))
   layer.add(floor.setDisplaySize(t,t).setFlip(!!(x%2),cell!=='#'&&!!(y%2)))
 }))
 const actors=scene.add.container()
 layer.add(actors)
 const targets:{x:number,y:number,label:string,kind:string}[]=[]
 const labels:Record<string,string>={trainer:'Scout Mara',boss:'Ferrivore',arch:'Exit to Whisperwood',cache:'Inspect mushrooms',chest:'Supply chest',rune:'Song stone'}
 const hide:Phaser.GameObjects.Image[]=[]
 for(const [kind,x,y] of map.objects){
   if(labels[kind])targets.push({x,y,kind,label:labels[kind]})
   const size=kind==='boss'||kind==='arch'?3:kind==='cap'||kind==='cache'?1:2
   const art=kind==='boss'?'front':kind==='trainer'?'people':'cave'
   const frame=kind==='boss'?17:kind==='trainer'?15:100+frames[kind]
   const obj=scene.add.image((x+.5)*t,(y+1)*t,art,frame).setOrigin(.5,1)
   if(kind==='trainer')obj.setScale(.34)
   else obj.setDisplaySize(size*t,size*t)
   if(kind==='boss')hide.push(obj)
   actors.add(obj)
   if(kind!=='cap'&&kind!=='boss')blocked.add(x+','+y)
 }
 const actor=scene.add.image(0,0,'traveler',5).setOrigin(.5,1).setScale(.34)
 actors.add(actor)
 let active=false
 function clear(x:number,y:number){
   const row=Math.floor(y/t)
   return [-13,13].every(dx=>{
     const col=Math.floor((x+dx)/t)
     return !!map.terrain[row]?.[col]&&!blocked.has(col+','+row)&&
       (flags.has('boss')||row!==4||Math.abs(col-12)>1)
   })
 }
 function layout(w:number,h:number){
   const s=Math.ceil(Math.max(w/map.terrain[0].length,h/10,w/23))
   layer.setScale(s/t)
   const axis=(n:number,v:number,total:number)=>Math.round(Math.min(0,Math.max(n-total*s,n/2-v*s/t)))
   layer.setPosition(axis(w,actor.x,map.terrain[0].length),axis(h,actor.y,map.terrain.length))
   actors.sort('y')
   hide.forEach(o=>o.visible=!flags.has('boss'))
 }
 return {layer,actor,clear,layout,get active(){return active},
   get targets(){return targets.filter(a=>a.kind!=='boss'||!flags.has('boss'))},
   enter(){active=true;actor.setPosition(12.5*t,16.5*t)},leave(){active=false},
   gravel(x:number,y:number){return map.terrain[y]?.[x]==='~'}}
}
