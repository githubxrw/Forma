import fs from 'node:fs'
import {esc} from '../components/plots.mjs'
export function page(d){
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),en=d.lang==='en'
 return `<!doctype html><html lang="${en?'en':'zh-CN'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(d.title)}</title><style>${read('vendor/math.css')}${read('assets/style.css')}${read("assets/studio.css")}${read('assets/story.css')}</style>
 <body><header><div><small>FORMA　 /　 STUDIO</small><h1 id="title"></h1></div><details class="tools toolbox"><summary>☰  ${en?"Tools":"实验工具"}</summary><div id="tools" class="row"><select id="layout">${['reading','article','focus','linked','compare','slides'].map((x,i)=>'<option value="'+x+'">'+(en?x:['阅读','长文','专注','联动','对照','演示'][i])+'</option>').join('')}</select></div></details></header>
 <nav id="nav" class="tools"></nav><main><article><div id="space"></div><div id="camera" class="tools row"></div><div id="stage"></div><div id="plot"></div><div id="eq"></div><div class="row tools" id="links"></div><div id="values"></div><div id="work"></div><footer id="bar" class="tools"></footer></article><aside><small>${en?'OBSERVE':'观察与验证'}</small><div id="guide"></div><p id="note"></p><div id="source"></div><div id="controls" class="tools"></div></aside></main>
 <output id="err"></output><output id="fps"></output><details class="tools"><summary>${en?'Edit data':'编辑实验数据'}</summary><textarea id="json" rows="14"></textarea><button id="apply">${en?'Apply':'应用'}</button></details><input hidden type="file" id="file" accept=".json">
 <script id="data" type="application/json">${JSON.stringify(d).replaceAll('<','\\u003c')}</script><script>${read('vendor/app.js').replace(/<\/script/gi,'<\\/script')}</script></body></html>`
}


