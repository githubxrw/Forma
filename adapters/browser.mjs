import fs from 'node:fs'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import os from 'node:os'
export function findBrowser(env=process.env,platform=process.platform){
 const linux=['google-chrome-stable','google-chrome','chromium','chromium-browser','microsoft-edge-stable','microsoft-edge','brave-browser']
 const dirs=(env.PATH||'').split(path.delimiter).filter(x=>path.isAbsolute(x))
 const names=platform==='win32'?['chrome.exe','msedge.exe','chromium.exe']:linux
 const locations=platform==='win32'?[env.PROGRAMFILES,env['PROGRAMFILES(X86)'],env.LOCALAPPDATA,'C:/Program Files','C:/Program Files (x86)'].filter(Boolean).flatMap(x=>['Google/Chrome/Application/chrome.exe','Microsoft/Edge/Application/msedge.exe'].map(p=>path.join(x,p))):platform==='darwin'?['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Chromium.app/Contents/MacOS/Chromium']:['/opt/google/chrome/chrome','/snap/bin/chromium',...linux.map(x=>'/usr/bin/'+x)]
 const valid=p=>{try{if(!p||!fs.statSync(p).isFile())return false;fs.accessSync(p,fs.constants.X_OK);return true}catch{return false}}
 const explicit=env.KV_BROWSER?.replace(/^~[/]/,os.homedir()+'/')
 if(explicit&&!valid(explicit))throw Error('KV_BROWSER must point to an executable browser: '+explicit)
 return explicit||[...dirs.flatMap(x=>names.map(n=>path.join(x,n))),...locations,chromium.executablePath()].find(valid)
}
export const exe=findBrowser()
export const launch=()=>{if(!exe)throw Error('Set KV_BROWSER or run npx playwright install chromium');return chromium.launch({executablePath:exe,headless:true})}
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
