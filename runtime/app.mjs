import {check,sample,attend} from '../modules/math.mjs'
import {director} from '../story/director.mjs'
import {guided} from '../story/lesson.mjs'
let lessonUI,bookmarks=[]
import {plot,f,esc} from '../components/plots.mjs'
import {space} from '../renderers/space.mjs'
import {last} from '../story/steps.mjs'
import katex from 'katex'
import validate from '../vendor/schema.cjs'
const $=id=>document.getElementById(id),clone=structuredClone,raw=JSON.parse($('data').textContent),still=location.hash==='#still',key='kv:'+location.pathname+':'+$('data').textContent.length
const en=raw.lang==='en',t=(z,e)=>en?e:z
let pace=1;try{pace=Number(localStorage.getItem("kv-pace"))||1}catch{}
let root=clone(raw),idx=0,d,s,cam,timer,frame=0,worker,hist,resizeMesh=false,undo=[],redo=[],poses=[],dark=raw.theme==='dark'||raw.theme==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches
const stats=window.metrics={frames:0,gaps:[],latency:[]}
function btn(id,label,fn,active=false){let el=document.createElement('button');el.textContent=label;el.onclick=fn;if(active)el.className='active';$(id).append(el);return el}
function saveState(){if(cam)poses[idx]=cam.get();if(lessonUI)bookmarks[idx]=lessonUI.position();return {root,idx,poses,bookmarks}}
function record(){undo.push(clone(saveState()));if(undo.length>50)undo.shift();redo=[]}
function restore(o){
 if(!validate(o.root)||!Number.isInteger(o.idx)||o.idx<0||o.idx>=(o.root.views?.length||1))throw Error('Invalid snapshot')
 check(o.root);bookmarks=Array.isArray(o.bookmarks)?o.bookmarks:[];root=o.root;idx=o.idx;poses=Array.isArray(o.poses)?o.poses:[];init()
}
function pause(){lessonUI?.pause();clearInterval(timer);timer=null;if($('play'))$('play').textContent='▶'}
function paint(){
 frame=0
 let view=d.type==='surface'?{svg:'',math:'w=z-\\alpha(x^2+y^2)',read:'P = (0.6, 0.4, 0.52)   w = '+f(.52*(1-d.alpha))}:plot(d,s,hist)
 if(cam)cam.update(s,resizeMesh)
 resizeMesh=false
 if(d.type==='surface'&&!cam){
 let pts=Array.from({length:81},(_,i)=>{let x=i/25-1.6;return [x,d.alpha*x*x]})
 view.svg=plot({type:'custom',title:'y=0',points:pts},0).svg;view.read+=' · 2D y=0'}
 $('plot').innerHTML=view.svg
 if(view.math||d.formula)katex.render(view.math||d.formula,$('eq'),{throwOnError:false,maxExpand:500,maxSize:20});else $('eq').replaceChildren()
 $('values').textContent=view.read+(d.unit?' · '+d.unit:'')
 if(d.A){
 const row=Math.floor(s/d.B[0].length),col=s%d.B[0].length
 const chain=d.A[row].map((x,k)=>x*d.B[k][col])
 $('work').textContent=chain.map(v=>v<0?'('+f(v)+')':f(v)).join(' + ')+' = '+f(chain.reduce((a,b)=>a+b,0))
 $('work').hidden=false
 }else $('work').hidden=true
 if($('time'))$('time').value=s
 $('stage').textContent=last(d)?t('步骤 ','STEP ')+(s+1)+' / '+(last(d)+1)+(d.A?t('　·　选中一行与一列，对应相乘再求和','  ·  Row × column'):''):''
 document.body.dataset.kind=d.type
 $('links').replaceChildren()
 if(d.Q){
 const cells=[['Q',d.Q[s]],['K',d.K],['V',d.V],['α',attend(d).weights[s].map(f)],['O',attend(d).out[s].map(f)]]
 for(let [i,[symbol,values]] of cells.entries()){
 let el=btn('links',symbol,()=>{$('values').textContent=symbol+' = '+JSON.stringify(values)})
 el.onmouseenter=el.onfocus=()=>mark(i)
 el.onmouseleave=el.onblur=()=>mark(-1)
 }
 function mark(i){
 document.querySelectorAll('#plot g[data-symbol]').forEach((g,j)=>g.style.opacity=i<0||i===j?'1':'.25')
 document.querySelectorAll('#space span').forEach((g,j)=>g.style.opacity=i<0||j<3||i===0&&j===3||i===1&&j>3?'1':'.25')
 document.querySelectorAll('#eq .mord').forEach(e=>{if(e.childElementCount===0)e.style.color=cells[i]?.[0]===e.textContent?'#ef8220':''})
 }
 $('eq').onmouseover=e=>{let i=cells.findIndex(([v])=>v===e.target.textContent);if(i>=0)mark(i)}
 $('eq').onmouseleave=()=>mark(-1)
 }

 lessonUI?.update(s);$('json').value=JSON.stringify(d,null,2)
 window.ready=!!(hist||d.type!=='distribution')
}
function refresh(){if(!frame)frame=requestAnimationFrame(paint)}
function updateHist(){
 worker?.terminate();hist=null
 try{worker=new Worker(URL.createObjectURL(new Blob(['onmessage=e=>postMessage(('+sample.toString()+')(e.data))'],{type:'text/javascript'})))
 worker.onmessage=e=>{hist=e.data;refresh()};worker.onerror=e=>{e.preventDefault();hist=sample(d);refresh()};worker.postMessage(d)}
 catch{hist=sample(d);refresh()}
}
function setStep(n){s=d.step=Math.min(last(d),Math.max(0,n));refresh()}
function range(label,min,max,delta,obj,k){
 let el=document.createElement('label');el.append(en?label:({alpha:'弯曲程度 α',rate:'学习率 A',other:'学习率 B',start:'起始位置',T:'温度 T',m:'查询位置 m',n:'键位置 n',amplitude:'初始角度 (°)',length:'摆长 (m)',count:'重复次数',size:'每组样本量',x:'切点 x'})[label]||label);el.title=en?'Double click to lock':'双击标签锁定参数';el.ondblclick=()=>{r.disabled=n.disabled=!n.disabled;el.style.opacity=n.disabled?.55:1}
 let n=document.createElement('input'),r=document.createElement('input');n.type='number';r.type='range'
 for(let v of [n,r]){Object.assign(v,{min,max,step:delta,value:obj[k]});v.onfocus=()=>record();v.oninput=()=>{if(!v.value||!v.validity.valid)return
 pause();obj[k]=+v.value;(v===n?r:n).value=v.value;if(k==='alpha'||d.Q)resizeMesh=true;if(d.type==='distribution')updateHist();refresh()};el.append(v)}
 $('controls').append(el)
}
function syncQ(){
 let q=$('controls').querySelectorAll('label')
 if(!d.Q)return
 Array.from(q).slice(1).forEach(el=>el.remove())
 d.Q[s].forEach((v,i)=>range('q'+(s+1)+'['+i+']',-Math.max(2,Math.ceil(Math.abs(v))),Math.max(2,Math.ceil(Math.abs(v))),.001,d.Q[s],i))
}
function init(){
 pause();lessonUI?.dispose();lessonUI=null;worker?.terminate();cam?.dispose();cam=null;hist=null;window.ready=false
 d=root.views?.[idx]||root;d.quality??='auto';s=d.step=Math.min(last(d),d.step??(d.type==='gradient'?(/第一步|首步|first step/i.test(d.title+' '+d.note)?1:5):d.type==='graph'?Math.max(0,d.labels.findIndex((_,i)=>d.edges.some(e=>e[1]===i))):0))
 document.body.className=[dark?'dark':'',still?'still':'',still?'reading':d.layout||root.layout||'reading'].join(' ')
 for(let k of ['nav','controls','bar','camera','err','space'])$(k).replaceChildren()
 $('layout').value=d.layout||root.layout||'reading';$('title').textContent=d.title;$('note').textContent=d.note||root.note||''; $('links').replaceChildren();$('source').textContent=d.source||root.source||''
 root.views?.forEach((v,i)=>btn('nav',v.title,()=>{saveState();idx=i;init()},idx===i))
 if(['surface','gradient'].includes(d.type)||d.Q?.[0].length===3){
 cam=space($('space'),d,stats)
 if(cam){if(poses[idx]?.length===5&&poses[idx].every(Number.isFinite))cam.view(poses[idx])
 ;['home','front','side','top','perspective'].forEach((v,i)=>btn('camera',en?v:['复位','正视','侧视','俯视','投影切换'][i],()=>cam.view(v)))
 $('camera').append(t('拖动旋转 · 滚轮缩放 · Shift 平移','Drag · wheel · Shift to pan'))
 }else $('space').replaceChildren()
 }
 if(d.type==='distribution')updateHist()
 for(let [k,v] of Object.entries({alpha:[-1,1,.01],T:[.1,5,.05],x:[-4,4,.01],rate:[0,1.2,.01],other:[0,1.2,.01],start:[-4,4,.1],m:[0,200,1],n:[0,200,1],count:[100,10000,1],size:[1,100,1],length:[.2,4,.01],amplitude:[1,15,.1]}))if(Object.hasOwn(d,k))range(k,...v,d,k)
 if(d.Q) d.Q[s].forEach((v,i)=>range('q'+(s+1)+'['+i+']',-Math.max(2,Math.ceil(Math.abs(v))),Math.max(2,Math.ceil(Math.abs(v))),.001,d.Q[s],i))
 if(d.type==='attention')$('space').className='vectors'
else $('space').className=''
 if(d.type==='vector')for(let k of ['a','b'])d[k].forEach((v,i)=>range(k+'xy'[i],-Math.max(6,Math.ceil(Math.abs(v))),Math.max(6,Math.ceil(Math.abs(v))),.01,d[k],i))
 if(d.type==='rope')btn('controls',t('同步平移 +1','Shift both +1'),()=>{if(Math.max(d.m,d.n)<200){record();d.m++;d.n++;init()}})
 if(!still&&guided(d)){
 lessonUI=director(d,en,n=>{setStep(n);if(d.Q)syncQ()},s,bookmarks[idx],pace,v=>{pace=v;try{localStorage.setItem('kv-pace',v)}catch{}},record)
 }else if(last(d)){
 let step=n=>{pause();setStep(n);if(d.Q)syncQ()}
 btn('bar',t('上一步','Back'),()=>step(s-1))
 let play=btn('bar','▶',()=>{if(timer){pause();syncQ();return}if(s===last(d))setStep(0)
 play.textContent='Ⅱ';timer=setInterval(()=>{setStep(s+1);syncQ();if(s===last(d)){pause();if(d.Q)syncQ()}},(d.type==='simulation'?1000/30:d.A?5200:d.Q?4800:d.type==='gradient'?1800:3400)/+speed.value)});play.id='play'
 btn('bar',t('下一步','Next'),()=>step(s+1))
 let time=document.createElement('input');Object.assign(time,{id:'time',type:'range',min:0,max:last(d),value:s});time.oninput=()=>{pause();setStep(+time.value)};time.onchange=()=>{if(d.Q)syncQ()}
 let speed=document.createElement('select');for(let x of [.25,.5,1,2,4])speed.add(new Option(x+'×',x));speed.value=String(pace);speed.title=t('播放速度','Speed');speed.onchange=()=>{pace=+speed.value;try{localStorage.setItem('kv-pace',pace)}catch{}if(timer){pause();play.click()}};$('bar').append(time,speed)
 }
 $('quality').hidden=!cam;$('random').hidden=!last(d)&&!$('controls').querySelector('input')
 paint()
}
let drag=null,scale=31
$('plot').onpointerdown=e=>{let id=e.target.dataset.id;if(!id)return
 if(d.type==='vector'){record();scale=186/Math.max(6,Math.hypot(...d.a),Math.hypot(...d.b));drag=id;$('plot').setPointerCapture(e.pointerId)}
 else if(lessonUI)lessonUI.jump(+id);else if(last(d)){pause();setStep(+id)}
}
$('plot').onpointermove=e=>{if(!drag)return
 let p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('plot').firstChild.getScreenCTM().inverse())
 ;[(p.x-400)/scale,(210-p.y)/scale].forEach((v,i)=>{d[drag][i]=Math.max(-186/scale,Math.min(186/scale,Math.round(v*100)/100))});refresh()}
