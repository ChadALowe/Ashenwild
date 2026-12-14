import {contenders,nextContender,solarTeam} from './arena'
import {movesAt} from './combat'
import {saveKey,slots} from "./saves"
import type {battles} from "./battle"
export type Species={id:number,name:string,types:string[],frame:number,starter:boolean,stats:Record<string,number>, evolution:{id:number,level:number}|null,ability:string,moves:string[]}
const byId=(id:string)=>document.getElementById(id)!
export function fieldGuide(db:Species[],sound:()=>void,battle:ReturnType<typeof battles>){
 const book=byId('book'),cards=byId('cards'),accept=byId('accept'),close=byId('closeBook')
 const starters=db.filter(m=>m.starter)
 const storage=saveKey("starter")
 let owned:Species|undefined
 try{owned=starters.find(m=>m.id===Number(localStorage.getItem(storage)))}catch{}
 if(owned)battle.start(owned.id)
 byId("partyView").onclick=()=>{book.hidden=true;battle.team()}
 let cursor=0,reverse=false
 const badges=byId('badges')
 let solar=false
 function showBadges(){
   if(!owned)return
   const earned=battle.flags.has(solar?'sun':'wave')
   book.classList.add('collection')
   book.querySelector('header')!.textContent='Badge collection · '+['wave','sun'].filter(id=>battle.flags.has(id)).length+' / 2'
   cards.replaceChildren()
   const icon=document.createElement('div')
   icon.className=(solar?'sunIcon':'waveIcon')+(earned?'':' locked')
   const change=document.createElement('button')
   change.textContent=solar?'◀ Wave':'Sun ▶'
   change.id='changeBadge'
   change.onclick=()=>{solar=!solar;showBadges()}
   cards.append(icon,change)
   byId('info').textContent=(solar?'Sun':'Wave')+' Badge · '+(earned?'Earned':'Locked')+(solar?'\nSolara · Sun Arena\n':'\nSaltwick · Tide Arena\n')+(solar?solarTeam:contenders).map(c=>
     (battle.flags.has(c.key)?'Won':c===nextContender(battle.flags,solar)?'Next':'Locked')+' · '+c.trainer+' · '+(c.openers.length+1)+' monsters').join('\n')
   accept.hidden=badges.hidden=byId('partyView').hidden=true
   close.textContent='Back to guide'
 }
 badges.onclick=showBadges
 function draw(){
   book.classList.remove('collection')
   close.textContent='Close'
   accept.hidden=false
   badges.hidden=!owned
   const guide=!!owned
   byId("partyView").hidden=!guide
   const list=guide?db:starters
   const current=list[cursor]
   book.classList.toggle('guide',guide)
   book.classList.toggle('wave',guide&&battle.flags.has('wave'))
   book.querySelector('header')!.textContent=guide?'Field guide · '+(cursor+1)+' / '+db.length:'Choose your starter'
   cards.replaceChildren()
   for(const [index,m] of list.entries()){
     if(guide&&m!==current)continue
     const button=document.createElement('button')
     const art=document.createElement('i')
     art.style.backgroundImage='url(./art/'+(reverse?'back':'front')+'.png)'
     art.style.backgroundPosition=(m.frame%3*50)+'% '+(Math.floor(m.frame/3)*100/23)+'%'
     const type=document.createElement('small')
     type.textContent=m.types.join(' / ')
     type.style.color=({Nature:'#a9ef92',Water:'#8deaff',Fire:'#ffb177'} as Record<string,string>)[m.types[0]]??'#e6c4ff'
     button.append(art,m.name,type)
     button.setAttribute('aria-pressed',String(m===current))
     button.onclick=()=>{if(guide)key('A');else{cursor=index;draw()}}
     cards.append(button)
   }
   if(guide){
     for(const dir of [-1,1]){
       const btn=document.createElement('button')
       btn.textContent=dir<0?'◀':'▶'
       btn.ariaLabel=dir<0?'Previous species':'Next species'
       btn.onclick=()=>move(dir)
       if(dir<0)cards.prepend(btn);else cards.append(btn)
     }
   }
   const s=current.stats
   const caught=[...battle.party,...battle.box].find(m=>m.id===current.id)
   byId('info').textContent=(guide?(caught?(caught.partner?"Partner":"Caught")+" · Lv. "+caught.level:'Uncollected')+' · '+current.ability+'\n':'')+
    'HP '+s.hp+'   ATK '+s.attack+'   DEF '+s.defence+'\nSP. ATK '+s.specialAttack+'   SP. DEF '+s.specialDefence+'   SPD '+s.speed+
    '\n'+current.moves.join('  /  ')+(guide?'\nLv 6 '+movesAt(current,10)[2]+' · Lv 10 '+movesAt(current,10)[3]:'')
   accept.textContent=guide?(reverse?'Front view':'Rear view'):'Choose '+current.name
   close.hidden=!guide
 }
 function move(dir:number){
   const size=owned?db.length:starters.length
   cursor=(cursor+dir+size)%size
   draw()
 }
 function key(k:string){
   if(book.classList.contains('collection')){
     if(['Left','Right','L','R'].includes(k)){solar=!solar;showBadges()}
     else draw()
     return
   }
   if(owned&&k==='Up'){showBadges();return}
   if(k==='Left'||k==='L')move(-1)
   if(k==='Right'||k==='R')move(1)
   if(owned&&(k==='B'||k==='Select'))book.hidden=true
   if(k==='A'){
     sound()
     if(owned){reverse=!reverse;draw();return}
     owned=starters[cursor]
     battle.start(owned.id)
     try{localStorage.setItem(storage,String(owned.id))}catch{}
     slots()
     book.hidden=true
   }
 }
 accept.onclick=()=>key('A')
 close.onclick=()=>key('B')
 return {key,open(){cursor=owned?db.indexOf(owned):0;reverse=false;draw();book.hidden=false},
   get active(){return !book.hidden},get chosen(){return !!owned}}
}
