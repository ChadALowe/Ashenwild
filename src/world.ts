import {elevation} from './elevation'
import {villagers} from './villagers'
import {mapLayers} from './layers'
import {surface} from "./autotile"
import type Phaser from 'phaser'
import {grid,props,tile,type Village} from './grid'

export function buildWorld(scene:Phaser.Scene,map:Village){
  const terrain=elevation(map.objects)
  const bounds=grid({...map,npcs:[]})
  const layers=mapLayers(scene)
  const {root:world,actors}=layers
  const atlas=scene.textures.get('ground')
  const curves=scene.textures.get('banks')
  curves.add('pond',0,0,627,627,627)
  // Source offsets follow the generated sheet's four rounded patches.
  const origins=[[780,158],[122,122],[122,746]]
  origins.forEach(([x,y],m)=>{
    curves.add('preview'+[0,1,3][m],0,x,y,384,384)
    for(let j=0;j<3;j++)for(let i=0;i<3;i++)
      curves.add(100+m*9+j*3+i,0,x+i*128,y+j*128,128,128)
  })
  atlas.add(66,0,25,652,576,576)
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)
    atlas.add(100+j*4+i,0,25+i*144,652+j*144,144,144)
  const corners:Record<string,number[]>={
    trail:[37,37],junction:[667,38],pondBend:[37,663],inlet:[660,660],
    vertical:[37,866],horizontal:[242,663],trailSide:[37,222],trailTop:[148,37]
  }
  for(const [name,[x,y]] of Object.entries(corners))curves.add(name,0,x,y,112,112)
  const span=6
  const columns=Math.ceil(map.terrain[0].length/span)
  const chunks=new Map<number,{base:Phaser.GameObjects.Container,edges:Phaser.GameObjects.Container}>()
  map.terrain.forEach((row,y)=>[...row].forEach((_,x)=>{
    const id=Math.floor(y/span)*columns+Math.floor(x/span)
    let chunk=chunks.get(id)
    if(!chunk){
      chunk={base:scene.add.container(),edges:scene.add.container()}
      layers.ground.add(chunk.base)
      layers.edges.add(chunk.edges)
      chunks.set(id,chunk)
    }
    const cell=surface(map.terrain,x,y)
    const cx=(x+.5)*tile,cy=(y+.5)*tile
    chunk.base.add(scene.add.image(cx,cy,cell.atlas,cell.frame)
      .setDisplaySize(tile,tile).setFlip(cell.flipX,cell.flipY))
    for(const {dx,dy,corner} of cell.edges){
      chunk.edges.add(scene.add.image(cx+dx*tile/4,cy+dy*tile/4,'banks',corner)
        .setDisplaySize(tile/2,tile/2).setFlip(dx>0,dy>0))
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
  const fences=new Set(map.objects.filter(([kind])=>kind==='fence').map(([,x,y])=>x+','+y))
  const grass:{sprite:Phaser.GameObjects.Image,rest:number}[]=[]
  const reduced=matchMedia("(prefers-reduced-motion: reduce)")
  const ripples:Phaser.GameObjects.Image[]=[]
  const trees:Phaser.GameObjects.Image[]=[]
  const spans:{deck:Phaser.GameObjects.Image,rail:Phaser.GameObjects.Image}[]=[]
  const rails:Phaser.GameObjects.Image[]=[]
  for(const [kind,x,y] of map.objects){
    const {frame,atlas,width,height,plane}=props[kind]
    const cx=(x+.5)*tile
    if(kind==='skybridge'){
      // The deck frame includes transparent margins. Seat the end posts on
      // the banks and put the walker's foot position between the two rails.
      const deckWidth=(width+.65)*tile
      const deck=scene.add.image(cx,(y+.35)*tile,atlas,frame).setDisplaySize(deckWidth,height*tile)
      const rail=scene.add.image(cx,(y+1.35)*tile,'details','rail').setOrigin(.5,1).setDisplaySize(deckWidth,height*tile*52/184)
      layers.foreground.add([deck,rail])
      spans.push({deck,rail})
      continue
    }
    if(kind==='bridge'){
      layers.decks.add(scene.add.image(cx,(y+1)*tile,atlas,frame).setDisplaySize(width*tile,height*tile))
      const rail=scene.add.image(cx,(y+2.5)*tile,'details','rail')
        .setOrigin(.5,1).setDisplaySize(width*tile,height*tile*52/184)
      rails.push(rail)
      layers.foreground.add(rail)
      continue
    }
    const join=kind==='fence'&&fences.has((x+1)+','+y)
    const sprite=scene.add.image(cx,(y+1)*tile,atlas,join?'fenceRun':frame)
      .setOrigin(kind==='mill'?.42:.5,1).setDisplaySize(width*tile,height*tile)
    if(['oak','pine','fir','gold','elder'].includes(kind))trees.push(sprite)
    if(kind==='ripple')ripples.push(sprite)
    if(kind==='wild'||kind==='grass')grass.push({sprite,rest:sprite.scaleY})
    layers[plane].add(sprite)
  }
  const residents=villagers(scene,actors,map)
  function clear(x:number,y:number){
    return bounds.clear(x,y)&&!residents.occupied(Math.floor(x/tile),Math.floor(y/tile))
  }
  const hero=scene.add.image(0,0,'traveler',1).setOrigin(.5,1).setScale(.34)
  actors.add(hero)
  const reset=()=>hero.setPosition((map.spawn[0]+.5)*tile,(map.spawn[1]+.5)*tile)
  reset()
  function animate(clock:number,dt:number,raised:boolean,lift:number){
    hero.setOrigin(.5,1+(reduced.matches?0:lift*tile*.8/hero.displayHeight))
    for(const {deck,rail} of spans){
      const parent=raised?layers.decks:layers.foreground
      if(deck.parentContainer!==parent)parent.add(deck)
      const below=!raised&&Math.abs(hero.x-deck.x)<3*tile&&Math.abs(hero.y-deck.y-.5*tile)<1.8*tile
      deck.setAlpha(below?.35:1)
      rail.setVisible(raised)
    }
    if(dt>0&&!reduced.matches)residents.update(dt,hero,bounds.free)
    const size=tile*span*world.scaleX
    for(const [id,chunk] of chunks){
      const x=world.x+(id%columns)*size,y=world.y+Math.floor(id/columns)*size
      chunk.base.visible=chunk.edges.visible=x>-size-48&&y>-size-48&&x<scene.scale.width+48&&y<scene.scale.height+48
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
    layers.sort(hero)
    for(const tree of trees){
      const behind=tree.y-hero.y
      const covered=behind>0&&behind<tree.displayHeight-.15*tile&&Math.abs(tree.x-hero.x)<tree.displayWidth*.43
      if(covered||tree.alpha<1){
        const target=covered?.43:1
        const step=reduced.matches||!dt?1:dt/165
        tree.alpha+=Math.max(-step,Math.min(step,target-tree.alpha))
      }
    }
    // The deck includes its rail. Repeat it above walkers only on the bridge.
    for(const rail of rails)rail.visible=hero.y<rail.y&&hero.y>=rail.y-3*tile&&Math.abs(hero.x-rail.x)<3*tile
  }
  return {...bounds,terrain,clear,world,hero,reset,animate}
}
