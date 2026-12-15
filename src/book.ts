import {stats,nature} from './individual'
import {spritePosition} from './sprites'
import {contenders,nextContender,solarTeam} from './arena'
import {movesAt,habitats,passive} from './combat'
import {saveKey,slots} from "./saves"
import type {battles} from "./battle"
export type Species={id:number,name:string,types:string[],frame:number,starter:boolean,stats:Record<string,number>, evolution:{id:number,level:number}|null,ability:string,moves:string[]}
const locations:Record<keyof typeof habitats,string>={
 grove:'Route 1',coast:'Route 2',fishing:'Saltwick fishing',vault:'Sunfall Temple',
 depths:'Echo Cave',caldera:'Cindercrest',desert:'Sunfall dunes'
}
const rewards:Record<number,string>={18:'Echo Cave guardian',24:'Caldera guardian',59:'Tide Arena',68:'Temple guardian',71:'Sun Arena'}
const areas=['grove','depths','caldera','coast','fishing','desert','vault'] as const
function source(m:Species){
 const area=(Object.keys(habitats) as (keyof typeof habitats)[]).find(k=>habitats[k].includes(m.id))
 if(area)return locations[area]
 return rewards[m.id]??'Evolution'
}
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
 const badges=byId('badges'),browse=byId('browse')
 let filter=0,page=0,focus=0
 const registered=(m:Species)=>battle.registered.has(m.id)
 const groups=[
   {label:'All areas',members:db},
   ...areas.map(k=>({label:locations[k],members:db.filter(m=>habitats[k].includes(m.id))})),
   {label:'Rewards',members:db.filter(m=>rewards[m.id])},
   {label:'Evolution only',members:db.filter(m=>source(m)==='Evolution')}
 ]
 let area=0,selection=0,fromIndex=false
 const header=book.querySelector('header')!
 function chooseArea(){
   book.classList.add('areas')
   header.textContent='Collection by source'
   cards.replaceChildren()
   groups.forEach(({label,members},i)=>{
     const button=document.createElement('button')
     button.classList.toggle('selected',selection===i)
     button.setAttribute('aria-pressed',String(area===i))
     const progress=document.createElement('small')
     progress.textContent=members.filter(registered).length+' / '+members.length
     button.append(label,progress)
     button.onclick=()=>{area=i;page=focus=0;index()}
     cards.append(button)
   })
   byId('info').textContent='Choose where to look'
 }
 function index(){
   book.classList.remove('areas')
   const {label,members}=groups[area]
   const list=members.filter(m=>!filter||registered(m)===(filter===1))
   const count=Math.max(1,Math.ceil(list.length/10))
   page=(page+count)%count
   const slice=list.slice(page*10,page*10+10)
   focus=Math.min(focus,Math.max(0,slice.length-1))
   book.classList.add('index')
   header.textContent='Registered · '+members.filter(registered).length+' / '+members.length
   const picker=document.createElement('button')
   picker.id='areaPicker'
   picker.textContent=label+' ▾'
   picker.onclick=()=>{selection=area;chooseArea()}
   header.append(picker)
   accept.hidden=badges.hidden=browse.hidden=byId('partyView').hidden=true
   close.textContent='Back'
   cards.replaceChildren()
   for(const [i,m] of slice.entries()){
     const b=document.createElement('button')
     b.classList.toggle('caught',registered(m))
     b.classList.toggle('selected',i===focus)
     const art=document.createElement('i')
     art.style.backgroundPosition=spritePosition(m.frame,db.length)
     b.append(art,m.name)
     b.onclick=()=>{cursor=m.id-1;focus=i;reverse=false;fromIndex=true;draw()}
     cards.append(b)
   }
   if(!slice.length)cards.textContent=filter===1?'None registered here yet':'All species registered!'
   const bar=byId('info')
   bar.replaceChildren()
   const control=(label:string,fn:()=>void)=>{
     const b=document.createElement('button')
     b.textContent=label;b.onclick=fn;bar.append(b)
   }
   for(const [i,label] of ['All','Registered','Missing'].entries()){
     control(label,()=>{filter=i;page=focus=0;index()})
     bar.lastElementChild!.setAttribute('aria-pressed',String(i===filter))
   }
   control('◀',()=>{page--;index()})
   bar.append(' '+(page+1)+' / '+count+' ')
   control('▶',()=>{page++;index()})
 }
 function openIndex(){
   if(!owned)return
   if(fromIndex){fromIndex=false;index();return}
   area=filter=0;page=Math.floor(cursor/10);focus=cursor%10;index()
 }
 browse.onclick=openIndex
 let solar=false
 function showBadges(){
   if(!owned)return
   const earned=battle.flags.has(solar?'sun':'wave')
   browse.hidden=true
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
   browse.hidden=!owned
   book.classList.remove('collection','index')
   close.textContent='Close'
   accept.hidden=false
   badges.hidden=!owned
   const guide=!!owned
   byId("partyView").hidden=!guide
   const list=guide?db:starters
   const current=list[cursor]
   book.classList.toggle('guide',guide)
   book.classList.toggle('wave',guide&&battle.flags.has('wave'))
   book.querySelector('header')!.textContent=guide?'Field guide · '+(cursor+1)+' / '+db.length:'Who will follow the whistle?'
   cards.replaceChildren()
   for(const [index,m] of list.entries()){
     if(guide&&m!==current)continue
     const button=document.createElement('button')
     const art=document.createElement('i')
     art.style.backgroundImage='url(./art/'+(reverse?'back':'front')+'.webp)'
     art.style.backgroundPosition=spritePosition(m.frame,db.length)
     const type=document.createElement('small')
     type.textContent=m.types.join(' / ')
     type.style.color=({Nature:'#a9ef92',Water:'#8deaff',Fire:'#ffb177'} as Record<string,string>)[m.types[0]]??'#e6c4ff'
     button.append(art,m.name,type)
     button.setAttribute('aria-pressed',String(m===current))
     button.onclick=()=>{if(guide)key('A');else{cursor=index;sound();draw()}}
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
   const caught=[...battle.party,...battle.box].find(m=>m.id===current.id)
   const s=caught?stats(current,caught):current.stats
   if(caught){
     cards.querySelector('i')?.classList.toggle('prism',caught.prism)
     const type=cards.querySelector('small')
     if(type)type.textContent+=' · '+nature(caught)[0]+(caught.prism?' ★':'')
   }
   byId('info').textContent=(guide?(caught?(caught.partner?"Partner":"Caught")+" · Lv. "+caught.level:registered(current)?'Registered':source(current))+' · '+current.ability+' '+passive(current.ability)+'\n':'')+
    'HP '+s.hp+'   ATK '+s.attack+'   DEF '+s.defence+'\nSP. ATK '+s.specialAttack+'   SP. DEF '+s.specialDefence+'   SPD '+s.speed+
    '\n'+current.moves.join('  /  ')+(guide?'\nLv 6 '+movesAt(current,10)[2]+' · Lv 10 '+movesAt(current,10)[3]:'')
   if(guide){
     const evo=current.evolution
     const parent=db.find(m=>m.evolution?.id===current.id)
     if(evo||parent)byId('info').append('\n'+(parent?'From '+parent.name+' Lv '+parent.evolution!.level+'  ':'')+(evo?'Lv '+evo.level+' → '+db[evo.id-1].name:''))
   }
   if(!guide){
     const reactions=[
       'Mossjaw digs in beside you. A sturdy defender.',
       'Cindermite claws at the trail. A fierce attacker.',
       'Drizzlet darts ahead. Fast with special moves.'
     ]
     byId('info').textContent='Fern: “Three notes from Echo Cave. That’s my brother’s call!”\n'+reactions[cursor]
   }
   accept.textContent=guide?(reverse?'Front view':'Rear view'):'Choose '+current.name
   close.hidden=!guide
 }
 function move(dir:number){
   const size=owned?db.length:starters.length
   cursor=(cursor+dir+size)%size
   draw()
 }
 function key(k:string){
   if(book.classList.contains('areas')){
     if(k==='B'||k==='Select'){index();return}
     if(k==='A'){(cards.children[selection] as HTMLButtonElement).click();return}
     const delta=({Left:-1,Right:1,Up:-2,Down:2} as Record<string,number>)[k]??0
     selection=(selection+delta+groups.length)%groups.length
     chooseArea();return
   }
   if(book.classList.contains('index')){
     if(k==='Habitats'){selection=area;chooseArea();return}
     if(k==='B'||k==='Select'){draw();return}
     if(k==='A'){(cards.children[focus] as HTMLButtonElement)?.click();return}
     if(k==='L')page--
     if(k==='R')page++
     focus+=({Left:-1,Right:1,Up:-5,Down:5} as Record<string,number>)[k]??0
     if(focus<0){page--;focus+=10}
     if(focus>=10){page++;focus-=10}
     index();return
   }
   if(book.classList.contains('collection')){
     if(['Left','Right','L','R'].includes(k)){solar=!solar;showBadges()}
     else draw()
     return
   }
   if(owned&&k==='Down'){openIndex();return}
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
 return {key,open(){fromIndex=false;cursor=owned?db.indexOf(owned):0;reverse=false;draw();book.hidden=false},
   get active(){return !book.hidden},get chosen(){return !!owned}}
}
