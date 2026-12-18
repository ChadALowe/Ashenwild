import {individual,nature,stats,type Individual} from './individual'
import {milestones,syllabus,unlocked} from './combat'
import {techniques,physical,traitId,traitLabels,first,catchChance,chooseResponse} from './combat'
import {clues} from './story'
import {spritePosition} from './sprites'
import {contenders,solarTeam} from './arena'
import {movesAt,element,ailments,multiplier,habitats} from './combat'
import {saveKey,read} from './saves'
import type {Species} from './book'
type Member=Individual & {equipped?:string[],legacy?:string[],pp?:Record<string,number>,partner?:boolean,id:number,level:number,hp:number,xp:number}
const get=(id:string)=>document.getElementById(id)!
export function battles(db:Species[],sound:()=>void,returnHome:()=>void){
 const panel=get('battle'),actions=get('actions'),log=get('log')
 const species=(m:Member)=>db[m.id-1]
 const name=(m:Member)=>species(m).name+(m.prism?' ★':'')
 const attributes=(m:Member)=>stats(species(m),m)
 const loadout=(m:Member)=>{
   const defaults=movesAt(species(m),m.level)
   return [...new Set([...m.equipped??[],...defaults])].slice(0,defaults.length)
 }
 const library=(m:Member)=>[...new Set([...unlocked(species(m),m.level),...m.legacy??[]])]
 const max=(m:Member)=>10+2*m.level+Math.floor(attributes(m).hp/5)
 const need=(m:Member)=>m.level*6
 const create=(id:number,level:number,wild=false)=>{
   const m={id,level,hp:0,xp:0,...individual(wild)}
   m.hp=max(m)
   return m
 }
 const status=new Map<Member,string>()
 const party:Member[]=[]
 const participants=new Set<Member>()
 let attempts=0
 const trait=(m:Member)=>traitId(species(m).ability)
 const speed=(m:Member)=>(attributes(m).speed+m.level*2)*(trait(m)==='swift'?1.2:1)*(status.get(m)==='Chill'?.6:1)
 const pp=(m:Member,move:string)=>m.pp?.[move]??techniques[move][2]
 function available(m:Member){
   const moves=loadout(m)
   return moves.some(move=>pp(m,move)>0)?moves:['Desperation']
 }
 function resetFight(){
   status.clear()
   participants.clear()
   participants.add(party[0])
   attempts=0
 }
 function rest(m:Member){m.hp=max(m);delete m.pp}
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
   const valid=(m:Member)=>{
     if(!m||!species(m)||!(m.level>=1&&m.level<=100&&m.xp>=0))return false
     if(!Number.isInteger(m.seed)){
       const full=m.hp===10+2*m.level+Math.floor(species(m).stats.hp/5)
       Object.assign(m,individual())
       if(full)m.hp=max(m)
     }
     if(m.equipped&&(!Array.isArray(m.equipped)||m.equipped.length>4||new Set(m.equipped).size!==4||
       !m.equipped.every(move=>library(m).includes(move))))delete m.equipped
     return m.hp>=0&&m.hp<=max(m)
   }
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
   get(art).classList.toggle('prism',m.prism)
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
   get('commands').scrollTop=0
   choices=options;cancel=back;cursor=0
   actions.replaceChildren()
   for(const [label,fn] of Object.entries(options)){
     const b=document.createElement('button')
     b.textContent=label
     if(element[label]){
       const lead=party[0]
       const {bonus,loss,canApply,accuracy}=forecast(lead,wild,label)
       const low=loss(0,false),high=loss(1,!!canApply)
       const range=low===high?String(low):low+'–'+high
       const [power,,limit,priority]=techniques[label]
       b.dataset.detail=element[label]+(bonus>1?' ↑':bonus<1?' ↓':'')+' · '+range+' HP'
       b.dataset.cost=(limit?pp(lead,label)+'/'+limit+' PP':'Free')+' · '+accuracy+'%'+(priority?' ↑':'')
       b.title=power+' power · '+(physical.has(label)?'Physical':'Special')+' · '+b.dataset.cost
       if(limit&&!pp(lead,label))b.classList.add('spent')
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
 function forecast(a:Member,b:Member,move:string){
   const [strength,aim]=techniques[move]
   const accuracy=Math.min(100,aim+(trait(a)==='precise'?10:0))
   const power=attributes(a)[physical.has(move)?'attack':'specialAttack']
   const guard=attributes(b)[physical.has(move)?'defence':'specialDefence']
   const bonus=multiplier(move,species(b))
   const type=element[move],condition=ailments[type]
   const penalty=status.get(a)==='Chill'?.65:status.get(a)==='Burn'?.8:1
   const canApply=condition&&trait(b)!=='immune'&&!status.has(b)&&!species(b).types.includes(type)
   const boost=trait(a)==='affinity'&&species(a).types.includes(type)?1.1:
     trait(a)==='rally'&&a.hp*2<max(a)?1.25:1
   const defense=trait(b)==='guard'?.9:1
   function loss(roll:number,inflict:boolean,critical=false){
     const tick=status.get(b)==='Poison'||(inflict&&condition==='Poison')?Math.ceil(max(b)/10):0
     const damage=Math.max(1,Math.round((2+a.level*.65+power/14-guard/18+roll*2)*(0.5+strength/110)*bonus*penalty*boost*defense*(critical?1.5:1)))
     return Math.min(b.hp,damage+tick)
   }
   return {accuracy,bonus,type,condition,canApply,loss}
 }
 async function strike(player:boolean,move:string){
   const a=player?party[0]:wild,b=player?wild:party[0]
   const {accuracy,bonus,type,condition,canApply,loss}=forecast(a,b,move)
   if(techniques[move][2]){
     a.pp??={}
     a.pp[move]=pp(a,move)-1
   }
   if(Math.random()*100>=accuracy){
     menu(name(a)+' missed with '+move+'!',{})
     await wait(750)
     return
   }
   const critical=Math.random()>=1-(trait(a)==='keen'?1/8:1/16)
   const inflict=!!canApply&&Math.random()<.3
   const amount=loss(Math.random(),inflict,critical)
   if(move==='Soul Drain')a.hp=Math.min(max(a),a.hp+Math.ceil(amount/2))
   if(inflict)status.set(b,condition)
   const tick=status.get(b)==='Poison'
   const note=bonus>1?' · Effective':bonus<1?' · Resisted':''
   menu(name(a)+' used '+move+'! −'+amount+' HP'+(critical?' · Critical!':'')+note+(tick?' · Poison':inflict?' · '+condition:''),{})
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
 function award(m:Member,xp:number){
   const before=m.level
   if(m.level<100)m.xp+=xp
   while(m.level<100&&m.xp>=need(m)){
     m.xp-=need(m);m.level++;m.hp=max(m)
   }
   const evo=species(m).evolution,old=name(m)
   let result=before<m.level?old+' Lv '+m.level:''
   if(evo&&m.level>=evo.level){
     m.legacy=library(m)
     m.id=evo.id;m.hp=max(m)
     result=old+' evolved into '+name(m)+'!'
   }
   const learned=loadout(m).slice(movesAt(species(m),before).length)
   const choices=syllabus(species(m)).filter((_,i)=>before<milestones[i]&&m.level>=milestones[i])
   return result+(learned.length?' Learned '+learned.join(', ')+'!':'')+
     (choices.length?' Train '+choices.join(', ')+' in Party.':'')
 }
 function recruit(){
   const member={...wild}
   rest(member)
   const destination=party.length>=6?box:party
   destination.push(member)
 }
 function win(){
   const eligible=[...participants].filter(m=>m.hp&&m.level<100)
   const total=(lineup.length?lineup:[wild]).reduce((sum,m)=>sum+m.level*4+4,0)
   const xp=eligible.length?Math.floor(total/eligible.length):0
   const growth=eligible.map(m=>award(m,xp)).filter(Boolean).join(' · ')
   const gold=wild.level*4+6
   wallet.coins+=gold
   let result=name(party[0])+' won!'
   const contender=[...contenders,...solarTeam].find(c=>c.key===duel)
   if(contender&&!flags.has(duel)){
     flags.add(duel)
     party.forEach(rest)
     result=contender.trainer+' defeated! Team rested. Next challenger ready.'
     if(duel==='wave'||duel==='sun'){
       const full=party.length>=6
       recruit()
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
     recruit()
     result='Aurephinx joined '+(full?'storage':'your party')+'!'
   }
   if(duel==='sentinel'){
     flags.add('sentinel')
     const full=party.length>=6
     recruit()
     result='Geodread joined '+(full?'storage':'you')+'! Return to Vale.'
   }
   if(duel==='trainer'){
     flags.add('trainer');wallet.potions+=2
     result='Mara yields! +2 potions. Challenge Ferrivore.'
   }
   if(duel==='boss'){
     flags.add('boss')
     const full=party.length>=6
     recruit()
     result='Ferrivore joined '+(full?'storage':'you')+'! Take the whistle to Fern.'
   }
   if(duel==='undertow'){
     flags.add('undertow')
     result='The chain falls free. Orrin climbs out! Meet Fern at Hearth Cottage.'
   }
   if(clues[duel])result+=' '+clues[duel]
   finish(result+' +'+xp+' XP'+(eligible.length>1?' each':'')+' · +'+gold+'g'+(growth?' · '+growth:''))
 }
 function swap(i:number){[party[0],party[i]]=[party[i],party[0]]}
 function opponent(){
   const moves=available(wild).filter(m=>!techniques[m][2]||pp(wild,m)>0)
   const index=duel?chooseResponse(moves.map(m=>{
     const hit=forecast(wild,party[0],m)
     return {minimum:hit.accuracy===100?hit.loss(0,false):0,expected:hit.loss(.5,false)*hit.accuracy/100,ailment:!!hit.canApply}
   }),party[0].hp):Math.floor(Math.random()*moves.length)
   return moves[index]
 }
 async function respond(){
   participants.add(party[0])
   await strike(false,opponent())
   endTurn()
 }
 function endTurn(){
   let message='Choose an action'
   if(!party[0].hp){
     const next=party.findIndex(m=>m.hp>0)
     if(next<0){
       heal();returnHome()
       finish('Party fainted. Recovered in Bramblevale.')
       return
     }
     swap(next);participants.add(party[0]);message='Go, '+name(party[0])+'!'
   }
   render();save();busy=false;main(message)
 }
 async function attack(move:string){
   if(techniques[move][2]&&!pp(party[0],move)){log.textContent='Out of PP · Pick another move';return}
   busy=true
   const counter=opponent()
   const playerFirst=first(speed(party[0]),speed(wild),move,counter)
   await strike(playerFirst,playerFirst?move:counter)
   if(wild.hp&&party[0].hp)await strike(!playerFirst,playerFirst?counter:move)
   if(wild.hp){endTurn();return}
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
 function chance(){return catchChance(species(wild),wild.hp/max(wild),status.has(wild))}
 function flee(){
   if(duel){menu('Leave without rewards?',{Retreat:()=>finish('You withdrew.'),Back:()=>main()},()=>main());return}
   if(Math.random()<.55*speed(party[0])/speed(wild)+attempts++*.25){finish('You escaped safely.');return}
   busy=true;menu('Escape blocked! Try again for better odds.',{})
   void wait(750).then(respond)
 }
 function heal(){[...party,...box].forEach(rest);save()}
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
     pose.className='memberPose'+(m.prism?' prism':'')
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
 function training(){
   chooseMember('Training · Choose a monster',i=>profile(party[i]),()=>team())
 }
 function profile(m:Member){
   const [personality,,focus]=nature(m)
   const a=attributes(m)
   const next=milestones.findIndex(level=>level>m.level)
   const goal=m.level<10?'Next move · Lv '+(m.level<6?6:10):
     next<0?'All techniques unlocked':'Lv '+milestones[next]+' · '+syllabus(species(m))[next]
   const summary=name(m)+' · Lv '+m.level+' · '+personality+' +'+focus+
     '\nHP '+m.hp+'/'+max(m)+' · ATK '+a.attack+' · DEF '+a.defence+
     '\nSP. ATK '+a.specialAttack+' · SP. DEF '+a.specialDefence+' · SPD '+a.speed+
     '\n'+species(m).ability+' · '+traitLabels[trait(m)]+'\n'+goal+'\n'+(library(m).length>loadout(m).length?'Select a move to replace':'Training starts at Lv 15')
   const actions:Record<string,()=>void>={}
   loadout(m).forEach((move,slot)=>{
     actions[move+' · '+pp(m,move)+' PP']=()=>alternatives(m,slot)
   })
   actions.Back=training
   menu(summary,actions,training)
   const art=document.createElement('span')
   art.className='memberPose profileArt'+(m.prism?' prism':'')
   art.style.backgroundPosition=spritePosition(species(m).frame,db.length)
   log.prepend(art)
 }
 function alternatives(m:Member,slot:number,page=0){
   const back=()=>profile(m)
   const current=loadout(m)
   const options:Record<string,()=>void>={}
   const pool=library(m).filter(move=>!current.includes(move))
   for(const move of pool.slice(page*6,page*6+6)){
     const [power,accuracy]=techniques[move]
     const label=move+' · '+element[move]+'\n'+(physical.has(move)?'ATK ':'SP. ')+power+' · '+accuracy+'% · '+pp(m,move)+' PP'
     options[label]=()=>{
       m.equipped=[...current]
       m.equipped[slot]=move
       save();sound();back()
     }
   }
   if(page)options.Previous=()=>alternatives(m,slot,page-1)
   if(pool.length>(page+1)*6)options.Next=()=>alternatives(m,slot,page+1)
   options.Back=back
   menu(pool.length?'Replace '+current[slot]+' · Choose a technique':'New training choices start at Lv 15.',options,back)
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
     options['Training']=training
   }
   options.Back=back
   menu('Party · '+party.length+'/6 · Choose a lead',options,back)
   portraits(party)
 }
 function main(message='Choose an action'){
   menu(message,{
     Fight:()=>menu(species(wild).types.join('/')+' foe · '+species(party[0]).ability+' '+traitLabels[trait(party[0])],Object.fromEntries([...available(party[0]).map(m=>[m,()=>attack(m)]),['Potion × '+wallet.potions,()=>potion(true)],['Back',()=>main()]]),()=>main()),
     ...(duel?{'Potion':()=>potion(true)}:{['Capture '+Math.round(chance()*100)+'%']:capture}),
     Party:()=>team(true),
     [duel?'Retreat':'Flee']:flee
   })
 }
 function reward(flag:string){
   if(flags.has(flag))return false
   flags.add(flag)
   if(flag==='homecoming')wallet.coins+=500
   if(flag==='sunfall'){wallet.coins+=150;wallet.prisms+=5}
   if(flag==='license')wallet.coins+=120
   if(flag==='supplies'||flag==='forge'||flag==='chest')wallet.prisms+=3
   if(flag==='cache')wallet.potions+=2
   if(flag==="beacon")wallet.prisms+=5
   if(flag==="fern")wallet.coins+=100
   save()
   return true
 }
 function challenge(kind:string){
   duel=kind
   resetFight()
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
   resetFight()
   panel.classList.toggle('shore',coast)
   panel.classList.toggle('desert',desert)
   panel.classList.toggle('vault',vault)
   const pool=vault?habitats.vault:desert?habitats.desert:fishing?habitats.fishing:coast?habitats.coast:hot?habitats.caldera:cave?habitats.depths:habitats.grove
   wild=create(pool[Math.floor(Math.random()*pool.length)],(vault?14:desert?12:fishing?8:coast?6:hot?7:2)+Math.floor(Math.random()*4),true)
   panel.classList.remove('team')
   panel.hidden=false
   render();main('Wild '+name(wild)+' appeared!')
 }
 return {registered,flags,reward,challenge,party,box,shop,start,team,heal,step,key,get active(){return !panel.hidden}}
}
