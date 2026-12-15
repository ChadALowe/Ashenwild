import type {Species} from './book'

export const habitats={
 desert:[63,64,65,69,70,97,110,139,141,163,165,223,225,227,229,231,233],
 vault:[66,67,87,100,116,143,147,171,173,207,235,237,239,241,243,245,249],
 coast:[51,51,52,52,53,57,60,92,107,129,133,153,157,179,185,191,193],
 fishing:[54,55,56,58,61,62,95,123,127,131,151,155,187,189,195,197,247],
 grove:[10,10,12,12,14,11,13,15,25,27,29,31,33,38,1,72,75,77,80,104,119,121,145,149,167,169,175,177,181,183],
 depths:[16,17,17,14,34,36,40,42,47,7,82,90,101,125,137,159,199,201,203,205,209],
 caldera:[19,21,23,19,21,23,20,22,43,45,47,49,4,85,113,135,161,211,213,215,217,219,221]
}
// Each type supplies a pool of techniques and the types it counters.
const chart:Record<string,[string[],string[]]>={
 Fire:[['Ember','Flame Roll','Forge Blast','Wildfire'],['Nature','Ice','Insect','Metal']],
 Nature:[['Leaf Lash','Seed Toss','Bramble Trap','Canopy Crash'],['Water','Earth']],
 Water:[['Splash Jet','Tidal Echo','Undertow','Deluge'],['Fire','Earth']],
 Beast:[['Scratch','Bite','Chirp','Stampede'],['Insect']],
 Earth:[['Mudslide','Quake','Fault Line'],['Fire','Metal','Electric']],
 Metal:[['Iron Claw','Steel Rush','Anvil Drop'],['Ice','Light']],
 Electric:[['Spark','Arc Flash','Thunderclap'],['Water','Metal']],
 Toxic:[['Venom Bite','Acid Rain','Blight'],['Nature','Beast']],
 Spirit:[['Wisp','Soul Drain','Haunting'],['Mind','Beast']],
 Shadow:[['Ambush','Nightfall','Eclipse'],['Spirit','Mind']],
 Insect:[['Needle','Swarm','Hive Fury'],['Nature','Mind']],
 Ice:[['Frost Chirp','Ice Fang','Whiteout'],['Nature','Earth']],
 Mind:[['Pulse','Dream Rift','Mindstorm'],['Toxic','Beast']],
 Light:[['Gleam','Sunbeam','Daybreak'],['Shadow','Spirit']]
}
export const element:Record<string,string>={}
for(const [type,[moves]] of Object.entries(chart))for(const move of moves)element[move]=type
export function movesAt(s:Species,level:number){
 const extra=[...new Set(s.types.flatMap(t=>chart[t][0]))].filter(m=>!s.moves.includes(m))
 return [...s.moves,...extra.slice(-2).slice(0,level>=10?2:level>=6?1:0)]
}
export function multiplier(move:string,target:Species){
 const type=element[move]
 const weak=target.types.some(t=>chart[type][1].includes(t))
 const resist=target.types.some(t=>t===type||chart[t][1].includes(type))
 return weak===resist?1:weak?1.5:0.75
}
export const ailments:Record<string,string>={Fire:'Burn',Toxic:'Poison',Ice:'Chill'}

// Prefer reliable knockouts. Otherwise value inflicting a new condition in a long fight.
export function chooseResponse(moves:{minimum:number,expected:number,ailment:boolean}[],hp:number){
 const scores=moves.map(m=>m.minimum>=hp?Infinity:m.expected+(m.ailment?Math.min(3,hp*.12):0))
 const best=Math.max(...scores)
 const candidates=scores.flatMap((score,i)=>score===best?[i]:[])
 return candidates[Math.floor(Math.random()*candidates.length)]
}

