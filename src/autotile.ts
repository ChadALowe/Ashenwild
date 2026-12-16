// One quarter faces two cardinal neighbours and the diagonal between them.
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
  if(center==='w'&&edge(h))return 'vertical'
  if(center==='w'&&edge(v))return 'horizontal'
  return 'fill'
}

// The same mirrored source patch underlies every transition and interior cell.
export function surface(rows:string[],x:number,y:number){
 function at(i:number,j:number){
   const row=rows[Math.max(0,Math.min(j,rows.length-1))]
   return row[Math.max(0,Math.min(i,row.length-1))].replace('~','w')
 }
 const code=at(x,y)
 const n=code==='#'?4:2
 const phase=(v:number)=>v%(2*n)<n?v%n:n-1-v%n
 const frame=100+(code==='#'?0:'.=#w'.indexOf(code)*4)+phase(y)*n+phase(x)
 const edges=[]
 if(code!=='#')for(const dx of [-1,1])for(const dy of [-1,1]){
   const type=quarter(code,at(x+dx,y),at(x,y+dy),at(x+dx,y+dy))
   if(type==='fill')continue
   const corner=type==='bend'?(code==='w'?'pondBend':'trail'):type
   edges.push({dx,dy,corner})
 }
 return {atlas:code==='#'?'ground':'curves',frame,flipX:x%(2*n)>=n,flipY:y%(2*n)>=n,edges}
}
