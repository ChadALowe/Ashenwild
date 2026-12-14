export function read(key:string){
 try{return localStorage.getItem(key)}catch{return null}
}
const slot=Math.min(3,Math.max(1,parseInt(read('ashenwild.slot')||'1')||1))
const prefix=(n:number)=>n===1?'ashenwild.':'ashenwild.'+n+'.'
export const saveKey=(name:string)=>prefix(slot)+name
export function slots(){
 const nav=document.getElementById('slots')!
 nav.replaceChildren()
 for(let i=1;i<=3;i++){
   const b=document.createElement('button')
   b.textContent='Slot '+i+(read(prefix(i)+'starter')?' • Saved':' • New')
   b.setAttribute('aria-pressed',String(i===slot))
   b.onclick=()=>{
     if(i===slot)return
     try{localStorage.setItem('ashenwild.slot',String(i));location.reload()}
     catch{nav.textContent='Browser storage unavailable'}
   }
   nav.append(b)
 }
}
