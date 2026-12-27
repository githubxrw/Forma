import fs from 'node:fs'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
export const exe=[process.env.KV_BROWSER,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',chromium.executablePath()].find(x=>x&&fs.existsSync(x))
export const launch=()=>chromium.launch({executablePath:exe,headless:true})
export async function load(browser,file,still=false){
 let page=await browser.newPage({viewport:{width:1200,height:850}}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL(file).href+(still?'#still':''))
 await page.waitForFunction(()=>window.ready,{},{timeout:6000}).catch(()=>{throw Error(errors.join(';')||'Render timeout')})
 await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(100)
 if(errors.length)throw Error(errors.join(';'))
 return page
}
export async function bench(p,seconds=5){
 const box=await p.locator('canvas').boundingBox()
 if(!box)throw Error('WebGL2 required')
 const gpu=await p.evaluate(()=>{let g=document.querySelector('canvas').getContext('webgl2');return g.getParameter(g.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL||g.RENDERER)})
 let from=Date.now(),runs=[]
 do{
 let x=box.x+box.width/2,y=box.y+box.height/2
 await p.mouse.move(x,y);await p.mouse.down()
 let start=Date.now()
 while(Date.now()-start<Math.min(seconds*1000,4700)){let a=(Date.now()-start)/240;await p.mouse.move(x+140*Math.sin(a),y+65*Math.cos(a))}
 await p.mouse.up();await p.waitForTimeout(60)
 let r=await p.evaluate(()=>{let m=metrics;return {pose:m.pose,end:m.end,drag:m.drag,delay:Math.max(0,m.time-m.up),frames:m.frames}})
 await p.waitForTimeout(160);let final=await p.evaluate(()=>metrics.pose)
 if(r.drag||JSON.stringify(r.end)!==JSON.stringify(final)||JSON.stringify(r.pose)!==JSON.stringify(final))throw Error('post release drift')
 runs.push(r)
 }while(Date.now()-from<seconds*1000)
 let m=await p.evaluate(()=>metrics),pct=(a,x)=>+a.sort((a,b)=>a-b)[Math.floor(a.length*x)]?.toFixed(2)
 if(!m.gaps.length)throw Error('No drag frames')
 return {gpu,seconds:(Date.now()-from)/1000,frames:m.frames,fps:Math.round(1000*m.gaps.length/m.gaps.reduce((x,y)=>x+y)),p95:pct(m.gaps,.95),input95:pct(m.latency,.95),release:Math.max(...runs.map(r=>r.delay)),drift:false,drags:runs.length}
}
