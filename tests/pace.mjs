import {load,launch} from '../adapters/browser.mjs'
import assert from 'node:assert/strict'
let b=await launch()
try{
 let p=await load(b,process.argv[2])
 const start=Date.now()
 await p.click('#play')
 await p.waitForFunction(()=>document.querySelector('#time').value==='1',{},{timeout:7000})
 let ms=Date.now()-start;assert.ok(ms>=3100&&ms<4500)
 await p.click('#play');await p.waitForTimeout(1200)
 assert.equal(await p.inputValue('#time'),'1')
 await p.selectOption('#bar select','0.5')
 await p.reload();await p.waitForSelector('#play')
 assert.equal(await p.inputValue('#bar select'),'0.5')
 await p.getByText('下一步',{exact:true}).click();await p.waitForTimeout(120)
 assert.equal(await p.inputValue('#time'),'1')
 console.log(JSON.stringify({ms,manual:true,remember:true}))
}finally{await b.close()}

