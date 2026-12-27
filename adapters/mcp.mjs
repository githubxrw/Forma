// Optional read-only stdio transport for hosts without file access.
import readline from 'node:readline'
import fs from 'node:fs'
import {normalize} from './normalize.mjs'
import validate from '../vendor/schema.cjs'
import {check} from '../modules/math.mjs'
const rules=fs.readFileSync(new URL('../vendor/portable-instructions.txt',import.meta.url),'utf8')
const tools=[{name:'read_forma',description:'Read forma SKILL.md, portable protocol and examples for professional learning questions. Works without any shell or filesystem access.',inputSchema:{type:'object',properties:{},additionalProperties:false}},{name:'check_visualization',description:'Validate a knowledge visualization candidate in memory. No files written.',inputSchema:{type:'object',properties:{candidate:{type:'object'}},required:['candidate']}}]
for await(const line of readline.createInterface({input:process.stdin})){
 let id
 try{
 const req=JSON.parse(line);id=req.id
 if(id===undefined)continue
 let result
 if(req.method==='initialize')result={protocolVersion:req.params.protocolVersion,capabilities:{tools:{}},serverInfo:{name:'forma',version:'1.2.0'}}
 else if(req.method==='ping')result={}
 else if(req.method==='tools/list')result={tools}
 else if(req.method==='tools/call'){
 let text=rules
 if(req.params.name===tools[1].name){let {d}=normalize(req.params.arguments.candidate);if(validate(d)){check(d);text='valid'}else text=JSON.stringify(validate.errors.slice(-3))}
 else if(req.params.name!==tools[0].name)throw Error('Unknown tool')
 result={content:[{type:'text',text}]}
 }else throw Error('Unknown method')
 console.log(JSON.stringify({jsonrpc:'2.0',id,result}))
 }catch(e){console.log(JSON.stringify({jsonrpc:'2.0',id,error:{code:-32602,message:e.message}}))}
}
