import {follow} from './layers'
import {journal,atBridge} from './story'
import {Walker,isDirection} from './walking'
import {setupAtlas} from './atlas'
import {nextContender} from './arena'
import {cindercrest} from './cinder'
import {cavern} from './cave'
import {slots} from "./saves"
slots()
import {battles} from "./battle"
import {fieldGuide} from "./book"
let guide:ReturnType<typeof fieldGuide>
import {appendCoast,connect,tile} from "./grid"
import {interactions,interior,nearby} from "./rooms"
import {buildWorld} from './world'
import {bind,showPad,paused,down,heading} from './controller'
import Phaser from 'phaser'
import '@fontsource/press-start-2p/latin.css'
import './style.css'

const el=(id:string)=>document.getElementById(id)!
let audio:AudioContext|undefined
function chime(){
  if(!audio)return
  const ctx=audio
  ;[392,493.88,587.33].forEach((hz,i)=>{
    const tone=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+i*.075
    tone.frequency.value=hz
    gain.gain.setValueAtTime(.05,t)
    gain.gain.exponentialRampToValueAtTime(.0001,t+.6)
    tone.connect(gain).connect(ctx.destination)
    tone.start(t)
    tone.stop(t+.61)
  })
}
el('sound').onclick=()=>{
  if(audio){void audio.close();audio=undefined}
  else {audio=new AudioContext();chime()}
  el('sound').setAttribute('aria-pressed',String(!!audio))
}
function explore(active:boolean){
  if(!el("battle").hidden)return
  if(active&&el("start").hasAttribute("disabled"))return
  el('title').hidden=active
  el('back').hidden=!active
  showPad(active)
  if(active&&!guide.chosen)guide.open()
  if(!active)el("book").hidden=true
  chime()
}
el('start').onclick=()=>explore(true)
el('back').onclick=()=>explore(false)
window.addEventListener('keydown',e=>{
  if(e.key==='Escape')explore(false)
  if(!el('title').hidden&&e.key==='Enter'&&document.activeElement===document.body)explore(true)
})

// Warm just the current region. CSS carries a matching preview for slow or failed requests.
const backdrop=new Image()
backdrop.fetchPriority='low'
function prepareBackdrop(name:string){
  if(backdrop.dataset.region===name)return
  backdrop.dataset.region=name
  backdrop.src='./art/'+name+'.webp'
  void backdrop.decode().catch(()=>{ /* CSS can retry when the encounter starts. */ })
}

