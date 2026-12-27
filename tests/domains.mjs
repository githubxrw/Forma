import fs from 'node:fs'
import {launch,load} from '../adapters/browser.mjs'
import {page} from '../explainer/page.mjs'
import {check} from '../modules/math.mjs'
import validate from '../vendor/schema.cjs'
const dir=process.argv[2],b=await launch()
const expected=[{type:'vector',a:[1,2],b:[3,4]},{type:'simulation',length:1,amplitude:8},{type:'distribution',size:36,count:2000},{type:'gradient',rate:.2,other:.8,start:3},{type:'graph',labels:['A','B','C'],edges:[[0,1],[2,1]],values:[2,4,10]},{type:'attention',Q:[[1,0]],K:[[1,0],[0,1]],V:[[2],[6]],T:1}]
let results=[]
try{for(let m of ['gpt-6-luna','gpt-5.6-luna','gpt-6-sol']){
 let base=dir+'/'+m+'/',lines=fs.readFileSync(base+'3.jsonl','utf8').trim()
 if(!lines)continue
 let raw=JSON.parse(lines.split(/\r?\n/).map(JSON.parse).filter(e=>e.item?.type==='agent_message').at(-1).item.text)
 for(let [i,d] of raw.entries()){
 let r={m,type:d.type,valid:validate(d),parameters:Object.entries(expected[i]).every(([k,v])=>JSON.stringify(v)===JSON.stringify(d[k])),note:d.note}
 results.push(r)
 if(!r.valid){r.errors=validate.errors.slice(-2);continue}
 check(d)
 let dest=base+d.type
 fs.writeFileSync(dest+'.html',page(d))
 let p=await load(b,dest+'.html')
 r.values=await p.innerText('#values')
 await p.screenshot({path:dest+'.png',fullPage:true})
 await p.close()
 }
}}finally{await b.close();fs.writeFileSync(dir+'/domains.json',JSON.stringify(results,null,2));console.table(results.map(({m,type,valid,parameters,values})=>({m,type,valid,parameters,values})))}
