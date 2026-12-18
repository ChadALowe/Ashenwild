import {execFileSync} from 'node:child_process'
import {readdirSync} from 'node:fs'
const source='sources/originals'
const output='public/art'
const lossless=new Set(['front','back','people','villagers','traveler','starter-attacks','elements'])
const encode=(name,...input)=>execFileSync('convert',[
 ...input,'-strip',...(lossless.has(name)||name==='guardians'?['-define','webp:lossless=true']:['-quality','90']),
 output+'/'+name+'.webp'
])
for(const file of readdirSync(source)){
 if(['hamlet.png','wayside.png'].includes(file))continue
 if(file==='terraces.png'){encode('terraces',source+'/'+file,'-crop','984x578+51+82','+repage','-resize','160x96!');continue}
 if(file==='villagers.png'){encode('villagers',source+'/'+file,'-resize','384x384');continue}
 if(!file.endsWith('.png')||file==='edges.png')continue
 const name=file.slice(0,-4)
 if(process.argv.includes('--monsters')&&!['front','back'].includes(name))continue
 encode(name,source+'/'+file)
}
// Keep the original frame numbers in Phaser, but upload only these three cells.
const cells=[17,23,67].flatMap(frame=>[
 '(',source+'/front.png','-crop','96x96+'+(frame%3*96)+'+'+(Math.floor(frame/3)*96),'+repage',')'
])
encode('guardians',...cells,'+append')
if(!process.argv.includes('--monsters'))await import('./pack-village.mjs')
