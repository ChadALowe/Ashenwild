// Three 96px cells per row in both monster atlases.
export function spritePosition(frame:number,count:number){
 const rows=Math.ceil(count/3)
 return (frame%3*50)+'% '+Math.floor(frame/3)*100/Math.max(1,rows-1)+'%'
}
