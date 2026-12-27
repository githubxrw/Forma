import {attend} from '../modules/math.mjs'
import {lesson,matrixScene} from './lesson.mjs'
import {last} from './steps.mjs'
const $=id=>document.getElementById(id)
export function director(d,en,change,start,remember,speed,store,record){
 const t=(z,e)=>en?e:z,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 let s=start,frames=lesson(d,s,en),pos=Number.isInteger(remember)&&remember>=0?Math.min(remember,frames.length-1):0,running=false,animations=[],clock,stamp,remaining=0,loop=false
 let guide=$('guide'),bar=$('bar')
 guide.innerHTML='<div class="chapters"></div><div class="passage"></div><div class="anchors"></div><div class="tryit"></div>'
 bar.innerHTML='<button id="prev"></button><button id="play"></button><button id="next"></button><input id="time" type="range" min="0" step="1"><select id="tempo"></select><button id="repeat"></button>'
 $('prev').textContent=t('上一步','Back');$('next').textContent=t('下一步','Next')
 $('time').ariaLabel=t('推导进度','Progress')
 for(let x of [.25,.5,.75,1,1.5,2,4])$('tempo').add(new Option(x+'×',x))
 $('tempo').value=String(speed)
 $('repeat').textContent=t('重看','Replay')
 if(last(d)){
 let label=document.createElement('label'),box=document.createElement('input')
 label.className='continuous';box.type='checkbox';box.onchange=()=>loop=box.checked
 label.append(box,t('连续播放','Continue'));bar.append(label)
 }
 function animate(el,keyframes,duration=950,delay=0){
 if(!el||reduce)return
 let a=el.animate(keyframes,{duration,delay,fill:'both',easing:'cubic-bezier(.37,0,.19,1)'})
 a.playbackRate=speed;animations.push(a)
 }
 function clear(){animations.forEach(a=>a.cancel());animations=[]}
 function motion(frame){
 const svg=$('plot').querySelector('svg')
 if(!svg)return;svg.querySelectorAll('.packet').forEach(e=>e.remove())
 for(let el of svg.querySelectorAll('[data-move]')){
 const [x,y]=el.dataset.move.split(',').map(Number)
 let end=el.classList.contains('incoming')?0:1
 animate(el,[{transform:'translate('+x+'px,'+y+'px)',opacity:.8},{offset:.76,opacity:1},{transform:'translate(0,0)',opacity:end}],frame.kind==='write'?1450:1000)
 }
 for(let el of svg.querySelectorAll('.arrived'))animate(el,[{opacity:0},{opacity:1}],300,870)
 if(d.Q){
 const bar=svg.querySelectorAll(':scope > rect')
 bar.forEach((r,i)=>{r.style.opacity=frame.kind==='Softmax'||frame.kind==='V'&&i===frame.k?1:.16
 if(frame.kind==='Softmax'){r.style.transformBox='fill-box';animate(r,[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],970,i*110)}})
 if(frame.kind==='V'||frame.kind==='Output'){
 const group=svg.querySelector('[data-symbol="Output"]')
 const targets=[...group.querySelectorAll('text')].slice(1)
 const source=svg.querySelector('[data-symbol="V"]')
 const src=[...source.querySelectorAll('text')].slice(1)
 const weights=svg.querySelector('[data-symbol="Softmax"]')
 const ws=[...weights.querySelectorAll('text')].slice(1)
 const send=(from,to,delay,value)=>{let copy=from.cloneNode(true);if(value!=null)copy.textContent=+value.toFixed(3);copy.classList.add('packet');copy.setAttribute('fill','#bb581c');svg.append(copy)
 let dx=to.getAttribute('x')-from.getAttribute('x'),dy=to.getAttribute('y')-from.getAttribute('y')
 animate(copy,[{opacity:1,transform:'translate(0,0)'},{offset:.8,opacity:1},{opacity:0,transform:'translate('+dx+'px,'+dy+'px)'}],1300,delay)}
 if(!reduce&&frame.kind==='V')send(ws[s*d.K.length+frame.k],src[frame.k*d.V[0].length],0)
 if(!reduce&&frame.kind==='Output'){const w=attend(d).weights[s];src.forEach((el,i)=>{const r=Math.floor(i/d.V[0].length),c=i%d.V[0].length;send(el,targets[s*d.V[0].length+c],r*175,w[r]*d.V[r][c])})}
 }
 const groups=svg.querySelectorAll('g[data-symbol]')
 for(let g of groups){
 const name=g.dataset.symbol,active=name===frame.kind
 g.style.opacity=active?'1':'.27'
 if(active){
 let cells=[...g.querySelectorAll('rect')],row=['K','V'].includes(name)?frame.k:s
 cells.forEach((el,i)=>{if(Math.floor(i/(cells.length/(name==='K'||name==='V'?d.K.length:d.Q.length)))===row){
 el.setAttribute('opacity','.55');animate(el,[{opacity:.05},{opacity:.75}],700,50*(i%7))
 }})
 }}
 }
 if(frame.kind==='message'&&!reduce){
 let src=svg.querySelector('circle[data-id="'+frame.k+'"]'),dst=svg.querySelector('circle[data-id="'+s+'"]')
 let x=+dst.getAttribute('cx')-src.getAttribute('cx'),y=+dst.getAttribute('cy')-src.getAttribute('cy')
 let packet=src.cloneNode();packet.classList.add('packet');packet.removeAttribute('data-id');packet.setAttribute('r',10);packet.setAttribute('fill','#e68437');svg.append(packet)
 animate(packet,[{transform:'translate(0,0)'},{transform:'translate('+x+'px,'+y+'px)'}],1650)
 }
 let lines=[]
 if(frame.kind==='projection')lines=[...svg.querySelectorAll('line[stroke-width="9"],line[stroke-dasharray="5 4"]')]
 if(frame.kind==='path')lines=[svg.querySelectorAll('polyline')[frame.k+1]]
 for(let e of lines)if(e){let L=e.getTotalLength();animate(e,[{strokeDasharray:L+' '+L,strokeDashoffset:L},{strokeDasharray:L+' '+L,strokeDashoffset:0}],1350)}
 if(frame.kind==='bins')svg.querySelectorAll('rect').forEach((el,i)=>{el.style.transformOrigin='center bottom';el.style.transformBox='fill-box';animate(el,[{transform:'scaleY(0)'},{transform:'scaleY(1)'}],690,i*25)})
 if(frame.kind==='plane')svg.querySelectorAll('circle').forEach((el,i)=>el.style.opacity=Math.floor(i/2)===frame.k?'1':'.2')
 if(frame.kind==='span'){let bar=svg.querySelectorAll('rect')[s];if(bar){bar.style.transformBox='fill-box';animate(bar,[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],1250)}}
 }
 function paint(move=true){
 clear();frames=lesson(d,s,en);pos=Math.min(pos,frames.length-1)
 let frame=frames[pos];remaining=frame.ms
 if(d.A){
 $('plot').innerHTML=matrixScene(d,s,frame,en)
 let edit=guide.querySelector('.tryit')
 let i=Math.floor(s/d.B[0].length),j=s%d.B[0].length,k=frame.k
 edit.replaceChildren()
 let title=document.createElement('small');title.textContent=t('动手试一试','Experiment');edit.append(title)
 let row=document.createElement('div');row.className='factors';edit.append(row)
 for(let [M,r,c,name] of [[d.A,i,k,'A'],[d.B,k,j,'B']]){
 let label=document.createElement('label'),input=document.createElement('input')
 label.textContent=name+'['+(r+1)+','+(c+1)+']'
 input.type='number';input.step='any';input.min=-1000;input.max=1000;input.value=M[r][c]
 input.onfocus=pause
 input.onchange=()=>{if(!input.value||!input.validity.valid){input.value=M[r][c];return}
 record();M[r][c]=+input.value;$('json').value=JSON.stringify(d,null,2);seek(2*k+2)}
 label.append(input);row.append(label)
 }
 }
 $('stage').textContent=(d.A?'C['+(Math.floor(s/d.B[0].length)+1)+', '+(s%d.B[0].length+1)+']   ·   ':'')+t('第 ','Step ')+(pos+1)+' / '+frames.length+'   ·   '+frame.title
 $('time').max=frames.length-1;$('time').value=pos
 $('values').textContent=frame.value;$('work').hidden=true
 let list=guide.querySelector('.chapters');list.replaceChildren()
 const titles=[...new Set(frames.map(v=>v.title))]
 for(let title of titles){
 let button=document.createElement('button');button.textContent=title;button.className=frame.title===title?'active':''
 button.onclick=()=>seek(frames.findIndex(v=>v.title===title));list.append(button)
 }
 let passage=guide.querySelector('.passage')
 passage.textContent=frame.text
 const anchors=guide.querySelector('.anchors');anchors.replaceChildren()
 frames.forEach((v,i)=>{let b=document.createElement('button');b.title=v.title+' · '+v.value;b.textContent=i+1;b.className=pos===i?'active':'';b.onclick=()=>seek(i);anchors.append(b)})
 $('prev').disabled=pos===0&&s===0;$('next').disabled=pos===frames.length-1&&s===last(d)
 $('play').textContent=running?'Ⅱ':'▶';$('play').ariaLabel=running?t('暂停','Pause'):t('播放','Play')
 if(move)motion(frame)
 }
 function schedule(){
 clearTimeout(clock)
 if(!running)return
 stamp=performance.now()
 clock=setTimeout(()=>{if(pos===frames.length-1&&(!loop||s===last(d))){running=false;$('play').textContent='▶';remaining=0;return}advance(1)},remaining/speed)
 }
 function pause(){
 if(running){remaining=Math.max(0,remaining-(performance.now()-stamp)*speed);running=false}
 clearTimeout(clock);animations.forEach(a=>{if(a.playState==='running')a.pause()});$('play').textContent='▶'
 }
 function seek(n){pause();pos=n;paint()}
 function advance(dir){
 let next=pos+dir
 if(next>=0&&next<frames.length){pos=next;paint();schedule()}
 else if(s+dir>=0&&s+dir<=last(d)){pos=dir<0?999:0;change(s+dir)}
 }
 function toggle(){
 if(running)return pause()
 if(!remaining||pos===frames.length-1&&animations.every(a=>a.playState==='finished'))seek(0)
 running=true;animations.forEach(a=>{if(a.playState==='paused')a.play()});$('play').textContent='Ⅱ';schedule()
 }
 $('tempo').onchange=()=>{const was=running;pause();speed=+$('tempo').value;store(speed);animations.forEach(a=>a.playbackRate=speed);if(was)toggle()}
 $('prev').onclick=()=>{pause();advance(-1)}
 $('next').onclick=()=>{pause();advance(1)}
 $('play').onclick=toggle;$('repeat').onclick=()=>{seek(0);toggle()}
 $('time').oninput=e=>seek(+e.target.value)
 $('plot').onclick=e=>{let cell=e.target.closest('[data-cell]');if(cell){pause();pos=0;change(+cell.dataset.cell)}}
 return {pause,position:()=>pos,update(n){s=n;paint();schedule()},jump(n){pause();pos=0;change(n)},dispose(){pause();clear();$('plot').onclick=null;guide.replaceChildren()}}
}

