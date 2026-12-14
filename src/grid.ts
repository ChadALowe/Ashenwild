export const tile=64
// Atlas index, display width in cells, solid footprint width and height.
export const props:Record<string,number[]>={
  arena:[53,5,5,4],beacon:[50,5,3,4],lodge:[51,5,5,4],fish:[52,5,5,4],
  cave:[40,7,7,6],cliff:[41,5,5,4],rune:[42,2,1,1],elder:[43,5,3,2],
  fir:[44,4,1,1],gold:[45,4,1,1],caps:[46,1,0,0],wild:[47,1,0,0],log:[48,3,3,1],
  fence:[16,1,1,1],sign:[17,1,1,1],lamp:[18,2,1,1],rock:[19,1,1,1],
  grass:[20,1,0,0],daisy:[21,1,0,0],sunflower:[22,1,0,0],bluebell:[23,1,0,0],
  bridge:[24,5,0,0],lotus:[25,1,0,0],reeds:[26,1,0,0],barrel:[27,1,1,1],ripple:[28,1,0,0],
  home:[0,5,5,4],clinic:[1,5,5,4],mill:[2,5,5,4],shop:[3,5,5,4],
  oak:[4,3,1,1],pine:[5,3,1,1],berries:[6,1,1,1],flowers:[7,1,0,0]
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
    for(let i=x-2;i<=x+2;i++)for(let j=y;j<=y+1;j++)solid.delete(i+","+j)
  }
  for(const [kind,x,y] of map.objects){
    const [,,w,h]=props[kind]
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
