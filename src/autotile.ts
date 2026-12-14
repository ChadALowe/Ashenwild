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
