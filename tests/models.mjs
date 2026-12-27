import fs from 'node:fs'
import assert from 'node:assert/strict'
import {normalize} from '../adapters/normalize.mjs'
import {product,check} from '../modules/math.mjs'
import {launch,load} from '../adapters/browser.mjs'
import {page} from '../explainer/page.mjs'
import validate from '../vendor/schema.cjs'
const dir=process.argv[2],b=await launch()
try{for(const name of ['gpt-6-luna','gpt-5.6-luna','gpt-6-sol']){
 for(let key of ['probe','portable/lite']){
 const base=dir+'/'+name+'/'+key
 let events=fs.readFileSync(base+'.jsonl','utf8').trim().split(/\r?\n/).map(JSON.parse)
 const result=events.filter(e=>e.item?.type==='agent_message').at(-1).item.text
 let raw=JSON.parse(result),{d,repairs}=normalize(raw)
 const report={name,key,rawValid:validate(raw),repairs,valid:validate(d),type:d.type}
 console.log(JSON.stringify(report))
 if(key==='probe'&&(!report.valid||d.type!=='matrix'))continue
 assert.ok(report.valid);check(d)
 assert.deepEqual(product(d.A,d.B),[[5,8],[9,12]])
 fs.writeFileSync(base+'.json',JSON.stringify(d,null,2));fs.writeFileSync(base+'.html',page(d))
 const p=await load(b,base+'.html',true)
 await p.screenshot({path:base+'.png',fullPage:true})
 assert.match(await p.locator('#values').innerText(),/= 5$/)
 await p.close()
 }
}}finally{await b.close()}
