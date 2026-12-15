import {villagers} from './villagers'
import {quarter} from "./autotile"
import type Phaser from 'phaser'
import {grid,props,tile,type Village} from './grid'

export function buildWorld(scene:Phaser.Scene,map:Village){
  const bounds=grid({...map,npcs:[]})
  const world=scene.add.container()
  const actors=scene.add.container()
  const shore:Phaser.GameObjects.Image[]=[]
  const atlas=scene.textures.get('ground')
  const curves=scene.textures.get('curves')
  curves.add('pond',0,0,627,627,627)
  // Source offsets follow the generated sheet's four rounded patches.
  const origins=[[795,170],[170,170],[0,0],[170,797]]
  for(const m of [0,1,3]){
    const [x,y]=origins[m]
    curves.add('preview'+m,0,x,y,288,288)
    for(let j=0;j<3;j++)for(let i=0;i<3;i++)
      curves.add(100+m*9+j*3+i,0,x+i*96,y+j*96,96,96)
  }
  atlas.add(66,0,25,652,576,576)
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)
    atlas.add(100+j*4+i,0,25+i*144,652+j*144,144,144)
  const corners:Record<string,number[]>={
    trail:[62,62],junction:[687,62],pondBend:[62,689],inlet:[679,679],
    vertical:[62,882],horizontal:[254,689]
  }
  for(const [name,[x,y]] of Object.entries(corners))curves.add(name,0,x,y,108,108)
  const pattern=(i:number,n:number)=>i%(2*n)<n?i%n: n-1-i%n
  function at(x:number,y:number){
    const row=map.terrain[Math.max(0,Math.min(y,map.terrain.length-1))]
    return row[Math.max(0,Math.min(x,row.length-1))].replace('~','w')
  }
  const chunks=new Map<number,Phaser.GameObjects.Container>()
  map.terrain.forEach((row,y)=>[...row].forEach((_,x)=>{
    const id=Math.floor(y/6)*1000+Math.floor(x/6)
    if(!chunks.has(id)){
      const chunk=scene.add.container()
      chunks.set(id,chunk)
      world.add(chunk)
    }
    const ground=chunks.get(id)!
    const code=at(x,y)
    if(code==='#'){
      ground.add(scene.add.image((x+.5)*tile,(y+.5)*tile,'ground',100+pattern(y,4)*4+pattern(x,4))
        .setDisplaySize(tile,tile).setFlip(!!(x&4),!!(y&4)))
      return
    }
    const material='.=#w'.indexOf(code)
    // Assemble quarters once, retaining a single collision cell.
    for(const dx of [-1,1])for(const dy of [-1,1]){
      const type=quarter(code,at(x+dx,y),at(x,y+dy),at(x+dx,y+dy))
      const u=2*x+(dx+1)/2,v=2*y+(dy+1)/2
      const fill=type==='fill'
      const frame=fill?100+material*9+pattern(v,3)*3+pattern(u,3):
        type==='bend'?(code==='w'?'pondBend':'trail'):type
      const part=scene.add.image((u+.5)*tile/2,(v+.5)*tile/2,'curves',frame)
        .setDisplaySize(tile/2,tile/2)
        .setFlip(fill?u%6>=3:dx>0,fill?v%6>=3:dy>0)
      ground.add(part)
      if(!fill&&(code==='w'||type==='inlet'))shore.push(part)
    }
  }))
  const arena=scene.textures.get('arena')
  arena.add(53,0,0,759,478,462)
  arena.add(54,0,878,780,340,440)
  const coast=scene.textures.get("coast")
  coast.add(50,0,0,730,380,524)
  coast.add(51,0,385,755,410,475)
  coast.add(52,0,808,755,434,475)
  const forest=scene.textures.get("forest")
  const crops=[[0,0,426,410],[432,0,412,410],[860,0,394,410],[0,413,486,450],[487,414,325,445],[823,416,431,445],[0,887,398,345],[400,887,415,345],[820,887,434,345]]
  crops.forEach(([x,y,w,h],i)=>forest.add(40+i,0,x,y,w,h))
  const details=scene.textures.get('details')
  for(let i=0;i<16;i++){
    const row=Math.floor(i/4)
    details.add(i+16,0,(i%4)*313,[0,326,640,940][row],313,[322,308,292,312][row])
  }
  details.add('deck',0,13,703,294,184)
  details.add('rail',0,13,835,294,52)
  details.add('railFence',0,20,80,274,220)
  const grass:{sprite:Phaser.GameObjects.Image,rest:number}[]=[]
  const reduced=matchMedia("(prefers-reduced-motion: reduce)")
  const ripples:Phaser.GameObjects.Image[]=[]
  const floor=scene.add.container()
  world.add([floor,actors])
  for(const [kind,x,y] of map.objects){
    const [frame,size]=props[kind]
    const cx=(x+.5)*tile
    if(kind==='bridge'){
      floor.add(scene.add.image(cx,(y+1)*tile,'details','deck').setDisplaySize(5*tile,3*tile))
      actors.add(scene.add.image(cx,(y+2.5)*tile,'details','rail')
        .setOrigin(.5,1).setDisplaySize(5*tile,3*tile*52/184))
      continue
    }
    const sprite=scene.add.image(cx,(y+1)*tile,frame===53?'arena':frame>=50?'coast':frame>=40?'forest':frame>=16?'details':'terrain',
      kind==='fence'?'railFence':frame).setOrigin(.5,1)
      .setDisplaySize(size*tile,kind==='fence'?tile*.8:size*tile)
    if(kind==='ripple'){
      sprite.setTexture('traveler',12).setDisplaySize(tile*1.4,tile*1.1)
      ripples.push(sprite)
    }
    if(kind==='wild'||kind==='grass'){
      if(kind==='wild')sprite.setDisplaySize(tile*1.16,tile*1.05)
      grass.push({sprite,rest:sprite.scaleY})
    }
    if(['caps','ripple','flowers','daisy','sunflower','bluebell','lotus'].includes(kind))floor.add(sprite)
    else actors.add(sprite)
  }
  const residents=villagers(scene,actors,map)
  function clear(x:number,y:number){
    return bounds.clear(x,y)&&!residents.occupied(Math.floor(x/tile),Math.floor(y/tile))
  }
  const hero=scene.add.image(0,0,'traveler',1).setOrigin(.5,1).setScale(.34)
  actors.add(hero)
  const reset=()=>hero.setPosition((map.spawn[0]+.5)*tile,(map.spawn[1]+.5)*tile)
  reset()
  function animate(clock:number,dt:number){
    if(dt>0&&!reduced.matches)residents.update(dt,hero,bounds.free)
    const span=tile*6*world.scaleX
    for(const [id,chunk] of chunks){
      const x=world.x+(id%1000)*span,y=world.y+Math.floor(id/1000)*span
      chunk.visible=x>-span-48&&y>-span-48&&x<scene.scale.width+48&&y<scene.scale.height+48
    }
    if(reduced.matches)clock=0
    for(const {sprite:s,rest} of grass){
      // Bend nearby blades away from the walker's feet, leaving the path clear.
      const dx=(s.x-hero.x)/tile,dy=(s.y-hero.y)/tile-.5
      const contact=reduced.matches?0:Math.max(0,1-dx*dx-dy*dy)
      const wind=Math.sin(clock/440+s.x/105+s.y/165)
      s.setRotation(.055*wind+dx*contact*.64)
      s.scaleY=rest*(1-contact*.34)
    }
    ripples.forEach((s,i)=>{
      const phase=(clock+i*619)%2300
      s.setFrame(12+Math.min(3,Math.floor(phase/330))).setAlpha(Math.max(0,1-phase/1400))
    })
    actors.sort('y')
    shore.forEach(s=>s.setAlpha(.98+.02*Math.cos(clock/420)))
  }
  return {...bounds,clear,world,hero,reset,animate}
}
