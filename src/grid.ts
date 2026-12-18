export const tile=64
// Atlas, frame, width × height in cells, solid footprint and render layer.
type Plane='actors'|'decor'|'decks'|'effects'|'foreground'
function prop(atlas:string,frame:string|number,width:number,height:number,solidWidth:number,solidHeight:number,plane:Plane='actors'){
  return {atlas,frame,width,height,solidWidth,solidHeight,plane}
}
export const props:Record<string,ReturnType<typeof prop>>={
  arena:prop('arena',53,5,5,5,4),
  beacon:prop('coast',50,5,5,3,4),
  lodge:prop('coast',51,5,5,5,4),
  fish:prop('coast',52,5,5,5,4),
  cave:prop('forest',40,7,7,7,6),
  cliff:prop('forest',41,5,5,5,4),
  rune:prop('forest',42,2,2,1,1),
  elder:prop('forest',43,5,5,3,2),
  fir:prop('forest',44,4,4,1,1),
  gold:prop('forest',45,4,4,1,1),
  caps:prop('forest',46,1,1,0,0,'decor'),
  wild:prop('forest',47,1,1,0,0),
  log:prop('forest',48,3,3,3,1),
  fence:prop('village','fence',1,1,1,1),
  sign:prop('village','sign',1,1,1,1),
  lamp:prop('village','lamp',1,2,1,1),
  rock:prop('village','rock',1,1,1,1),
  grass:prop('village','grass',1,1,0,0),
  daisy:prop('village','daisy',1,1,0,0,'decor'),
  sunflower:prop('village','sunflower',1,1,0,0,'decor'),
  bluebell:prop('village','bluebell',1,1,0,0,'decor'),
  terrace:prop('terraces','__BASE',5,3,0,0,'decor'),
  skybridge:prop('details','deck',5,2,0,0,'decks'),
  supplies:prop('village','barrel',1,1,1,1),
  bridge:prop('details','deck',5,3,0,0,'decks'),
  lotus:prop('details',25,1,1,0,0,'decor'),
  reeds:prop('details',26,1,1,0,0),
  barrel:prop('village','barrel',1,1,1,1),
  ripple:prop('traveler',12,1,1,0,0,'effects'),
  home:prop('village','home',5,5,5,4),
  clinic:prop('village','clinic',5,5,5,4),
  mill:prop('village','mill',5,5,5,4),
  shop:prop('village','shop',5,5,5,4),
  bakery:prop('village','bakery',5,5,5,4),
  oak:prop('village','oak',3,3,1,1),
  pine:prop('village','pine',3,3,1,1),
  berries:prop('village','berries',1,1,1,1),
  flowers:prop('village','flowers',1,1,0,0,'decor'),
}
export type Village={
  terrain:string[],spawn:[number,number],objects:[string,number,number][],
  npcs:[number,number,number][],blocked:[number,number][]
}
export function grid(map:Village){
  const cols=map.terrain[0].length,rows=map.terrain.length
  const solid=new Set<string>()
  map.terrain.forEach((row,y)=>{
    if(row.length!==cols||/[^.=#w~]/.test(row))throw Error('Invalid terrain row '+y)
    for(let x=0;x<cols;x++)if('w~'.includes(row[x]))solid.add(x+','+y)
  })
  // Deck overrides water only. Other solid objects still take precedence.
  for(const [kind,x,y] of map.objects)if(kind==="bridge"){
    const radius=Math.floor(props.bridge.width/2)
    for(let i=x-radius;i<=x+radius;i++)for(let j=y;j<=y+1;j++)solid.delete(i+","+j)
  }
  for(const [kind,x,y] of map.objects){
    if(kind==='terrace')for(const dx of [-2,-1,1,2])solid.add((x+dx)+','+y)
    if(!Object.hasOwn(props,kind))throw Error('Unknown prop '+kind+' at '+x+','+y)
    const {solidWidth:w,solidHeight:h}=props[kind]
    for(let i=0;i<w;i++)for(let j=0;j<h;j++)solid.add([x+i-Math.floor(w/2),y-j].join(','))
  }
  for(const [,x,y] of map.npcs)solid.add(x+','+y)
  for(const cell of map.blocked)solid.add(cell.join(','))
  function free(x:number,y:number){
    return x>=0&&x<cols&&y>=0&&y<rows&&!solid.has(x+','+y)
  }
  if(!free(...map.spawn))throw Error('Blocked spawn')
  return {width:cols*tile,height:rows*tile,free,
    clear:(x:number,y:number)=>[-12,12].every(dx=>free(Math.floor((x+dx)/tile),Math.floor(y/tile)))}
}

type North=Omit<Village,'spawn'> & {name:string,zones:[number,number,number,number][]}
export function connect(v:Village,n:North){
  const offset=n.terrain.length
  const objects:Village['objects']=v.objects.map(([k,x,y])=>[k,x,y+offset])
  const npcs:Village['npcs']=v.npcs.map(([id,x,y])=>[id,x,y+offset])
  const blocked:Village['blocked']=v.blocked.map(([x,y])=>[x,y+offset])
  const cells=new Set<string>()
  for(const [left,top,w,h] of n.zones){
    for(let x=left;x<left+w;x++)for(let y=top;y<top+h;y++){
      const key=x+','+y
      if(!cells.has(key))objects.push(['wild',x,y])
      cells.add(key)
    }
  }
  const map:Village={terrain:[...n.terrain,...v.terrain],objects:[...n.objects,...objects],
    npcs:[...n.npcs,...npcs],blocked:[...n.blocked,...blocked],spawn:[v.spawn[0],v.spawn[1]+offset]}
  return {map,offset,inGrass:(x:number,y:number)=>cells.has(x+','+y)}
}

export function appendCoast(map:Village,coast:Pick<North,'terrain'|'objects'|'zones'>){
  const start=map.terrain.length
  map.terrain.push(...coast.terrain)
  for(const [kind,x,y] of coast.objects)map.objects.push([kind,x,start+y])
  const grass=new Set<string>()
  for(const [left,top,w,h] of coast.zones){
    for(let x=left;x<left+w;x++)for(let y=start+top;y<start+top+h;y++){
      map.objects.push(['wild',x,y])
      grass.add(x+','+y)
    }
  }
  return {start,wild:(x:number,y:number)=>grass.has(x+','+y)}
}
