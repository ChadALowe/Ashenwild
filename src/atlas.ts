type WorldMap={terrain:string[],sites:[string,number,number,number,string][]}
export function setupAtlas({terrain,sites}:WorldMap,location:()=>number){
 const get=(id:string)=>document.getElementById(id)!
 const land=get('land'),panel=get('atlas')
 land.style.gridTemplateColumns='repeat('+terrain[0].length+',1fr)'
 land.style.aspectRatio=terrain[0].length+'/'+terrain.length
 for(const row of terrain)for(const code of row){
   const tile=document.createElement('span')
   tile.className=code
   land.append(tile)
 }
 const buttons=sites.map(([name,frame,x,y],index)=>{
   const button=document.createElement('button')
   button.ariaLabel=name
   button.style.left=(x+.5)*100/terrain[0].length+'%'
   button.style.top=(y+.5)*100/terrain.length+'%'
   button.style.backgroundPosition=(frame%3*50)+'% '+[0,46,100][Math.floor(frame/3)]+'%'
   button.onclick=()=>select(index)
   land.append(button)
   return button
 })
 let selected=0
 window.addEventListener('keydown',e=>{
   if(panel.hidden||e.repeat)return
   const direction=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1} as Record<string,number>)[e.code]
   if(direction){
     e.preventDefault()
     select((selected+direction+sites.length)%sites.length)
   }
 })
 function select(index:number){
   selected=index
   buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))
   get('place').textContent=sites[index][0]
   get('directions').textContent=sites[index][4]
 }
 get('openAtlas').onclick=()=>{
   const at=location()
   buttons.forEach((button,i)=>button.classList.toggle('here',at===i))
   get('here').textContent='You are in '+sites[at][0]
   select(at)
   panel.hidden=false
 }
 get('closeAtlas').onclick=()=>{panel.hidden=true;get('resume').click()}
}
