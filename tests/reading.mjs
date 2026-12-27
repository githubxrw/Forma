import {launch,load} from '../adapters/browser.mjs'
import {page} from '../explainer/page.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.argv[2],read=k=>JSON.parse(fs.readFileSync('examples/'+k+'.json'))
const views=['matrix','vector','attention','graph','gradient','distribution','rope','schedule'].map(read)
const file=dir+'/studio.html'
fs.writeFileSync(file,page({type:'lab',title:'从一对数字到一组计算',views}))
const b=await launch()
try{
 let p=await load(b,file),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.locator('.anchors button').nth(1).click()
 await p.waitForTimeout(360)
 const move=await p.locator('.flight').first().evaluate(e=>getComputedStyle(e).transform)
 assert.notEqual(move,'none')
 await p.screenshot({path:dir+'/moving.png',fullPage:true})
 let edit=p.locator('.factors input').first()
 await edit.fill('7');await edit.press('Tab');await p.waitForTimeout(100)
 assert.match(await p.innerText('#values'),/14$/)
 await p.locator('.anchors button').last().click()
 assert.equal(await p.innerText('#values'),'C[1, 1] = 17')
 await p.locator('#nav button').nth(1).click()
 await p.locator('#nav button').first().click()
 assert.equal(await p.innerText('#values'),'C[1, 1] = 17')
 await p.locator('.toolbox summary').click()
 await p.getByText('保存',{exact:true}).click()
 await p.getByText('重置',{exact:true}).click()
 await p.getByText('恢复',{exact:true}).click()
 assert.equal(await p.innerText('#values'),'C[1, 1] = 17')
 await p.locator('.toolbox summary').click()
 await p.check('.continuous input')
 await p.selectOption('#tempo','4')
 await p.locator('.anchors button').nth(9).click()
 await p.click('#play');await p.waitForTimeout(1750)
 assert.match(await p.innerText('#stage'),/C\[1, 2\]/)
 await p.click('#play')
 assert.deepEqual(errors,[])
 console.log('Motion, editing, chapter resume, restore, continuous playback passed')
}finally{await b.close()}
