import {isDirection} from './walking'
const get=(id:string)=>document.getElementById(id)!
const pad=get('pad'), menu=get('settings'), rotate=get('rotate'), cross=get('cross')
const touch=navigator.maxTouchPoints>0
const held=new Map<string,string[]>()
const directions=['Up','Right','Down','Left']
const buttons=Array.from(document.querySelectorAll<HTMLButtonElement>('[data-key]'))
export const heading=()=>Array.from(held.values()).reverse().map(keys=>keys[0]).find(isDirection)
export const down=(key:string)=>Array.from(held.values()).some(keys=>keys.includes(key))
export const paused=()=>pad.hidden||!menu.hidden||!rotate.hidden||document.hidden
function render(){
  buttons.forEach(b=>b.classList.toggle('held',down(b.dataset.key!)))
  cross.classList.toggle('held',directions.some(down))
  directions.forEach((d,i)=>cross.children[i].classList.toggle('active',down(d)))
}
function reset(){held.clear();render()}
function orient(){
  rotate.hidden=!touch||innerWidth>innerHeight
  if(!rotate.hidden)reset()
}
window.addEventListener('resize',orient)
window.addEventListener('blur',reset)
document.addEventListener('visibilitychange',reset)
async function fullscreen(){
  try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen()}catch{}
  if(touch){
    const orientation=screen.orientation as ScreenOrientation & {lock:(s:string)=>Promise<void>}
    try{await orientation.lock('landscape')}catch{}
  }
  orient()
}
get('full').onclick=()=>document.fullscreenElement?void document.exitFullscreen():void fullscreen()
get('full').hidden=!document.fullscreenEnabled
export function showPad(active:boolean){
  pad.hidden=!active
  get("atlas").hidden=true
  reset()
  menu.hidden=true
  orient()
  if(active&&touch)void fullscreen()
  if(!active&&touch)screen.orientation?.unlock?.()
}
const slider=menu.querySelector('input')!
try{slider.value=localStorage.getItem('opacity')??slider.value}catch{}
slider.oninput=()=>{
  pad.style.setProperty('--alpha',String(+slider.value/100))
  try{localStorage.setItem('opacity',slider.value)}catch{}
}
slider.dispatchEvent(new Event('input'))
function settings(open:boolean){
  get("atlas").hidden=true
  menu.hidden=!open
  reset()
}
get('resume').onclick=()=>settings(false)
export function bind(action:(key:string)=>void){
  function press(id:string,key:string){
    if(!get("battle").hidden&&key==="Start"){if(!paused())action("A");return}
    if(!get('book').hidden&&key==='Start'){if(!paused())action('A');return}
    if(key==='Start'){settings(!!menu.hidden);return}
    if(paused())return
    held.set(id,[key])
    render()
    action(key)
  }
  function release(id:string){held.delete(id);render()}
  for(const button of [...buttons,cross]){
    button.onpointerdown=e=>{
      e.preventDefault()
      button.setPointerCapture(e.pointerId)
      if(button===cross)move(e)
      else press(String(e.pointerId),button.dataset.key!)
    }
    button.onlostpointercapture=button.onpointercancel=button.onpointerup=e=>release(String(e.pointerId))
  }
  function move(e:PointerEvent){
    if(!cross.hasPointerCapture(e.pointerId)||paused())return
    const r=cross.getBoundingClientRect()
    const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
    const id=String(e.pointerId)
    const previous=held.get(id)?.[0]
    const direction=Math.max(Math.abs(x),Math.abs(y))<r.width*.09?undefined:
      Math.abs(x)>Math.abs(y)?(x>0?'Right':'Left'):(y>0?'Down':'Up')
    held.set(id,direction?[direction]:[])
    if(direction&&direction!==previous)action(direction)
    render()
  }
  cross.onpointermove=move
  const keys:Record<string,string>={ArrowUp:'Up',ArrowDown:'Down',ArrowLeft:'Left',ArrowRight:'Right',
    KeyW:'Up',KeyA:'Left',KeyS:'Down',KeyD:'Right',KeyZ:'A',KeyX:'B',KeyQ:'L',KeyE:'R',Space:'Select',Enter:'Start'}
  window.addEventListener('keydown',e=>{
    if(pad.hidden||!rotate.hidden||e.target instanceof HTMLInputElement)return
    if(e.code==='KeyH'&&!e.repeat&&!get('book').hidden&&get('book').classList.contains('index')){action('Habitats');return}
    if(e.code==='KeyF'&&!e.repeat)get('full').click()
    if(e.code==="KeyM"&&!e.repeat&&get("battle").hidden&&get("book").hidden){
      if(!get("atlas").hidden)settings(false)
      else{settings(true);get("openAtlas").click()}
    }
    if(!get("atlas").hidden&&e.code==="KeyX")settings(false)
    if(keys[e.code]){
      e.preventDefault()
      if(!e.repeat)press(e.code,keys[e.code])
    }
  })
  window.addEventListener('keyup',e=>release(e.code))
}
