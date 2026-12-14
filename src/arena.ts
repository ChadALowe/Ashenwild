export const contenders=[
 {key:'tide1',trainer:'Deckhand Kit',sprite:12,openers:[60],id:57,level:9},
 {key:'tide2',trainer:'Navigator Ren',sprite:13,openers:[61],id:58,level:11},
 {key:'wave',trainer:'Captain Nerida',sprite:14,openers:[62,53],id:59,level:14}
]
export const nextContender=(flags:Set<string>)=>contenders.find(c=>!flags.has(c.key))
