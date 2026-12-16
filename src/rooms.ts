import {mapLayers} from './layers'
import {nextContender} from './arena'
import type Phaser from 'phaser'
import {tile as t,type Village} from './grid'
type Room={solar?:boolean,arena?:boolean,name:string,npc:number,speaker:string,lines:string[],floor:number,items:number[][]}
type Target={kind?:string,x:number,y:number,label:string,room?:Room,exit?:boolean,lines?:string[]}
const locals=[
 ['Alden','Mill pond looks clear, but even the ducks have left.','Try the western bridge. You can see the old wheel from there.'],
 ['Iris','Nessa is inside the apothecary. Look for the green roof.'],
 ['Tor','The market is open. The road beyond it is another story.'],
 ['Rue','See those rings in the pond? No fish down there.','Watch how they move against the current.']
]
export function interactions(map:Village,rooms:Record<string,Room>){
 const targets:Target[]=map.npcs.map(([id,x,y])=>{
   const [label,...lines]=locals[id-12]
   return {x,y,label,lines}
 })
 for(const [kind,x,y] of map.objects){
   const room=rooms[kind==='shop'&&y===18?'bakery':kind]
   if(room)targets.push({room,x,y:y+1,label:'Enter '+room.name})
   if(kind==='sign')targets.push({x,y,label:'Signpost',lines:[x<20?'West Mill across the bridge. Bakery to the south.':'North to Whisperwood. East to Orchard Market.']})
 }
 return targets
}
export function interior(scene:Phaser.Scene,flags:Set<string>){
 const atlas=scene.textures.get('inside')
 const crops=[[44,42,248,248],[349,41,250,250],[650,38,260,254],[957,38,259,254]]
 for(let i=0;i<16;i++){
   const row=Math.floor(i/4)
   const [x,y,w,h]=crops[i]??[313*(i%4),[0,316,636,923][row],313,[0,314,282,310][row]]
   atlas.add(100+i,0,x,y,w,h)
 }
 const layers=mapLayers(scene)
 const {root:layer,actors}=layers
 layer.setVisible(false)
 const actor=scene.add.image(0,0,'traveler',5).setOrigin(.5,1).setScale(.34)
 let active=false,solar=false,name=''
 let targets:Target[]=[]
 const blocked=new Set<number>()
 let refresh=()=>{}
 function enter(room:Room){
   name=room.name
   active=true;solar=!!room.solar
   actors.remove(actor)
   layers.reset()
   blocked.clear()
   function image(id:number,x:number,y:number,w:number,h:number,plane=layers.ground){
     plane.add(scene.add.image(x*t,(y+h)*t,'inside',100+id).setOrigin(0,1).setDisplaySize(w*t,h*t))
   }
   for(let x=0;x<13;x++)for(let y=2;y<10;y++)image(room.floor,x,y,1,1)
   for(let x=0;x<13;x+=2)image(x===2||x===10?3:2,x,0,x===12?1:2,2)
   image(12,5,6,3,3)
   image(15,5.5,9,2,2)
   for(const [id,x,y] of room.items){
     image(id,x-.5,y-1,2,2,actors)
     blocked.add(y*13+x)
     blocked.add((y-1)*13+x)
   }
   if(room.arena){
     for(const x of [3,10])layers.decor.add(scene.add.image(x*t,2*t,solar?'vault':'arena',solar?100:54).setDisplaySize(2*t,2.6*t))
   }
   const host=scene.add.image(6.5*t,5.45*t,'people',room.npc).setScale(.31).setOrigin(.5,1)
   actors.add(host)
   if(room.speaker==='Fern'&&flags.has('undertow')){
     actors.add(scene.add.image(7.65*t,5.45*t,'villagers',8).setOrigin(.5,1).setDisplaySize(t*1.5,t*1.5))
     blocked.add(5*13+7)
   }
   blocked.add(5*13+6)
   blocked.add(6*13+6)
   actor.setPosition(6.5*t,8.5*t)
   actors.add(actor)
   layers.sort(actor)
   refresh=()=>{}
   targets=[{x:6,y:9,label:'Leave '+room.name,exit:true},{x:6,y:5,label:room.speaker,lines:room.lines}]
   if(room.arena)refresh=()=>{
     const c=nextContender(flags,solar)
     host.setFrame(c?.sprite??room.npc)
     targets[1].kind=solar?'solar':'tide'
     targets[1].label=c?c.trainer+' · Lv '+c.level:solar?'Sun Badge · Champion':'Wave Badge · Champion'
   }
 }
 function clear(x:number,y:number){
   return x>16&&x<13*t-16&&y>2.35*t&&y<9.6*t&&[-14,14].every(dx=>
     !blocked.has(Math.floor(y/t)*13+Math.floor((x+dx)/t)))
 }
 function layout(w:number,h:number){
   const s=Math.floor(Math.min(w/13,h/11))/t
   layer.setScale(s).setPosition(Math.round((w-13*t*s)/2),Math.round((h-11*t*s)/2))
 }
 return {layer,actor,sort:()=>layers.sort(actor),enter,clear,layout,get name(){return name},get solar(){return solar},get active(){return active},get targets(){refresh();return targets},leave(){active=false}}
}
export function nearby(list:Target[],p:{x:number,y:number}){
 const dist=(a:Target)=>Math.hypot(p.x/t-a.x-.5,p.y/t-a.y-.65)
 return list.filter(a=>dist(a)<(a.room?1.2:1.86)).sort((a,b)=>dist(a)-dist(b))[0]
}
