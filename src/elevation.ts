export type Step={distance?:number,pace?:number,jump?:boolean,raised?:boolean}
export type StepRule=(x:number,y:number,dx:number,dy:number,raised:boolean)=>Step|null
type Surface='high'|'deck'|'stair'|'lip'|'low'

// Terrace coordinates mark the bottom of the central stair. A deck has
// two independent walkable levels at the same map coordinates.
export function elevation(objects:[string,number,number][]){
 const cells=new Map<string,Surface>()
 function put(x:number,y:number,value:Surface){
   if(cells.has(x+','+y))throw Error('Overlapping elevation at '+x+','+y)
   cells.set(x+','+y,value)
 }
 for(const [kind,x,y] of objects){
   if(kind==='terrace')for(let dx=-2;dx<=2;dx++){
     put(x+dx,y,dx===0?'stair':'lip')
     put(x+dx,y-1,'high')
     put(x+dx,y-2,'high')
   }
   if(kind==='skybridge')for(let dx=-2;dx<=2;dx++)put(x+dx,y,'deck')
 }
 const at=(x:number,y:number)=>cells.get(x+','+y)??'low'
 const step:StepRule=(x,y,dx,dy,raised)=>{
   const from=at(x,y),to=at(x+dx,y+dy)
   const up=from==='high'||(from==='deck'&&raised)
   if(from==='stair'||to==='stair'){
     if(dx)return null
     return {raised:to==='high',pace:1.35}
   }
   if(to==='lip'){
     if(from!=='high'||dy!==1||at(x,y+2)!=='low')return null
     return {distance:2,jump:true,raised:false}
   }
   if(to==='deck'&&up&&dy)return null
   if(to!=='deck'&&up!==(to==='high'))return null
   return {raised:up}
 }
 return {at,step}
}
