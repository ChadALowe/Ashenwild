import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {props} from './src/grid.ts'

// Crops in generated source pixels. Bottom-align each sprite at 32 px per map cell.
const hamlet={
 home:[6,20,406,383],clinic:[431,30,392,374],mill:[836,40,418,362],
 shop:[15,430,390,389],bakery:[424,429,401,390],oak:[826,427,428,397],
 pine:[48,843,328,386],berries:[424,871,400,345],flowers:[851,871,382,345]
}
const wayside={
 fence:[56,134,315,232],fenceRun:[56,134,224,232],sign:[492,68,288,329],
 lamp:[960,19,170,386],rock:[41,519,348,269],barrel:[488,480,276,322],
 grass:[860,490,356,307],daisy:[67,887,303,338],sunflower:[467,860,300,380],bluebell:[876,888,334,344]
}
const frames={}
const args=['-size','512x512','xc:none']
let x=0,y=0,row=0
for(const [source,crops] of Object.entries({hamlet,wayside})){
 for(const [key,[left,top,width,height]] of Object.entries(crops)){
   const prop=props[key==='fenceRun'?'fence':key]
   const w=32*prop.width,h=32*prop.height
   if(x+w>512){x=0;y+=row+2;row=0}
   if(y+h>512)throw Error('Atlas overflow')
   const fit=key.startsWith('fence')?'32x24!':w+'x'+h
   args.push('(','sources/originals/'+source+'.png','-crop',width+'x'+height+'+'+left+'+'+top,'+repage',
     '-filter','Box','-resize',fit,'-channel','A','-threshold','48%','+channel',
     '-background','none','-gravity','South','-extent',w+'x'+h,')',
     '-gravity','NorthWest','-geometry','+'+x+'+'+y,'-composite')
   frames[key]={frame:{x,y,w,h},rotated:false,trimmed:false,sourceSize:{w,h},spriteSourceSize:{x:0,y:0,w,h}}
   x+=w+2
   row=Math.max(row,h)
 }
}
execFileSync('convert',[...args,'-strip','-define','webp:lossless=true','public/art/village.webp'])
writeFileSync('public/art/village.json',JSON.stringify({frames},null,2)+'\n')
