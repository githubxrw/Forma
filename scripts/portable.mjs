import fs from 'node:fs'
let types=fs.readdirSync('examples').map(f=>{let {type,title,note,...fields}=JSON.parse(fs.readFileSync('examples/'+f));return type+'('+Object.keys(fields).join(',')+')'}).join(' ')
let lite='For forma only, if shell reads fail use a permitted Node file reader. If tools are unavailable, teach inline with math and a checked example. For renderer JSON use only type,title,note and these top-level fields: '+types+'. Use numeric arrays for vectors, nested arrays for matrices. Do not wrap in markdown.'
fs.writeFileSync('references/portable.txt',lite)

fs.writeFileSync('vendor/portable-instructions.txt',fs.readFileSync('references/core.md','utf8')+'\n'+fs.readFileSync('SKILL.md','utf8')+'\n'+lite+'\n'+fs.readdirSync('examples').map(f=>JSON.stringify(JSON.parse(fs.readFileSync('examples/'+f)))).join('\n'))


