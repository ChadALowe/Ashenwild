import {chooseResponse} from './combat'
import {clues} from './story'
import {spritePosition} from './sprites'
import {contenders,solarTeam} from './arena'
import {movesAt,element,ailments,multiplier,habitats} from './combat'
import {saveKey,read} from './saves'
import type {Species} from './book'
type Member={partner?:boolean,id:number,level:number,hp:number,xp:number}
const get=(id:string)=>document.getElementById(id)!
export function battles(db:Species[],sound:()=>void,returnHome:()=>void){
 const panel=get('battle'),actions=get('actions'),log=get('log')
 const species=(m:Member)=>db[m.id-1]
 const name=(m:Member)=>species(m).name
 const max=(m:Member)=>10+2*m.level+Math.floor(species(m).stats.hp/5)
 const need=(m:Member)=>m.level*6
 const create=(id:number,level:number)=>{
   const m={id,level,hp:0,xp:0}
   m.hp=max(m)
   return m
 }
 const status=new Map<Member,string>()
 const party:Member[]=[]
 let wild:Member, busy=false, cursor=0, cooldown=0
 let choices:Record<string,()=>void>={}
 let cancel:(()=>void)|undefined
 const box:Member[]=[]
 const flags=new Set<string>()
 const registered=new Set<number>()
 let duel=''
 let lineup:Member[]=[]
 let round=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 async function animatePose(id:string,enter:boolean){
   if(reduced.matches)return
   const pose=get(id)
   const offset=enter?'translate(30%,-25%) scale(.45)':'translateY(25%) scale(.55)'
   const frames=[{transform:offset,opacity:0},{transform:'scale(1)',opacity:1}]
   await pose.animate(enter?frames:frames.reverse(),{duration:enter?320:220,easing:'ease-out'}).finished
 }
 const wallet={coins:80,prisms:8,potions:3}
 const save=()=>{
   for(const m of [...party,...box])registered.add(m.id)
   try{
     localStorage.setItem(saveKey('party'),JSON.stringify(party))
     localStorage.setItem(saveKey('bag'),JSON.stringify({...wallet,box,registered:[...registered],flags:[...flags]}))
   }catch{get('slots').textContent='Save failed · check browser storage'}
 }
 function start(id:number){
   if(party.length)return
   const valid=(m:Member)=>species(m)&&m.hp>=0&&m.hp<=max(m)&&m.level>=1&&m.level<=100&&m.xp>=0
   try{
     const stored:Member[]=JSON.parse(read(saveKey('party'))||'[]')
     if(stored.length<=6&&stored.some(m=>m.hp>0)&&stored.every(valid))party.push(...stored)
     const bag=JSON.parse(read(saveKey('bag'))||'null')
     if(bag){
       if(Array.isArray(bag.registered))for(const n of bag.registered)
         if(Number.isInteger(n)&&db[n-1])registered.add(n)
       if(Array.isArray(bag.flags))bag.flags.forEach((key:string)=>flags.add(key))
       if(Array.isArray(bag.box)&&bag.box.every(valid))box.push(...bag.box)
       for(const key of ['coins','potions','prisms'] as const)
         if(Number.isSafeInteger(bag[key])&&bag[key]>=0)wallet[key]=bag[key]
     }
   }catch{}
   registered.add(id)
   if(!party.length)party.push(create(id,5))
   if(![...party,...box].some(m=>m.partner)){
     const starter=party.find(m=>m.id===id)
     if(starter)starter.partner=true
   }
   save()
 }
 function display(m:Member,side:string,art:string){
   const f=species(m).frame
   const row=art==='ally'?[1,4,7].indexOf(m.id):-1
   get(art).classList.toggle('starterPose',row>=0)
   get(art).style.setProperty('--pose-row',row*50+'%')
   get(side).dataset.health=m.hp/max(m)<=.25?'low':m.hp/max(m)<=.5?'half':'healthy'
   get(art).style.backgroundPosition=spritePosition(f,db.length)
   get(art).style.visibility=m.hp?'visible':'hidden'
   get(side).innerHTML=name(m)+' · Lv '+m.level+(status.has(m)?' · '+status.get(m):'')+'<progress max="'+max(m)+'" value="'+m.hp+'"></progress>'+m.hp+'/'+max(m)+' HP'+(side==='lead'?' · '+m.xp+'/'+need(m)+' XP':'')
 }
 function render(){
   display(party[0],'lead','ally')
   display(wild,'enemy','foe')
   if(lineup.length)get('enemy').append(' · '+(round+1)+'/'+lineup.length)
   const xp=document.createElement('progress')
   xp.className='xp'
   xp.setAttribute('aria-label','Experience')
   xp.max=need(party[0])
   xp.value=party[0].level===100?xp.max:party[0].xp
   get('lead').append(xp)
 }
 function highlight(){
   Array.from(actions.children).forEach((b,i)=>b.classList.toggle('focus',cursor===i))
 }
 function menu(message:string,options:Record<string,()=>void>,back?:()=>void){
   get('supplies').querySelectorAll('output').forEach((el,i)=>{
     el.value=[wallet.prisms+' prisms',wallet.potions+' potions',wallet.coins+' gold'][i]
   })
   log.textContent=message
   choices=options;cancel=back;cursor=0
   actions.replaceChildren()
   for(const [label,fn] of Object.entries(options)){
     const b=document.createElement('button')
     b.textContent=label
     if(element[label]){
       const lead=party[0]
       const index=movesAt(species(lead),lead.level).indexOf(label)
       const {bonus,loss,canApply}=forecast(lead,wild,label,index)
       const low=loss(0,false),high=loss(1,!!canApply)
       const range=low===high?String(low):low+'–'+high
       b.dataset.detail=element[label]+(bonus>1?' ↑':bonus<1?' ↓':'')+' · '+range+' HP'
     }
     b.onclick=()=>{if(!busy)fn()}
     actions.append(b)
   }
   highlight()
 }
 function key(k:string){
   if(busy)return
   const list=Object.values(choices)
   if(k==='A')list[cursor]?.()
   else if(k==='B')cancel?.()
   else if(list.length){
     const delta:Record<string,number>={Left:-1,Right:1,Up:-2,Down:2}
     cursor=(cursor+(delta[k]||0)+list.length)%list.length
     highlight()
   }
 }
 function close(){panel.hidden=true;cooldown=3}
 function finish(message:string){
   save();render();busy=false
   menu(message,{Continue:close},close)
 }
 const wait=(ms:number)=>new Promise(resolve=>setTimeout(resolve,ms))
 const effects=['Fire','Nature','Water','Beast','Earth','Metal','Electric','Toxic',
   'Spirit','Shadow','Insect','Ice','Mind','Light','Impact','Heal']
 function effect(type:string,position:string){
   const i=effects.indexOf(type)
   const fx=document.createElement('div')
   fx.className='battleEffect '+position
   fx.dataset.kind=type
   fx.setAttribute('aria-hidden','true')
   fx.style.backgroundPosition=(i%4*100/3)+'% '+Math.floor(i/4)*100/3+'%'
   panel.append(fx)
   return fx
 }
 async function impact(player:boolean,type:string,loss:number,bonus:number){
   const attacker=get(player?'ally':'foe'),target=get(player?'foe':'ally')
   const side=player?'far':'near'
   attacker.classList.add('lunge')
   await wait(reduced.matches?60:150)
   const fx=effect(type,side+' flight')
   await wait(reduced.matches?110:280)
   attacker.classList.remove('lunge')
   target.classList.add('struck')
   sound()
   const flash=effect('Impact',side+' flash')
   const number=document.createElement('strong')
   number.className='damage '+side
   number.textContent='−'+loss
   number.style.color=bonus>1?'#ffdc61':bonus<1?'#bce6ff':'white'
   panel.append(number)
   await wait(370)
   target.classList.remove('struck')
   fx.remove();flash.remove();number.remove()
 }
 function forecast(a:Member,b:Member,move:string,index:number){
   const physical=['Bite','Scratch','Venom Bite','Ambush','Iron Claw','Quake','Bramble Trap'].includes(move)
   const power=species(a).stats[physical?'attack':'specialAttack']
   const guard=species(b).stats[physical?'defence':'specialDefence']
   const bonus=multiplier(move,species(b))
   const type=element[move],condition=ailments[type]
   const penalty=status.get(a)==='Chill'?.65:status.get(a)==='Burn'?.8:1
   const canApply=condition&&!status.has(b)&&!species(b).types.includes(type)
   function loss(roll:number,inflict:boolean){
     const tick=status.get(b)==='Poison'||(inflict&&condition==='Poison')?Math.ceil(max(b)/10):0
     const damage=Math.max(1,Math.round((2+a.level*.65+power/14-guard/18+roll*2+index)*bonus*penalty))
     return Math.min(b.hp,damage+tick)
   }
   return {bonus,type,condition,canApply,loss}
 }
 async function strike(player:boolean,index:number){
   const a=player?party[0]:wild,b=player?wild:party[0]
   const move=movesAt(species(a),a.level)[index]
   const {bonus,type,condition,canApply,loss}=forecast(a,b,move,index)
   const inflict=!!canApply&&Math.random()<.3
   const amount=loss(Math.random(),inflict)
   if(inflict)status.set(b,condition)
   const tick=status.get(b)==='Poison'
   const note=bonus>1?' · Effective':bonus<1?' · Resisted':''
   menu(name(a)+' used '+move+'! −'+amount+' HP'+note+(tick?' · Poison':inflict?' · '+condition:''),{})
   panel.dataset.element=type
   await impact(player,type,amount,bonus)
   b.hp-=amount
   const hp=get(player?'enemy':'lead').querySelector('progress')!
   if(!reduced.matches){
     const from=hp.value
     const start=performance.now()
     await new Promise<void>(done=>{
       function tick(now:number){
         const t=Math.min(1,Math.max(0,(now-start)/230))
         hp.value=from+(b.hp-from)*t
         if(t<1)requestAnimationFrame(tick)
         else done()
       }
       requestAnimationFrame(tick)
     })
   }
   hp.value=b.hp
   if(!b.hp)await animatePose(player?'foe':'ally',false)
   render()
   await wait(300)
 }
 function win(){
   const m=party[0],xp=(lineup.length?lineup:[wild]).reduce((sum,m)=>sum+m.level*4+4,0)
   const before=m.level
   if(m.level<100)m.xp+=xp
   while(m.level<100&&m.xp>=need(m)){
     m.xp-=need(m);m.level++;m.hp=max(m)
   }
   const gold=wild.level*4+6
   wallet.coins+=gold
   const evo=species(m).evolution,old=name(m)
   let result=old+' won!'+(before<m.level?' Lv '+m.level:'')
   if(evo&&m.level>=evo.level){
     m.id=evo.id;m.hp=max(m)
     get('ally').classList.add('hit')
     setTimeout(()=>get('ally').classList.remove('hit'),450)
     result=old+' evolved into '+name(m)+'!'
   }
   const contender=[...contenders,...solarTeam].find(c=>c.key===duel)
   if(contender&&!flags.has(duel)){
     flags.add(duel)
     for(const member of party)member.hp=max(member)
     result=contender.trainer+' defeated! Team rested. Next challenger ready.'
     if(duel==='wave'||duel==='sun'){
       const full=party.length>=6
       ;(full?box:party).push(create(contender.id,contender.level))
       result=(duel==='sun'?'Sun':'Wave')+' Badge earned! Team rested. '+db[contender.id-1].name+' joined '+(full?'storage':'your party')+'!'
     }
   }
   if(duel==='vale'){
     flags.add('vale');wallet.potions+=3
     result='Vale yields! +3 potions. Face Geodread up north.'
   }
   if(duel==='sphinx'&&!flags.has('sphinx')){
     flags.add('sphinx')
     const full=party.length>=6
     ;(full?box:party).push(create(68,wild.level))
     result='Aurephinx joined '+(full?'storage':'your party')+'!'
   }
   if(duel==='sentinel'){
     flags.add('sentinel')
     const full=party.length>=6
     ;(full?box:party).push(create(24,wild.level))
     result='Geodread joined '+(full?'storage':'you')+'! Return to Vale.'
   }
   if(duel==='trainer'){
     flags.add('trainer');wallet.potions+=2
     result='Mara yields! +2 potions. Challenge Ferrivore.'
   }
   if(duel==='boss'){
     flags.add('boss')
     const full=party.length>=6
     ;(full?box:party).push(create(18,wild.level))
     result='Ferrivore joined '+(full?'storage':'you')+'! Take the whistle to Fern.'
   }
   if(duel==='undertow'){
     flags.add('undertow')
     result='The chain falls free. Orrin climbs out! Meet Fern at Hearth Cottage.'
   }
   const learned=movesAt(species(m),m.level).slice(movesAt(species(m),before).length)
   if(learned.length)result+=' Learned '+learned.join(', ')+'!'
   if(clues[duel])result+=' '+clues[duel]
   finish(result+' +'+xp+' XP · +'+gold+'g')
 }
 function swap(i:number){[party[0],party[i]]=[party[i],party[0]]}
 async function respond(){
   const moves=movesAt(species(wild),wild.level)
   // Wild creatures improvise. Trainers and guardians consider the current lead.
   const move=duel?chooseResponse(moves.map((m,i)=>{
     const hit=forecast(wild,party[0],m,i)
     return {minimum:hit.loss(0,false),expected:hit.loss(.5,false),ailment:!!hit.canApply}
   }),party[0].hp):Math.floor(Math.random()*moves.length)
   await strike(false,move)
   let message='Choose an action'
   if(!party[0].hp){
     const next=party.findIndex(m=>m.hp>0)
     if(next<0){
       heal();returnHome()
       finish('Party fainted. Recovered in Bramblevale.')
       return
     }
     swap(next);message='Go, '+name(party[0])+'!'
   }
   render();save();busy=false;main(message)
 }
 async function attack(i:number){
   busy=true
   await strike(true,i)
   if(wild.hp){await respond();return}
   if(round+1>=lineup.length){win();return}
   wild=lineup[++round]
   render()
   menu('Next up · '+name(wild),{})
   sound()
   await animatePose('foe',true)
   await wait(450)
   save();busy=false;main('Go, '+name(party[0])+'!')
 }
 async function capture(){
   if(!wallet.prisms){main('Buy prisms at Orchard Market');return}
   wallet.prisms--;save()
   busy=true
   menu('Binding '+name(wild)+'…',{})
   get('foe').classList.add('binding')
   sound();await wait(900)
   get('foe').classList.remove('binding')
   if(Math.random()<chance()){
     if(party.length===6){box.push({...wild});finish(name(wild)+' sent to storage!');return}
     party.push({...wild})
     finish(name(wild)+' joined your party! '+party.length+'/6')
     return
   }
   log.textContent=name(wild)+' broke free!'
   await wait(650)
   await respond()
 }
 function chance(){return .32+.66*(1-wild.hp/max(wild))}
 function heal(){[...party,...box].forEach(m=>m.hp=max(m));save()}
 function shop(seller:string,notice=''){
   panel.hidden=false
   panel.classList.add('team')
   const buy=(item:'prisms'|'potions',cost:number)=>{
     if(wallet.coins<cost){shop(seller,'Not enough gold');return}
     wallet.coins-=cost;wallet[item]++;save();sound()
     shop(seller,'Purchased · '+item+' × '+wallet[item])
   }
   const goods:Record<string,()=>void>={}
   if(seller==='Pip')goods['Capture prism · 12g']=()=>buy('prisms',12)
   const price=seller==='Bram'?6:8
   goods['Potion · '+price+'g']=()=>buy('potions',price)
   goods.Leave=close
   menu(notice||(seller==='Pip'?'Orchard Market':'Bridge Bakery'),goods,close)
 }
 function portraits(members:Member[]){
   members.forEach((m,i)=>{
     const b=actions.children[i]
     const pose=document.createElement('span')
     const frame=species(m).frame
     pose.className='memberPose'
     pose.style.backgroundPosition=spritePosition(frame,db.length)
     b.prepend(pose)
   })
 }
 function chooseMember(label:string,fn:(i:number)=>void,back:()=>void){
   const options:Record<string,()=>void>={}
   party.forEach((m,i)=>options[(i+1)+' '+name(m)+' Lv '+m.level+' · '+m.hp+'/'+max(m)]=()=>fn(i))
   options.Back=back
   menu(label,options,back)
   portraits(party)
 }
 function store(page=0){
   const options:Record<string,()=>void>={}
   const back=()=>team()
   box.slice(page*4,page*4+4).forEach((m,j)=>{
     const index=page*4+j
     options[(index+1)+' '+name(m)+' Lv '+m.level]=()=>{
       if(party.length<6){
         party.push(...box.splice(index,1));save();team();return
       }
       chooseMember('Swap with '+name(m),i=>{
         if(!i&&!m.hp){log.textContent='Lead must be healthy';return}
         box[index]=party[i];party[i]=m;save();team()
       },()=>store(page))
     }
   })
   if(page)options.Previous=()=>store(page-1)
   if(box.length>(page+1)*4)options.Next=()=>store(page+1)
   options.Deposit=()=>chooseMember('Choose a monster to store',i=>{
     const next=party.findIndex((m,j)=>j!==i&&m.hp>0)
     if(next<0){log.textContent='Keep one healthy monster';return}
     if(i===0){swap(next);i=next}
     box.push(...party.splice(i,1));save();store(Math.floor((box.length-1)/4))
   },()=>store(page))
   options.Back=back
   menu('Storage · '+box.length+' · '+(party.length===6?'Swap':'Withdraw'),options,back)
   portraits(box.slice(page*4,page*4+4))
 }
 function potion(inBattle:boolean){
   const back=()=>inBattle?main():team()
   chooseMember('Potion · Restore 20 HP',i=>{
     const m=party[i]
     if(!wallet.potions||m.hp===max(m)||!m.hp){
       log.textContent=!wallet.potions?'No potions left':!m.hp?'Visit Nessa to revive':'Already at full health'
       return
     }
     m.hp=Math.min(max(m),m.hp+20);wallet.potions--;save();sound()
     if(!inBattle){team();return}
     busy=true;render();menu(name(m)+' recovered!',{})
     const heal=m===party[0]?effect('Heal','near heal'):null
     void wait(500).then(()=>{heal?.remove();return respond()})
   },back)
 }
 function team(inBattle=false){
   panel.hidden=false
   panel.classList.toggle('team',!inBattle)
   const options:Record<string,()=>void>={}
   const back=()=>inBattle?main():close()
   party.forEach((m,i)=>{
     options[(i+1)+' '+name(m)+' Lv '+m.level+' · '+m.hp+'/'+max(m)]=()=>{
       if(!i||!m.hp){log.textContent=!i?'Already leading':'Fainted · Visit the apothecary';return}
       swap(i);save()
       if(!inBattle){team();return}
       busy=true;render();menu('Go, '+name(m)+'!',{})
       void wait(450).then(respond)
     }
   })
   if(!inBattle){
     options['Storage ('+box.length+')']=()=>store()
     options['Use potion']=()=>potion(false)
   }
   options.Back=back
   menu('Party · '+party.length+'/6 · Choose a lead',options,back)
   portraits(party)
 }
 function main(message='Choose an action'){
   menu(message,{
     Fight:()=>menu(species(wild).types.join('/')+' foe · '+name(party[0])+' '+party[0].hp+'/'+max(party[0])+' HP',Object.fromEntries([...movesAt(species(party[0]),party[0].level).map((m,i)=>[m,()=>attack(i)]),['Potion × '+wallet.potions,()=>potion(true)],['Back',()=>main()]]),()=>main()),
     ...(duel?{'Potion':()=>potion(true)}:{['Capture '+Math.round(chance()*100)+'%']:capture}),
     Party:()=>team(true),
     Flee:()=>finish('You escaped safely.')
   })
 }
 function reward(flag:string){
   if(flags.has(flag))return false
   flags.add(flag)
   if(flag==='homecoming')wallet.coins+=500
   if(flag==='sunfall'){wallet.coins+=150;wallet.prisms+=5}
   if(flag==='license')wallet.coins+=120
   if(flag==='forge'||flag==='chest')wallet.prisms+=3
   if(flag==='cache')wallet.potions+=2
   if(flag==="beacon")wallet.prisms+=5
   if(flag==="fern")wallet.coins+=100
   save()
   return true
 }
 function challenge(kind:string){
   duel=kind
   status.clear()
   lineup=[];round=0
   panel.classList.remove('desert')
   panel.classList.toggle('vault',kind==='sphinx')
   if(kind==='undertow'){
     panel.classList.remove('team','underground','volcano')
     panel.classList.add('shore')
     lineup=[create(156,21),create(246,24)]
     wild=lineup[0]
     panel.hidden=false
     render();main('The mill gate opens. Abyssquid drags the chain taut!')
     return
   }
   if(kind==='sphinx'){
     panel.classList.remove('shore','underground','volcano','team')
     wild=create(68,18)
     panel.hidden=false
     render();main('Aurephinx spreads its wings!')
     return
   }
   const contender=[...contenders,...solarTeam].find(c=>c.key===kind)
   if(contender){
     panel.classList.remove('volcano','underground','team')
     panel.classList.toggle('shore',!solarTeam.includes(contender))
     panel.classList.toggle('desert',solarTeam.includes(contender))
     lineup=contender.openers.map((id,i)=>create(id,contender.level-3+i))
     lineup.push(create(contender.id,contender.level))
     wild=lineup[0]
     panel.hidden=false
     render();main(contender.trainer+' sends out '+name(wild)+'!')
     return
   }
   panel.classList.remove('shore')
   const hot=kind==='vale'||kind==='sentinel'
   panel.classList.toggle('volcano',hot)
   wild=kind==='vale'?create(20,9):kind==='sentinel'?create(24,13):kind==='trainer'?create(16,4):create(18,7)
   panel.classList.remove('team')
   panel.classList.add('underground')
   panel.hidden=false
   render();main(kind==='vale'?'Vale sends out Noctveil!':kind==='sentinel'?'Geodread wakes!':kind==='trainer'?'Mara sends out Rivolt!':'Guardian Ferrivore charges!')
 }
 function step(cave=false,hot=false,coast=false,fishing=false,desert=false,vault=false){
   if(!fishing&&cooldown>0){cooldown--;return}
   if(!fishing&&Math.random()>.27)return
   lineup=[];round=0
   duel=""
   panel.classList.toggle("underground",cave)
   panel.classList.toggle('volcano',hot)
   status.clear()
   panel.classList.toggle('shore',coast)
   panel.classList.toggle('desert',desert)
   panel.classList.toggle('vault',vault)
   const pool=vault?habitats.vault:desert?habitats.desert:fishing?habitats.fishing:coast?habitats.coast:hot?habitats.caldera:cave?habitats.depths:habitats.grove
   wild=create(pool[Math.floor(Math.random()*pool.length)],(vault?14:desert?12:fishing?8:coast?6:hot?7:2)+Math.floor(Math.random()*4))
   panel.classList.remove('team')
   panel.hidden=false
   render();main('Wild '+name(wild)+' appeared!')
 }
 return {registered,flags,reward,challenge,party,box,shop,start,team,heal,step,key,get active(){return !panel.hidden}}
}
