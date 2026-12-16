import type Phaser from 'phaser'
import {tile} from './grid'

// Bottom anchors determine occlusion for trunks, walls, furniture and walkers.
export function mapLayers(scene:Phaser.Scene){
 const root=scene.add.container()
 function plane(name:string){
   const layer=scene.add.container().setName(name)
   root.add(layer)
   return layer
 }
 const ground=plane('ground'),edges=plane('edges'),decor=plane('decor'),effects=plane('effects')
 const decks=plane('decks'),actors=plane('actors'),foreground=plane('foreground')
 let sortedY=NaN
 function sort(hero:Phaser.GameObjects.Image){
   // Residents only patrol horizontally. Only vertical travel changes the order.
   if(hero.y!==sortedY){
     actors.sort('y')
     sortedY=hero.y
   }
 }
 function reset(){
   for(const layer of [ground,edges,decor,decks,actors,foreground,effects])layer.removeAll(true)
   sortedY=NaN
 }
 return {root,ground,edges,decor,decks,actors,foreground,effects,sort,reset}
}

// Keep both full and half-cell boundaries on physical pixels.
export function fitGrid(w:number,h:number,width:number,height:number){
 return 2*Math.ceil(Math.max(w/width,h/height,h/10,w/23)/2)/tile
}
export function follow(root:Phaser.GameObjects.Container,hero:Phaser.GameObjects.Image,
 w:number,h:number,cols:number,rows:number){
 const scale=fitGrid(w,h,cols,rows)
 const axis=(n:number,v:number,count:number)=>Math.round(Math.min(0,Math.max(n-count*tile*scale,n/2-v*scale)))
 root.setScale(scale).setPosition(axis(w,hero.x,cols),axis(h,hero.y,rows))
}