$('plot').onpointerup=$('plot').onpointercancel=$('plot').onlostpointercapture=()=>{if(drag){drag=null;init()}}
btn('tools',t('随机实验','Random'),()=>{
 record()
 if(d.type==='vector'){for(let k of ['a','b'])d[k]=d[k].map(()=>Math.round(Math.random()*10-5))}
 else if(d.Q)d.Q[s]=d.Q[s].map(()=>+(Math.random()*2-1).toFixed(2))
 else if(d.A)d.A=d.A.map(row=>row.map(()=>Math.floor(Math.random()*9)))
 else if(d.type==='distribution')d.seed=1+Math.floor(Math.random()*999998)
 else {const input=$('controls').querySelector('input');if(!input){if(last(d))setStep(Math.floor(Math.random()*(last(d)+1)));return}
 input.value=+input.min+Math.floor(Math.random()*(input.max-input.min)/input.step)*input.step;input.dispatchEvent(new Event('input'))}
 init()
}).id='random'
btn('tools',t('重置','Reset'),()=>{record();root=clone(raw);poses=[];bookmarks=[];init()})
for(let i of [0,1])btn('tools',i?'↷':'↶',()=>{let [u,v]=i?[redo,undo]:[undo,redo];if(u.length){v.push(clone(saveState()));restore(u.pop())}})
btn('tools','◐',()=>{dark=!dark;document.body.classList.toggle('dark',dark)})
btn('tools','⛶',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())
btn('tools',t('清晰度','Quality'),()=>{let modes=['auto','fast','balanced','high'];d.quality=modes[(modes.indexOf(d.quality)+1)%4];saveState();init();$('err').textContent=d.quality}).id='quality'
btn('tools',t('保存','Save'),()=>{try{localStorage.setItem(key,JSON.stringify(saveState()));$('err').textContent='✓'}catch(e){$('err').textContent=e.message}})
btn('tools',t('恢复','Restore'),()=>{try{record();restore(JSON.parse(localStorage.getItem(key)))}catch(e){$('err').textContent=e.message}})
btn('tools',t('导出','Export'),()=>{let a=document.createElement('a');a.download='snapshot.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(saveState())]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)})
btn('tools',t('导入','Import'),()=>$('file').click())
$('file').onchange=async e=>{try{record();restore(JSON.parse(await e.target.files[0].text()))}catch(e){$('err').textContent=e.message}}
$('apply').onclick=()=>{try{let o=clone(saveState()),v=JSON.parse($('json').value);if(o.root.views)o.root.views[idx]=v;else o.root=v;record();restore(o)}catch(e){$('err').textContent=e.message}}
$('layout').onchange=e=>{d.layout=e.target.value;init()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
document.onkeydown=e=>{if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return
 if(lessonUI&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();$(e.key==='ArrowRight'?'next':'prev').click();return}
 if(e.target.tagName==='BUTTON')return
 if(e.key===' '){e.preventDefault();$('play')?.click()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){pause();setStep(s+(e.key==='ArrowRight'?1:-1));if(d.Q)syncQ()}}
btn('tools','FPS',()=>{if(stats.interval){clearInterval(stats.interval);stats.interval=null;$('fps').textContent='';return}
 stats.interval=setInterval(()=>{let v=stats.gaps.slice(-90).sort((a,b)=>a-b);$('fps').textContent='p95 '+f(v[Math.floor(v.length*.95)])+' ms · '+f(1000/v[Math.floor(v.length/2)])+' FPS'},500)})
init()



