import {launch,load} from '../adapters/browser.mjs'
import {page} from '../explainer/page.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {lesson} from '../story/lesson.mjs'
import {product} from '../modules/math.mjs'
const dir=process.argv[2],read=k=>JSON.parse(fs.readFileSync('examples/'+k+'.json'))
const browser=await launch()
try{
for(let k of ['matrix','negative','attention','graph','distribution','gradient','vector','rope','schedule']){
 const d=k==='negative'?{title:'1×1',type:'matrix',A:[[-2,0,3]],B:[[5],[8],[-1]]}:read(k)
 let file=dir+'/'+k+'.html'
 fs.writeFileSync(file,page(d))
 let p=await load(browser,file),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const seek=async i=>{await p.locator('.anchors button').nth(i).click();await p.evaluate(()=>document.getAnimations().forEach(a=>a.finish()))}
 if(d.A){
 let results=product(d.A,d.B).flat()
 for(let [s,x] of results.entries()){
 if(s){await p.locator('[data-cell="'+s+'"] text').click();await p.waitForTimeout(60)}
 let frames=lesson(d,s,false)
 for(let [i,v] of frames.entries()){
 await seek(i);assert.equal(await p.innerText('#values'),v.value)
 if(k==='matrix'&&s===0&&[1,6,8,10].includes(i))await p.screenshot({path:dir+'/frame'+i+'.png',fullPage:true})
 }
 assert.equal(await p.locator('.flight text').last().textContent(),String(x))
 }
 await seek(0);await p.selectOption('#tempo','4');await p.click('#play');await p.waitForTimeout(930);await p.click('#play')
 let paused=await p.inputValue('#time');await p.waitForTimeout(900);assert.equal(await p.inputValue('#time'),paused)
 await p.click('#play');await p.waitForFunction(()=>document.getElementById('play').textContent==='▶',null,{timeout:12000})
 assert.equal(await p.inputValue('#time'),'10')
 }else{
 let n=await p.locator('.anchors button').count();assert.ok(n>1)
 for(let i=0;i<n;i++)await seek(i)
 await p.screenshot({path:dir+'/'+k+'-last.png',fullPage:true})
 }
 assert.deepEqual(errors,[]);console.log(k,'PASS');await p.close()
}
}finally{await browser.close()}
