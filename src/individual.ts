import type {Species} from './book'

export type Individual={seed:number,prism:boolean}
export const temperaments=[
 ['Bold','attack','ATK'],['Steady','defence','DEF'],['Curious','specialAttack','SP. ATK'],
 ['Calm','specialDefence','SP. DEF'],['Restless','speed','SPD'],['Hardy','hp','HP']
] as const
export function individual(wild=false):Individual{
 const [seed,roll]=crypto.getRandomValues(new Uint32Array(2))
 return {seed,prism:wild&&roll%256===0}
}
export function nature(m:Individual){return temperaments[m.seed%temperaments.length]}
export function stats(s:Species,m:Individual){
 const result={...s.stats}
 let bits=m.seed>>>4
 for(const key of ['hp','attack','defence','specialAttack','specialDefence','speed']){
   result[key]+=(bits&7)-3
   bits>>>=3
 }
 const favored=nature(m)[1]
 result[favored]+=Math.ceil(s.stats[favored]*.08)
 result.hp=Math.max(s.stats.hp,result.hp)
 return result
}
