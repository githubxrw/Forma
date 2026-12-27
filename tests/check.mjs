import {check,product,attend,sample,schedule,dot} from '../modules/math.mjs'
import {launch,load} from '../adapters/browser.mjs'
import {page} from '../explainer/page.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import Ajv from 'ajv'
import path from 'node:path'
const read=name=>JSON.parse(fs.readFileSync('examples/'+name+'.json'))
const dir=process.argv[2]||'test-output'
fs.mkdirSync(dir,{recursive:true})
assert.equal(dot([3,4],[-4,3]),0)
assert.deepEqual(product([[1,2],[3,4]],[[2],[1]]),[[4],[10]])
assert.throws(()=>check({A:[[1]],B:[[3],[4]]}))
assert.ok(Math.abs(sample(read('distribution')).mean-.5)<.01)
assert.equal(schedule(read('schedule')).total,5)
const d=read('attention')
for(const row of attend(d).weights)assert.ok(Math.abs(row.reduce((x,y)=>x+y)-1)<1e-10)
assert.deepEqual(attend({...d,V:d.V.map(v=>v.map(()=>5))}).weights,attend(d).weights)
const browser=await launch(),errors=[]
try{
for(let file of fs.readdirSync('examples')){
 const k=file.split('.')[0],d=read(k),out=path.join(dir,k+'.html')
 check(d);assert.ok(new Ajv().validate(JSON.parse(fs.readFileSync('schemas/'+file)),d))
 fs.writeFileSync(out,page(d))
 let p=await load(browser,out)
 p.on('pageerror',e=>errors.push(e.message))
 await p.screenshot({path:path.join(dir,k+'.png'),fullPage:true})
 if(k==='surface'||k==='gradient'){
 const b=await p.locator('canvas').boundingBox()
 await p.mouse.move(b.x+140,b.y+130);await p.mouse.down()
 await p.evaluate(()=>{let c=document.querySelector('canvas');for(let i=0;i<500;i++)c.dispatchEvent(new PointerEvent('pointermove',{pointerId:1,clientX:100+i,clientY:150}));c.dispatchEvent(new PointerEvent('pointercancel',{pointerId:1}))})
 await p.mouse.up();await p.waitForTimeout(100);assert.equal(await p.evaluate(()=>metrics.drag),false)
 let frames=await p.evaluate(()=>metrics.frames);await p.waitForTimeout(120);assert.equal(await p.evaluate(()=>metrics.frames),frames)
 await p.locator('#camera button').last().click()
 }
 if(k==='vector'){
 let v=await p.locator('circle[data-id="a"]').boundingBox();await p.mouse.move(v.x+8,v.y+8);await p.mouse.down();await p.mouse.move(v.x-60,v.y+35);await p.mouse.up();await p.waitForTimeout(100);assert.notDeepEqual(JSON.parse(await p.locator('#json').inputValue()).a,d.a)}
 if(await p.locator('#play').count()){await p.locator('#play').click();await p.waitForTimeout(70);await p.locator('#play').click();await p.locator('#bar button').last().click()}
 if(await p.locator('#controls input').count()){let n=p.locator('#controls input').first();await n.fill(await n.getAttribute('max'));await p.waitForTimeout(80)}
 if(k==='lab')await p.locator('#nav button').last().click()
 await p.locator('.toolbox summary').click();await p.getByText('保存',{exact:true}).click();await p.getByText('重置',{exact:true}).click();await p.getByText('恢复',{exact:true}).click()
 assert.equal(await p.locator('#err').innerText(),'')
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(70)
 if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2))errors.push(k+' overflow')
 await p.close();console.log(k,'OK')
}
assert.deepEqual(errors,[])
}finally{await browser.close()}
