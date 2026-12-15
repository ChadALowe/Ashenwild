import '@fontsource/press-start-2p/latin.css'
import './gallery.css'
import db from '../public/data/monsters.json'
import {spritePosition} from './sprites'

const search=document.querySelector('input')!
const filter=document.querySelector('select')!
const grid=document.getElementById('grid')!
const count=document.getElementById('count')!
const turn=document.getElementById('turn')!
const reset=document.getElementById('reset')!
for(const type of [...new Set(db.flatMap(m=>m.types))].sort()){
  filter.add(new Option(type,type))
}
const cards=db.map(m=>{
  const card=document.createElement('article')
  const number=document.createElement('small')
  number.textContent='#'+String(m.id).padStart(3,'0')
  const art=document.createElement('i')
  art.style.backgroundPosition=spritePosition(m.frame,db.length)
  const name=document.createElement('h2')
  name.textContent=m.name
  const types=document.createElement('div')
  for(const type of m.types){
    const badge=document.createElement('span')
    badge.className=type
    badge.textContent=type
    types.append(badge)
  }
  card.append(number,art,name,types)
  grid.append(card)
  return card
})
function update(){
  const query=search.value.trim().toLowerCase().replace(/^#/,'')
  let total=0
  db.forEach((m,i)=>{
    const match=/^\d+$/.test(query)?m.id===Number(query):m.name.toLowerCase().includes(query)
    cards[i].hidden=!match||!!filter.value&&!m.types.includes(filter.value)
    if(!cards[i].hidden)total++
  })
  count.textContent=total?total+' of '+db.length+' monsters':'No monsters match your search.'
  reset.hidden=total>0
  window.scrollTo(0,0)
}
search.oninput=filter.onchange=update
document.querySelector('form')!.onsubmit=e=>{e.preventDefault();search.blur()}
reset.onclick=()=>{search.value=filter.value='';update();search.focus()}
turn.onclick=()=>{
  const rear=grid.classList.toggle('rear')
  turn.setAttribute('aria-pressed',String(rear))
}
update()