class Valley extends Phaser.Scene {
  preload(){
    this.load.spritesheet('villagers','./art/villagers.webp',{frameWidth:96,frameHeight:96})
    this.load.json('atlas','./maps/world.json')
    this.load.image('traveler','./art/traveler.webp')
    this.load.json('echo','./maps/echo.json')
    this.load.image('solara','./art/solara.webp')
    this.load.image('vault','./art/vault.webp')
    this.load.json('vault','./maps/vault.json')
    this.load.json('sunfall','./maps/sunfall.json')
    for(const key of ['dunes','relics'])this.load.image(key,'./art/'+key+'.webp')
    this.load.json('region','./maps/cindercrest.json')
    this.load.image('ash','./art/ash.webp')
    this.load.image('cave','./art/cave.webp')
    this.load.json('map','./maps/bramblevale.json')
    this.load.json("species","./data/monsters.json")
    this.load.image("front","./art/guardians.webp")
    this.load.json('south','./maps/saltwick.json')
    this.load.image('arena','./art/arena.webp')
    this.load.image('coast','./art/coast.webp')
    this.load.json("north" ,"./maps/route1.json")
    this.load.json("rooms","./maps/rooms.json")
    this.load.atlas('village','./art/village.webp','./art/village.json')
    for(const key of ['sunset','people','terraces','ground','banks','details',"inside","forest"])
      this.load.image(key,'./art/'+key+'.webp')
  }
  create(){
    // Quarter tiles can be an odd number of pixels wide. Keep their half-pixel
    // centers intact. The world offset and quarter-tile edges already snap to pixels.
    this.cameras.main.setRoundPixels(false)
    const guardians=this.textures.get("front")
    ;[17,23,67].forEach((frame,i)=>guardians.add(frame,0,i*96,0,96,96))
    // The source sheets have uneven gutters. Use each pose's own baseline.
    const people=this.textures.get('people')
    const traveler=this.textures.get('traveler')
    for(let n=0;n<12;n++){
      const x=[182,484,782,1084][n%4]
      const baseline=[302,297,302,297,611,603,611,603,900,900,900,900][n]
      traveler.add(n,0,x-106,baseline-296,212,296)
    }
    for(let n=0;n<4;n++)traveler.add(12+n,0,[22,327,631,938][n],951,304,270)
    for(let i=0;i<16;i++){
      const col=i%4,row=Math.floor(i/4)
      const cx=[185,483,779,1075][col]
      const bottom=[291,604,898,1240][row]
      const width=row===3?282:220
      const height=row===3?329:290
      people.add(i,0,cx-width/2,bottom-height,width,height)
    }
    const village=this.cache.json.get("map"),north=this.cache.json.get("north")
    const {map,offset,inGrass}=connect(village,north)
    const south=this.cache.json.get('south')
    const coast=appendCoast(map,south)
    const zone=el("zone")
    const {world,hero:outside,clear:walk,width,height,reset,animate,terrain}=buildWorld(this,map)
    const battle=battles(this.cache.json.get("species"),chime,()=>{room.leave();cave.leave();walker.raised=false;reset()})
    const echo=cavern(this,this.cache.json.get("echo"),battle.flags)
    const cinder=cindercrest(this,this.cache.json.get("region"),battle.flags)
    const desert=cindercrest(this,this.cache.json.get('sunfall'),battle.flags,true)
    const vault=cindercrest(this,this.cache.json.get('vault'),battle.flags,true)
    let cave=echo
    guide=fieldGuide(this.cache.json.get("species"),chime,battle)
    const room=interior(this,battle.flags)
    const targets=interactions(this.cache.json.get("map"),this.cache.json.get("rooms"))
    for(const a of targets)a.y+=offset
    for(const [kind,x,row] of south.objects){
      if(kind==='arena'||kind==='lodge'||kind==='fish'){
        const room=this.cache.json.get('rooms')[kind]
        targets.push({room,x,y:coast.start+row+1,label:'Enter '+room.name})
      }
      const label:Record<string,string>={beacon:'Lighthouse keeper',sign:'Route 2'}
      if(label[kind])targets.push({x,y:coast.start+row,label:label[kind],kind})
    }
    for(const y of [13,14])targets.push({x:1,y:y+offset,label:'West pass · Sunfall',kind:'west'})
    for(const y of [13,14])targets.push({x:43,y:y+offset,label:"East pass · Cindercrest",kind:"east"})
    for(const [kind,x,y] of north.objects){
      if(kind==="sign")targets.push({x,y,label:"Trail sign",lines:["Echo Cave lies north, under the high bridge.","Climb the stone stairs on either side. Walk south off a grassy ledge to hop down."]})
      if(kind==="rune")targets.push({x,y,label:"Whisper stone",lines:["The stone hums three notes. A faint whistle answers from the north."]})
      if(kind==="cave")targets.push({x,y:y+1,label:"Enter Echo Cave",kind:"enter"})
    }
    const speech=el("speech")
    const bridge=map.objects.find(([kind])=>kind==='bridge')
    const bridgeTarget=()=>{
      if(!bridge||!atBridge(battle.flags))return
      const x=Math.floor(outside.x/tile),y=Math.floor(outside.y/tile)
      if(Math.abs(x-bridge[1])<=2&&[bridge[2],bridge[2]+1].includes(y))
        return {x,y,label:'Play the whistle',kind:'whistle'}
    }
    let lastArea='',areaTime=0
    el('settings').addEventListener('openJournal',()=>{
      const entry=journal(battle.flags)
      el('chapter').textContent=entry.name
      el('objective').textContent=entry.text
      el('totals').textContent=battle.registered.size+' / 250 species · '+['wave','sun'].filter(k=>battle.flags.has(k)).length+' / 2 badges'
    })
    el('menuParty').onclick=()=>{el('resume').click();battle.team()}
    el('menuGuide').onclick=()=>{el('resume').click();guide.open()}
    let lines:string[]=[], speaker=""
    let cast=0
    function shoreline(){
      const x=Math.floor(outside.x/tile),y=Math.floor(outside.y/tile)
      if(y<coast.start+south.townRow)return
      if([[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>map.terrain[y+dy]?.[x+dx]==='w'))
        return {kind:'cast',label:'Cast a line',x,y}
    }
    setupAtlas(this.cache.json.get('atlas'),()=>{
      if(vault.active)return 3
      if(desert.active)return desert.actor.x/tile>=27?5:3
      if(cinder.active)return 2
      if(echo.active)return 0
      if(room.active&&room.solar)return 5
      const row=Math.floor(outside.y/tile)
      return row<offset?1:row<coast.start?4:row<coast.start+south.townRow?6:7
    })
    const cache=north.objects.find(([kind]:[string])=>kind==='supplies')
    const cacheTarget=()=>cache&&walker.raised?nearby([{kind:'supplies',x:cache[1],y:cache[2],label:'Trail supplies'}],outside):undefined
    const target=():ReturnType<typeof nearby>=>cave.active?nearby(cave.targets,cave.actor):room.active?nearby(room.targets,room.actor):cacheTarget()??bridgeTarget()??nearby(targets,outside)??shoreline()
    const sky=this.add.image(0,0,'sunset')
    const exhibits=['home','clinic','mill','shop','bakery','oak','pine','berries','flowers']
    const sample=this.add.image(0,0,'village','home').setVisible(false)
    const caption=el('caption')
    const names=['Cottage','Apothecary','West Mill','Market','Bakery','Oak','Pine','Berries','Wildflowers','Grass','Trail','Cobbles','Water','Shoreline']
    let inspecting=false,index=0,face=0,clock=0
    const inspect=(open:boolean)=>{
      inspecting=open
      caption.hidden=!open
      caption.textContent=names[index]
      sample.setVisible(open)
      world.setAlpha(open?.32:1)
      room.layer.setAlpha(open?.32:1)
      cave.layer.setAlpha(open?.32:1)
    }
    const walker=new Walker()
    let interactOnArrival=false
    const act=(key:string)=>{

      if(battle.active){battle.key(key);return}
      if(guide.active){guide.key(key);return}
      if(cast){
        if(key==='B')cast=0
        else if(key==='A'){
          if(cast>0)lines=['Too soon! The line came back empty.']
          else battle.step(false,false,true,true)
          cast=0
        }
        return
      }
      if(lines.length){
        if(key==="A"){lines.shift();if(!lines.length&&speaker==="Finn")battle.shop("Pip","Saltwick · Fish market");if(!lines.length&&["Pip","Bram"].includes(speaker))battle.shop(speaker)}
        if(key==="B")lines=[]
        return
      }
      if(isDirection(key)){
        if(!inspecting)walker.tap(key)
        return
      }
      if(key==="A"&&walker.moving){interactOnArrival=true;return}
      if(key==="A"){
        const a=target()
        if(inspecting)inspect(false)
        else if(a?.kind){
          const kind=a.kind
          speaker=a.label
          if(kind==='supplies')lines=[battle.reward('supplies')?'You found three capture prisms!':'The supply barrel is empty.']
          if(kind==='whistle'){
            if(!battle.flags.has('answer')){
              battle.reward('answer')
              speaker='West Mill'
              lines=['Three notes. A fourth comes from below the boards.', '“Fern? It’s Orrin! I followed the channel from Sunfall. I’m trapped under the wheel!”','Play again when you’re ready to open the gate.']
            }else battle.challenge('undertow')
          }
          if(kind==='enter'||kind==='east'){cave=kind==='east'?cinder:echo;cave.enter();face=4}
          if(kind==='west'){cave=desert;cave.enter();face=4}
          if(kind==='gate'){cave.leave();face=8;outside.setFlipX(false)}
          if(kind==='dawn'||kind==='dusk'){
            battle.reward(kind)
            lines=[battle.flags.has('dawn')&&battle.flags.has('dusk')?'Both pillars glow. Return to the temple.':
              kind==='dawn'?'Dawn stirs. Wake the eastern pillar.':'Dusk stirs. Wake the western pillar.']
          }
          if(kind==='temple'){
            if(battle.flags.has('sunfall')){
              desert.leave();cave=vault;vault.enter();face=4
              lines=['The temple is quiet. Two seals guard the northern vault.']
            }else if(!battle.flags.has('dawn')||!battle.flags.has('dusk'))lines=['Wake the two pillars beside the temple to break the storm.']
            else if(battle.reward('sunfall'))lines=['The storm fades. You find 150 gold and 5 prisms. Press A here to enter.']
          }
          if(kind==='stairs'){vault.leave();cave=desert;desert.enter([13,7]);face=0}
          if(kind==='horizon')lines=['I rise in the east and cast the first shadow. Touch my image.']
          if(kind==='eclipse')lines=['I cross the sun and turn noon into night. Touch my image.']
          if(['sun1','moon1','sun2','moon2'].includes(kind)){
            const seal=kind.endsWith('1')?'horizon':'eclipse'
            if(battle.flags.has(seal))lines=['The passage is open.']
            else if(kind==='sun1'||kind==='moon2'){
              battle.reward(seal)
              lines=['The seal crumbles. The path north is open.']
            }else lines=['The stone stays cold. Read the seal to the north.']
          }
          if(kind==='sphinx')battle.challenge(kind)
          if(kind==='pass'){cave.leave();face=8;outside.setFlipX(true)}
          if(kind==='sign')lines=['Saltwick lies south. Search the grass for three tide creatures.']
          if(kind==='rest'){battle.heal();lines=['Everyone is rested. The Sun Arena is east of the inn.']}
          if(kind==='bazaar')battle.shop('Pip','Solara Bazaar')
          if(kind==='colosseum'){
            desert.leave();room.enter(this.cache.json.get('rooms').solar);face=4
          }
          if(kind==='solar'){
            const c=nextContender(battle.flags,true)
            if(c)battle.challenge(c.key)
            else lines=['The Sun Badge is yours. Solflare has chosen you.']
          }
          if(kind==='tide'){
            const c=nextContender(battle.flags)
            if(c)battle.challenge(c.key)
            else lines=['The Wave Badge is yours. Orcrown will follow you beyond these waters.']
          }
          if(kind==='cast'){speaker='Fishing';cast=900+Math.random()*1800}
          if(kind==='beacon'){
            const caught=new Set([...battle.party,...battle.box].map(m=>m.id))
            const missing=[51,52,53].filter(id=>!caught.has(id))
            lines=[battle.flags.has('beacon')?'The tide survey is complete. Thank you!':missing.length?
              'Tide survey · Bring '+missing.map(id=>this.cache.json.get('species')[id-1].name).join(', ')+'. Check Route 2.':
              'All three recorded! Take five prisms for your trouble.']
            if(!missing.length)battle.reward('beacon')
          }
          if(kind==='inn'){battle.heal();lines=['Your monsters rested by the stove. Everyone is at full health.']}
          if(kind==='clinic')battle.shop('Pip')
          if(kind==='forge')lines=[battle.reward('forge')?'The foreman left you three prisms. Find him beside the east road.':'The glowing fields north of town are full of wild monsters.']
          if(kind==='miner'){
            if(battle.flags.has('sentinel'))lines=[battle.reward('license')?'Orrin’s name is in the ferry ledger! Take your Cinder licence and 120 gold.':'The furnaces are running again, thanks to you.']
            else if(battle.flags.has('vale'))lines=['Head north. Geodread has sealed the upper mine.']
            else battle.challenge('vale')
          }
          if(kind==='sentinel'){
            if(battle.flags.has('vale'))battle.challenge(kind)
            else lines=['Challenge Foreman Vale in town before approaching the mine.']
          }
          if(kind==='arch'){cave.leave();face=0}
          if(kind==='trainer'){
            if(battle.flags.has(kind)){
              battle.heal()
              lines=['Your team is rested. Follow the road north to the guardian.']
            }else battle.challenge(kind)
          }
          if(kind==='boss'){
            if(battle.flags.has('trainer'))battle.challenge(kind)
            else lines=['The guardian blocks your way. Challenge Scout Mara to the south.']
          }
          if(kind==='chest'||kind==='cache'){
            lines=[battle.reward(kind)?kind==='chest'?'Found three capture prisms!':'Two potions hidden beneath the caps!':'Nothing else here.']
          }
          if(kind==='rune')lines=['Three notes ring out. Something whistles back from the northern wall.']
        }
        else if(a?.label==='Fern'&&battle.flags.has('undertow')){
          speaker='Hearth Cottage'
          lines=battle.reward('homecoming')?[
            'Fern takes the whistle. “I heard you every night. Why couldn’t you hear me?”',
            'Orrin turns it over. “I could. That’s why I kept blowing.”',
            'Outside, the wheel turns for the first time since winter.',
            'Fern slips the whistle back into your hand. “Next time, just knock.”',
            'Three notes · Complete. The millers left you 500 gold.'
          ]:['Fern: “Four notes means come home. That was his idea.”']
        }
        else if(a?.label==='Fern'&&battle.flags.has('boss')){
          speaker='Fern'
          lines=battle.reward('fern')?['That dent in the whistle… My brother carved it to sound like a Rivolt.','Cindercrest wax! Ask Vale in the east about it. Here’s 100 gold.']:['If you hear those three notes again, follow them.']
        }
        else if(a?.room){room.enter(a.room);face=4}
        else if(a?.exit){if(room.solar)desert.resume();room.leave();face=0}
        else if(a?.lines){lines=[...a.lines];speaker=a.label;if(speaker==="Mira")battle.heal();if(speaker==="Nessa"){battle.heal();lines.unshift("Your party is fully healed.")}}
      }
      if(key==='L'||key==='R'){
        index=Phaser.Math.Wrap(index+(key==='R'?1:-1),0,names.length)
        inspect(true)
      }
      if(key==='Select'){inspect(false);guide.open()}
      if(key==='B'&&inspecting)inspect(false)
      if(!key.startsWith('Arrow')&&['A','L','R','Select'].includes(key))chime()
    }
    bind(act)
    const resize=()=>{
      const {clientWidth:w,clientHeight:h}=el('game')
      if(!w||!h)return
      this.scale.resize(w,h)
      room.layout(w,h)
      this.scale.updateBounds()
      sky.setPosition(w/2,h/2).setScale(Math.max(w/1672,h/941))
      follow(world,outside,w,h,width/tile,height/tile)
      sample.setPosition(w/2,h/2)
    }
    resize()
    el("start").removeAttribute("disabled")
    el("start").textContent="▶ START"
    const observer=new ResizeObserver(resize)
    observer.observe(el('game'))
    this.events.once('shutdown',()=>observer.disconnect())
    this.events.on('update',(_:number,delta:number)=>{
      const playing=!!el('title').hidden
      if(battle.active){speech.hidden=true;zone.hidden=true;return}
      if(guide.active){speech.hidden=true;zone.hidden=true;return}
      sky.setVisible(!playing)
      world.setVisible(playing&&!room.active&&!cave.active)
      cave.layer.setVisible(playing&&cave.active)
      room.layer.setVisible(playing&&room.active)
      const hero=cave.active?cave.actor:room.active?room.actor:outside
      const clear=cave.active?cave.clear:room.active?room.clear:walk
      for(const [i,[,x,y]] of map.npcs.entries()){
        targets[i].x=x
        targets[i].y=y
      }
      const hint=target()
      if(cast&&!paused()){
        const waiting=cast>0
        cast-=Math.min(delta,100)
        if(waiting&&cast<=0){cast=-1;chime()}
        if(cast < -2400){cast=0;lines=['It slipped away. Try another cast.']}
      }
      const message=cast?(cast>0?'Waiting for a bite…  B Cancel':'A  Bite! Reel in!'):lines.length?speaker+"  ·  A ▶\n"+lines[0]:hint?"A  "+hint.label:""
      speech.classList.toggle('dialogue',lines.length>0)
      speech.hidden=!playing||paused()||inspecting||!message
      const tx=Math.floor(hero.x/tile),ty=Math.floor(hero.y/tile)
      if(playing&&!room.active)prepareBackdrop(vault.active?'sanctum':desert.active?'sunfall':
        cinder.active?'caldera':echo.active?'cavern':(ty>=coast.start||atBridge(battle.flags)&&ty>=offset)?'shore':'clearing')
      el('game').classList.toggle('dust',playing&&desert.active&&tx<27&&!battle.flags.has('sunfall')&&!paused())
      el('game').classList.toggle('rain',playing&&!paused()&&!room.active&&!cave.active&&ty<offset)
      const title=room.active?room.name:vault.active?(battle.flags.has('sphinx')?'Sunfall · Vault cleared':ty<9?'Guardian chamber':ty<17?'Eclipse hall':'Horizon hall'):
        desert.active?(tx>=27?'Solara · Sun Arena':battle.flags.has('sunfall')?'Sunfall · Quiet dunes':'Sunfall · Sandstorm'):
        cinder.active?(ty>13?'Cindercrest · Hearthgate':battle.flags.has('sentinel')&&!battle.flags.has('license')?'Caldera · Return to Vale':'Caldera · Upper mine'):
        echo.active?(battle.flags.has('boss')?(battle.flags.has('fern')?'Echo Cave':'Return to Fern · Cottage'):battle.flags.has('trainer')?'North · Ferrivore':'Echo Cave · Find Mara'):ty<offset?(walker.raised?'Whisperwood · High Walk':inGrass(tx,ty)?'Route 1 · Tall grass':north.name):ty<coast.start?'Bramblevale':
        ty>=coast.start+south.townRow?'Saltwick · Lantern Bay':'Route 2 · Tideway'
      if(!playing)lastArea=''
      else if(title!==lastArea){
        lastArea=title
        areaTime=2800
        zone.textContent=title
      }
      zone.hidden=!playing||paused()||inspecting||!!message||areaTime<=0
      if(!zone.hidden)areaTime-=delta
      if(speech.textContent!==message)speech.textContent=message
      if(!playing||paused()){walker.clearInput();interactOnArrival=false}
      if(!playing){lines=[];if(inspecting)inspect(false);return}
      if(!paused()&&!lines.length&&!cast){
        clock+=delta
        if(inspecting){
          if(index<exhibits.length)sample.setTexture("village",exhibits[index])
          else if(index===11)sample.setTexture("ground",66)
          else if(index<13)sample.setTexture("banks","preview"+(index-9))
          else sample.setTexture('banks','pond')
          sample.setScale(this.scale.height*.44/sample.width)
        }else{
          const {facing,frame,arrived}=walker.advance(hero,tile,clear,heading(),down('B'),delta,
            face===4?'Up':face===0?'Down':hero.flipX?'Left':'Right',hero===outside?terrain.step:undefined)
          if(facing){
            face=facing==='Up'?4:facing==='Down'?0:8
            hero.setFlipX(facing==='Left')
          }
          hero.setFrame(face+frame)
          if(arrived){
            const nx=Math.floor(hero.x/tile),ny=Math.floor(hero.y/tile)
            if(!room.active&&(cave.active?cave.gravel(nx,ny):inGrass(nx,ny)||coast.wild(nx,ny))){
              battle.step(cave.active,cinder.active,!cave.active&&ny>=coast.start,false,desert.active,vault.active)
            }
            if(battle.active||interactOnArrival)walker.clearInput()
            if(interactOnArrival&&!battle.active)act('A')
            interactOnArrival=false
          }
        }
      }
      const {width:w,height:h}=this.scale
      if(cave.active){cave.layout(w,h);return}
      if(room.active){room.sort();return}
      follow(world,hero,w,h,width/tile,height/tile)
      animate(clock,paused()||lines.length||inspecting?0:delta,walker.raised,walker.lift)
    })
  }
}
new Phaser.Game({backgroundColor:"#19142e",type:Phaser.AUTO,parent:'game',width:480,height:270,pixelArt:true,
  scale:{mode:Phaser.Scale.NONE},audio:{noAudio:true},scene:Valley})