// Power, accuracy, maximum uses, priority. Move order in a learnset is cosmetic.
export const techniques:Record<string,[number,number,number,number]>={
 Ember:[50,100,25,0],'Flame Roll':[64,95,15,0],'Forge Blast':[85,85,8,0],Wildfire:[78,90,10,0],
 'Leaf Lash':[56,100,25,0],'Seed Toss':[45,100,25,1],'Bramble Trap':[68,95,15,0],'Canopy Crash':[90,85,8,0],
 'Splash Jet':[44,100,25,1],'Tidal Echo':[60,100,18,0],Undertow:[70,95,12,0],Deluge:[85,85,8,0],
 Scratch:[48,100,30,0],Bite:[54,100,25,0],Chirp:[40,100,30,1],Stampede:[80,90,10,0],
 Mudslide:[56,100,20,0],Quake:[75,95,12,0],'Fault Line':[90,80,8,0],
 'Iron Claw':[55,100,22,0],'Steel Rush':[46,100,18,1],'Anvil Drop':[85,85,10,0],
 Spark:[50,100,25,0],'Arc Flash':[66,95,15,0],Thunderclap:[80,90,10,0],
 'Venom Bite':[50,100,20,0],'Acid Rain':[62,95,18,0],Blight:[76,90,12,0],
 Wisp:[50,100,25,0],'Soul Drain':[58,95,12,0],Haunting:[75,95,10,0],
 Ambush:[46,100,20,1],Nightfall:[66,95,15,0],Eclipse:[88,85,8,0],
 Needle:[48,100,25,0],Swarm:[65,95,16,0],'Hive Fury':[80,90,10,0],
 'Frost Chirp':[48,100,25,0],'Ice Fang':[60,95,15,0],Whiteout:[80,85,10,0],
 Pulse:[55,100,20,0],'Dream Rift':[68,95,15,0],Mindstorm:[84,85,10,0],
 Gleam:[52,100,25,0],Sunbeam:[68,95,14,0],Daybreak:[80,90,10,0],
 Desperation:[32,100,0,0]
}
element.Desperation='Beast'
export const physical=new Set(['Leaf Lash','Bite','Scratch','Venom Bite','Ambush','Iron Claw','Quake','Bramble Trap','Ice Fang','Steel Rush','Anvil Drop','Stampede','Needle','Flame Roll','Canopy Crash','Desperation'])
// Related abilities share a passive effect. The guide shows the exact bonus.
export const traitLabels={
 guard:'−10% damage taken',
 immune:'Status immunity',
 swift:'+20% speed',
 precise:'+10 accuracy',
 keen:'Double crit rate',
 rally:'+25% power below half HP',
 affinity:'+10% own-type power',
}
export const passive=(ability:string)=>traitLabels[traitId(ability)]
const groups:Record<keyof typeof traitLabels,string[]>={
 guard: ["Rooted","Wax Guard","Storm Coat","Scrap Armour","Spore Coat","Blubber","Coral Guard","Shell Wall","Bloom Shell","Solar Guard","Sunscale","Briar Armor","Snow Pelt","Reef Guard","Coal Hide","Pearl Ward","Iron Shell","Snow Coat","Lava Skin","Warm Fur","Oak Husk","Prism Shell","Cloud Fleece","Gel Coat","Hot Coat","Spike Hide","Ivory Guard"],
 rally: ["Kindle","Sprout","Rekindle","Blossom","Forager","Last Flame","Royal Nectar","Gem Heart","Rebirth"],
 immune: ["Mist Veil","Molt","Steam Veil","Moon Veil","Refraction","Spore Veil","Mirage","Petal Veil","Camouflage","Smoke Veil","Reflection"],
 affinity: ["Scavenge","Salvage","Moon Dust","Magma Veins","Hiveborn","Snowblind","Static","Undertow","Halo","Starlight","Dynamo","Excavator","Sea Glass","Moon Ink","High Voltage","Majesty","Heat Current","Sun Mirror","Echo Vessel","Mischief","Ratchet","Ripple","Burrow","Moonwake","Cold Current","Clockwork","Geode","Canopy","Ink Cloud","Frost Echo","Stone Pack","Dream Dust","Resonance","Day Song","Pack Ice","River Pearl","High Charge","Petal Gills","Web Trap","Boiler","Pack Call","Sand Wake","Red Lantern","Royal Pride","Eclipse","Star Tide","Dawn Crest"],
 keen: ["Briars","Sting","Snap","Barbed Tail","Barbs","Iron Horn","Deep Drill","Fossil Fang","Gambit"],
 precise: ["Night Watch","Hive Mind","Facet","Sonar","Star Chart","Vigil","Omen","Tomb Watch","Stone Watch","Heat Sense","Keen Eye"],
 swift: ["Springheel","Slick","Drift","Sandstep","Surge","Static Wing","Spring Step","Storm Sail","Silver Wing","Steam Jet","Hot Hooves","Dust Dash","Silent Step","Reef Rush","Moon Drift","Melt Wing","Long Stride"],
}
const traits=new Map<string,keyof typeof traitLabels>()
for(const key of Object.keys(groups) as (keyof typeof traitLabels)[]){
 for(const ability of groups[key])traits.set(ability,key)
}
export const traitId=(ability:string)=>traits.get(ability)??'affinity'
export function first(speedA:number,speedB:number,a:string,b:string){
 const diff=techniques[a][3]-techniques[b][3]||speedA-speedB
 return diff?diff>0:Math.random()<.5
}
export function catchChance(s:Species,hpFraction:number,condition:boolean){
 const total=Object.values(s.stats).reduce((a,b)=>a+b,0)
 const base=Math.max(.10,Math.min(.38,.58-total/1100))
 return Math.min(.97,base+(1-hpFraction)*.56+(condition?.12:0))
}

// Extra training choices lean into the species' own elements, then coverage.
export const milestones=[15,22,30,40,55,70,85,100]
export function syllabus(s:Species){
 const home=s.types.flatMap(type=>chart[type][0])
 const coverage=s.types.flatMap(type=>chart[type][1]).flatMap(type=>chart[type][0])
 const all=Object.values(chart).flatMap(([moves])=>moves)
 const rotate=(moves:string[])=>moves.length?moves.slice(s.id%moves.length).concat(moves.slice(0,s.id%moves.length)):[]
 const known=movesAt(s,10)
 const pool=[...new Set([...rotate(home),...rotate(coverage),'Ambush','Soul Drain',...rotate(all)])]
 return pool.filter(move=>!known.includes(move)).slice(0,milestones.length)
}
export function unlocked(s:Species,level:number){
 return [...movesAt(s,level),...syllabus(s).filter((_,i)=>level>=milestones[i])]
}
