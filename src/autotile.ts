// Each corner looks along two axes and into the diagonal between them.
export function quarter(center:string,h:string,v:string,d:string){
  if(center==='.'){
    if(h===v&&v===d){
      if(h==='w')return 'inlet'
      if(h==='=')return 'junction'
    }
    return 'fill'
  }
  const edge=(other:string)=>center==='w'?other!=='w':other==='.'
  if(edge(h)&&edge(v))return 'bend'
  if(edge(h))return 'vertical'
  if(edge(v))return 'horizontal'
  return 'fill'
}

// Bits clockwise from north. Diagonals count only between two connected sides.
export function terrainMask(neighbours:boolean[]){
 let mask=0
 for(let i=0;i<8;i+=2){
   if(!neighbours[i])continue
   mask|=1<<i
   if(neighbours[i+1]&&neighbours[(i+2)%8])mask|=1<<(i+1)
 }
 return mask
}

export function surface(rows:string[],x:number,y:number){
 function at(i:number,j:number){
   const row=rows[Math.max(0,Math.min(j,rows.length-1))]
   return row[Math.max(0,Math.min(i,row.length-1))].replace('~','w')
 }
 const code=at(x,y)
 const n=code==='#'?4:3
 const phase=(v:number)=>code==='.'?v%n:v%(2*n)<n?v%n:n-1-v%n
 const frame=100+(code==='#'?0:'.=w'.indexOf(code)*9)+phase(y)*n+phase(x)
 const edges=[]
 const ring=[at(x,y-1),at(x+1,y-1),at(x+1,y),at(x+1,y+1),at(x,y+1),at(x-1,y+1),at(x-1,y),at(x-1,y-1)]
 const mask=terrainMask(ring.map(c=>c===code))
 if(code!=='#'&&mask!==255)for(const dx of [-1,1])for(const dy of [-1,1]){
   const h=at(x+dx,y),v=at(x,y+dy),d=at(x+dx,y+dy)
   const type=quarter(code,h,v,d)
   if(type==='fill')continue
   // An inside curve belongs to the grass tile. Omit the two adjoining
   // half-edges there so the path lip or foam never appears twice.
   if(type==='vertical'&&h==='.'&&v===code&&d===code)continue
   if(type==='horizontal'&&v==='.'&&h===code&&d===code)continue
   const corner=type==='bend'?(code==='w'?'pondBend':'trail'):
     code==='='?(type==='vertical'?'trailSide':'trailTop'):type
   edges.push({dx,dy,corner})
 }
 return {atlas:code==='#'?'ground':'banks',frame,flipX:code!=='.'&&x%(2*n)>=n,flipY:code!=='.'&&y%(2*n)>=n,edges}
}
