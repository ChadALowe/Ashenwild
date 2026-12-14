export const contenders=[
 {key:'tide1',trainer:'Deckhand Kit',sprite:12,id:57,level:9},
 {key:'tide2',trainer:'Navigator Ren',sprite:13,id:58,level:11},
 {key:'wave',trainer:'Captain Nerida',sprite:14,id:59,level:14}
]
export const nextContender=(flags:Set<string>)=>contenders.find(c=>!flags.has(c.key))
