export const contenders=[
 {key:'tide1',trainer:'Deckhand Kit',sprite:12,openers:[60],id:57,level:9},
 {key:'tide2',trainer:'Navigator Ren',sprite:13,openers:[61],id:58,level:11},
 {key:'wave',trainer:'Captain Nerida',sprite:14,openers:[62,53],id:59,level:14}
]
export const solarTeam=[
 {key:'solar1',trainer:'Scout Ivo',sprite:13,openers:[63],id:69,level:16},
 {key:'solar2',trainer:'Ranger Suri',sprite:12,openers:[64,65],id:70,level:18},
 {key:'sun',trainer:'Warden Azra',sprite:15,openers:[69,70],id:71,level:21}
]
export const nextContender=(flags:Set<string>,solar=false)=>
 (solar?solarTeam:contenders).find(c=>!flags.has(c.key))
