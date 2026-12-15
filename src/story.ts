// Derive the next lead from saved milestones, including out-of-order arena victories.
const chapters=[
 ['trainer','Three notes','Fern heard her missing brother’s whistle at West Mill. Follow the north road to Echo Cave and find Scout Mara.'],
 ['boss','The cave wall','Mara heard the call too. Defeat Ferrivore in the north of Echo Cave and retrieve the whistle.'],
 ['fern','Fresh wax','Take the whistle to Fern at Hearth Cottage, just east of the mill in Bramblevale.'],
 ['vale','The casting mark','Fern found a Cindercrest stamp beneath the wax. Go east from Bramblevale and challenge Foreman Vale.'],
 ['sentinel','Under the mine','Vale heard hammering below the furnace. Head north and clear Geodread from the mine.'],
 ['license','The freight ledger','Take the broken chain back to Vale in Hearthgate. He keeps a record of every shipment.'],
 ['wave','The night ferry','The ledger names a stowaway. Follow Route 2 south to Saltwick and earn Captain Nerida’s Wave Badge.'],
 ['sunfall','The westbound ferry','Nerida took Fern’s brother west. Find the Dawn and Dusk pillars in Sunfall, then return to the temple.'],
 ['sphinx','The hidden channel','Open the two seals inside Sunfall Temple. Follow the sound of water north to Aurephinx.'],
 ['sun','The floodgate','A channel runs from the temple to West Mill. Earn the Sun Badge in Solara, east of the dunes, to open it.'],
 ['undertow','An answer at last','Stand on the wooden bridge by West Mill in Bramblevale. Play the whistle with A. Bring a rested team.'],
 ['homecoming','Home before dawn','Orrin is safe. Meet him and Fern at Hearth Cottage, east of West Mill.']
] as const
export const atBridge=(flags:Set<string>)=>chapters.slice(0,-2).every(([key])=>flags.has(key))&&!flags.has('undertow')
export function journal(flags:Set<string>){
 const chapter=chapters.find(([key])=>!flags.has(key))
 return chapter?{name:chapter[1],text:chapter[2]}:
   {name:'Three notes · Complete',text:'Orrin and Fern are home. The mill wheel turns again. Explore the remaining habitats and finish your field guide.'}
}
export const clues:Record<string,string>={
 trainer:'Mara: “That whistle came from behind Ferrivore.”',
 vale:'Vale: “I heard a boy knocking under the furnace.”',
 sentinel:'A broken ferry chain lies beneath Geodread.',
 wave:'Nerida: “Orrin slipped aboard my westbound ferry.”',
 sphinx:'Aurephinx reveals a channel leading back to West Mill.',
 sun:'Azra: “Use both badges to raise the mill gate.”'
}
