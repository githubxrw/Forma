#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import {normalize,parseCandidate} from '../adapters/normalize.mjs'
import os from 'node:os'
import {check} from '../modules/math.mjs'
import {page} from '../explainer/page.mjs'
import {launch,load,bench,exe} from '../adapters/browser.mjs'
import Ajv from 'ajv'
const [cmd,input,out,secs]=process.argv.slice(2)
let browser,tmp
try{
 if(cmd==='doctor'){console.log(JSON.stringify({node:process.version,browser:exe||null}));process.exit(exe?0:1)}
 if(!['build','validate','finalize','benchmark','export','render'].includes(cmd))throw Error('Use doctor|validate|build|finalize|render|export|benchmark')
 const {d,repairs}=normalize(parseCandidate(fs.readFileSync(input,'utf8').replace(/^\uFEFF/,''))),type=d.type
 if(!/^[a-z]+$/.test(type)||typeof type!=='string'||type==='common')throw Error('Choose type from SKILL.md')
 const schema=JSON.parse(fs.readFileSync(new URL('../schemas/'+type+'.json',import.meta.url)))
 const v=new Ajv().compile(schema)
 if(!v(d))throw Error(JSON.stringify(v.errors.slice(0,2)))
 check(d)
 if(cmd==='validate'){console.log('valid');process.exit()}
 if(!out||!/[.](png|html|svg)$/.test(out)||path.resolve(input)===path.resolve(out))throw Error('Specify new output.png, .svg or .html')
 const html=out.endsWith('.html')
 if(!html&&cmd==='build')throw Error('build requires .html')
 tmp=fs.mkdtempSync(path.join(os.tmpdir(),'kv-'));let file=path.join(tmp,'index.html')
 fs.writeFileSync(file,page(d))
 let metrics
 if(cmd!=='build'){
 browser=await launch()
 let p=await load(browser,file,!html)
 if(cmd==='benchmark'){
 metrics=await bench(p,Number(secs||5))
 metrics.targetMet=metrics.fps>=55&&metrics.p95<=20&&metrics.input95<=50&&metrics.release<=33&&!metrics.drift
 if(!metrics.targetMet)process.exitCode=2
 }
 if(out.endsWith('.png'))await p.locator('body').screenshot({path:path.join(tmp,'out.png')})
 if(out.endsWith('.svg')){
 if(await p.locator('canvas').count())throw Error('Use PNG for 3D')
 fs.writeFileSync(path.join(tmp,'out.svg'),await p.locator('svg').first().evaluate(e=>e.outerHTML.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" style="font-family:sans-serif;color:#183345;--grid:#dce7ed;--paper:white;background:white" ')))
 }
 }
 fs.copyFileSync(html?file:path.join(tmp,'out'+path.extname(out)),out)
 console.log(JSON.stringify({type,out,repairs,checked:!!browser,metrics}))
}catch(e){console.error(JSON.stringify({error:e.message,repair:'Check type, required fields and dimensions in corresponding schema/example.'}));process.exitCode=1}
finally{await browser?.close();if(tmp)fs.rmSync(tmp,{recursive:true})}

