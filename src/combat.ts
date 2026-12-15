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
