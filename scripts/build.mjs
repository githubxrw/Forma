import {build} from 'esbuild'
import fs from 'node:fs'
import Ajv from 'ajv'
import standalone from 'ajv/dist/standalone/index.js'
fs.mkdirSync('vendor',{recursive:true})
let ajv=new Ajv({code:{source:true}}),validate=ajv.compile({anyOf:fs.readdirSync('examples').map(x=>JSON.parse(fs.readFileSync('schemas/'+x)))})
fs.writeFileSync('vendor/schema.cjs',standalone(ajv,validate))
await build({entryPoints:['runtime/app.mjs'],bundle:true,minify:true,outfile:'vendor/app.js',legalComments:'inline'})
let css=fs.readFileSync('node_modules/katex/dist/katex.min.css','utf8').replace(/url\(fonts\/([^)]+\.woff2)\)[^}]+/g,(_,name)=>'url(data:font/woff2;base64,'+fs.readFileSync('node_modules/katex/dist/fonts/'+name).toString('base64')+') format("woff2")')
fs.writeFileSync('vendor/math.css',css)

