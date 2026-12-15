import type Phaser from 'phaser'
import {tile,type Village} from './grid'

// Each resident stays on a short stretch of pavement, away from doors and exits.
const streets=[[6,9],[30,31],[32,36],[24,26]]
export function villagers(scene:Phaser.Scene,actors:Phaser.GameObjects.Container,map:Village){
  const walkers=map.npcs.map(([frame,x,y],i)=>{
    const pose=(frame-12)*4
    const sprite=scene.add.image((x+.5)*tile,(y+.84)*tile,'villagers',pose)
      .setDisplaySize(tile*1.48,tile*1.48).setOrigin(.5,1)
    actors.add(sprite)
    return {sprite,pose,x,y,to:x,direction:i%2?-1:1,wait:700+i*590,elapsed:0}
  })
  const occupied=(x:number,y:number)=>walkers.some(w=>w.y===y&&(w.x===x||w.to===x))
  function update(dt:number,hero:Phaser.GameObjects.Image,free:(x:number,y:number)=>boolean){
    for(const [i,w] of walkers.entries()){
      const dx=hero.x/tile-w.x-.5,dy=hero.y/tile-w.y-.5
      if(w.x===w.to){
        if(Math.hypot(dx,dy)<2.5){
          w.sprite.setFrame(w.pose+(Math.abs(dx)>.6?1:0)).setFlipX(dx<0)
          w.wait=850
          continue
        }
        w.wait-=dt
        if(w.wait>0)continue
        const [left,right]=streets[w.pose/4]
        if(w.x<=left||w.x>=right)w.direction=w.x<=left?1:-1
        const next=w.x+w.direction
        if(!free(next,w.y)||occupied(next,w.y)){w.wait=900;w.direction*=-1;continue}
        w.to=next
        w.elapsed=0
      }
      w.elapsed+=Math.min(dt,64)
      const t=Math.min(1,w.elapsed/460)
      const x=w.x+w.direction*t
      w.sprite.x=(x+.5)*tile
      map.npcs[i][1]=x
      w.sprite.setFlipX(w.direction<0).setFrame(w.pose+[2,1,3,1,0][Math.floor(t*4)])
      if(t===1){
        w.x=w.to
        w.wait=800+i*180
      }
    }
  }
  return {occupied,update}
}
