import type {StepRule} from './elevation'
const vectors={Up:[0,-1],Right:[1,0],Down:[0,1],Left:[-1,0]} as const
export type Direction=keyof typeof vectors
export const isDirection=(key:string):key is Direction=>Object.hasOwn(vectors,key)
type Point={x:number,y:number}

// Distance is committed one cell at a time. Only the latest turn is buffered.
export class Walker {
  private queued?:Direction
  private stride?:{x:number,y:number,dx:number,dy:number,elapsed:number,duration:number,jump:boolean}
  private foot=0
  private turnDelay=0
  private continuous=false
  private carry=0
  raised=false
  get lift(){
    const s=this.stride
    if(!s?.jump)return 0
    const t=s.elapsed/s.duration
    return 4*t*(1-t)
  }
  get moving(){return !!this.stride}
  tap(direction:Direction){this.queued=direction}
  clearInput(){
    this.queued=undefined
    this.continuous=false
    this.turnDelay=this.carry=0
  }
  advance(actor:Point,size:number,clear:(x:number,y:number)=>boolean,held:Direction|undefined,run:boolean,delta:number,current:Direction,rule?:StepRule){
    let facing:Direction|undefined
    let elapsed=Math.min(delta,64)
    if(!this.stride){
      facing=this.queued??held
      const tapped=!!this.queued
      this.queued=undefined
      if(!facing){
        this.clearInput()
        return {facing,frame:1,arrived:false}
      }
      if(!this.continuous&&facing!==current){
        this.turnDelay=65
        this.carry=0
        return {facing,frame:1,arrived:false}
      }
      if(tapped)this.turnDelay=0
      if(this.turnDelay>0){
        this.turnDelay-=elapsed
        if(this.turnDelay>0)return {facing,frame:1,arrived:false}
        elapsed=-this.turnDelay
      }
      const [dx,dy]=vectors[facing]
      const {x,y}=actor
      const step=rule?rule(Math.floor(x/size),Math.floor(y/size),dx,dy,this.raised):{}
      const distance=step?.distance??1
      if(!step||!clear(x+dx*size*distance,y+dy*size*distance)){
        this.clearInput()
        return {facing,frame:1,arrived:false}
      }
      this.raised=step.raised??false
      const duration=step.jump?360:1000*(run?8:16)/60*(step.pace??1)
      this.stride={x,y,dx:dx*distance,dy:dy*distance,elapsed:this.carry,duration,jump:!!step.jump}
      this.foot=this.foot===0?2:0
    }
    const s=this.stride
    s.elapsed+=elapsed
    const phase=Math.min(1,s.elapsed/s.duration)
    actor.x=s.x+s.dx*size*phase
    actor.y=s.y+s.dy*size*phase
    if(phase===1){
      this.stride=undefined
      this.continuous=!!(held||this.queued)
      this.carry=this.continuous?s.elapsed-s.duration:0
    }
    return {facing,frame:phase<.55?this.foot:1,arrived:phase===1}
  }
}
