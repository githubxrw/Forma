import fs from 'node:fs'
const dirs=fs.readdirSync('node_modules').filter(x=>!x.startsWith('.')&&!x.startsWith('@'))
fs.writeFileSync('THIRD_PARTY_NOTICES.md',dirs.map(x=>{
let dir='node_modules/'+x+'/',lic=fs.readdirSync(dir).find(f=>/^license/i.test(f))
return '## '+x+'\n\n'+fs.readFileSync(dir+lic,'utf8')
}).join('\n\n'))
