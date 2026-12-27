import * as T from 'three'
export function space(host,d,stats){
 const canvas=document.createElement('canvas')
 let gl=canvas.getContext('webgl2',{antialias:false,alpha:true})
 if(!gl){host.textContent='WebGL2 unavailable · 2D';return null}
 const r=new T.WebGLRenderer({canvas,context:gl,alpha:true}),root=new T.Scene(),group=new T.Group(),cam=new T.OrthographicCamera(-2,2,2,-2,.1,50),pers=new T.PerspectiveCamera(36,1,.1,50)
 host.append(canvas);root.add(group)
 let camera=cam,az=.7,el=.53,zoom=1,px=0,py=0,drag=null,frame=0,w,h,ratio=1,dirty=true,start=0,last=0,level=1,active=true
 const v=(x,y,z)=>new T.Vector3(x,z,y)
 const materials=new Map()
 function line(pts,color,opacity=1){
 const id=color+'_'+opacity
 if(!materials.has(id))materials.set(id,new T.LineBasicMaterial({color,opacity,transparent:opacity<1}))
 group.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),materials.get(id)))
 }
 function clear(){for(let x of group.children)x.geometry.dispose();group.clear()}
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
 let tips=[]
 function mesh(){
 clear()
 if(d.type==='attention'){
 let q=d.Q[step],keys=d.K,r=1.53/Math.max(.001,...[q,...keys].map(x=>Math.hypot(...x)))
 tips=[q,...keys].map(p=>v(...p).multiplyScalar(r))
 tips.forEach((p,i)=>{
 let color=i?0x0bb497:0x4285f4
 let axis=p.clone().normalize(),side=axis.clone().cross(Math.abs(axis.y)<.8?v(0,0,1):v(1,0,0)).normalize().multiplyScalar(.045)
 let end=p.clone().addScaledVector(axis,-Math.min(.12,p.length()*.4))
 line([v(0,0,0),p,p,end.clone().add(side),p,end.clone().sub(side)],color)
 })
 let grid=[]
 for(let j=-6;j<=6;j++)grid.push(v(j/4,-1.5,0),v(j/4,1.5,0),v(-1.5,j/4,0),v(1.5,j/4,0))
 line(grid,0x8595ae,.28)
 line([v(-1.7,0,0),v(1.7,0,0),v(0,-1.7,0),v(0,1.7,0),v(0,0,-1.8),v(0,0,1.8)],0x8595ae)
 return
 }
 const grad=d.type==='gradient',R=grad?1.45:1.2
 for(let k of grad?[0]:[-.5,0,.5]){
 let points=[],P=(x,y)=>v(x,y,k+(grad?.72:d.alpha)*(x*x+y*y)-(grad?.65:0))
 for(let i=0;i<32;i++)for(let j=0;j<48;j++){
 let a=2*Math.PI*i/32,b=2*Math.PI*j/48,t=R*i/32
 if(i%2===0)points.push(P(t*Math.cos(b),t*Math.sin(b)),P(t*Math.cos(b+Math.PI/24),t*Math.sin(b+Math.PI/24)))
 if(j<24)points.push(P(R*j/24*Math.cos(a),R*j/24*Math.sin(a)),P(R*(j+1)/24*Math.cos(a),R*(j+1)/24*Math.sin(a)))
 }
 line(points,k?0x86a7b7:0x0baa95,k?.3:.9)
 }
 line([v(-1.7,0,0),v(1.7,0,0),v(0,-1.7,0),v(0,1.7,0),v(0,0,-1.8),v(0,0,1.8)],0x8595ae)
 if(!grad)line([v(.6,.4,.52),v(.6,.4,d.alpha*.52)],0xf39232)
 }
 let tags=(d.Q?['x','y','z','Q',...d.K.map((_,i)=>'K'+(i+1))]:['x','y','z',d.type==='surface'?'● P':'● A','● B']).map(t=>{let e=document.createElement('span');e.textContent=t;host.append(e);return e})
 let step=0
 function updateTags(){
 let m=d.start/4,point=rate=>{let x=m*(1-2*rate)**step;return v(x,0,.72*x*x-.65)}
 let pts=[v(1.75,0,0),v(0,1.75,0),v(0,0,1.85),d.type==='surface'?v(.6,.4,.52):point(d.rate),d.type==='surface'?null:point(d.other)]
 if(d.Q)pts=[...pts.slice(0,3),...tips];tags.forEach((e,i)=>{let p=pts[i]?.project(camera);e.hidden=!p||Math.abs(p.x)>1||Math.abs(p.y)>1;if(!e.hidden)e.style.transform='translate('+((p.x+1)*w/2-5)+'px,'+((1-p.y)*h/2-10+(i===4?15:0))+'px)'})
 }
 function draw(t){
 frame=0;if(!active||!w||!h)return
 if(dirty){r.setPixelRatio(ratio);r.setSize(w,h,false);dirty=false}
 let R=2.15/zoom
 cam.left=-R*w/h;cam.right=-cam.left;cam.top=R;cam.bottom=-R
 pers.aspect=w/h;pers.zoom=zoom
 camera.updateProjectionMatrix()
 camera.position.set(7*Math.sin(az)*Math.cos(el),7*Math.sin(el),7*Math.cos(az)*Math.cos(el));camera.lookAt(0,0,0)
 camera.setViewOffset(w,h,-px,-py,w,h)
 r.render(root,camera);updateTags()
 let now=performance.now();stats.frames++;stats.pose=[az,el,zoom,px,py];stats.time=now
 if(start){stats.latency.push(now-start);start=0}
 if(drag&&last&&t-last<200){stats.gaps.push(t-last);if(d.quality==='auto'&&t-last>29&&ratio>0.75&&++level%5===0){ratio=Math.max(.75,ratio*.8);dirty=true}}
 last=drag?t:0
 if(stats.gaps.length>8000)stats.gaps.splice(0,4000)
 if(stats.latency.length>8000)stats.latency.splice(0,4000)
 }
 function request(){if(!frame)frame=requestAnimationFrame(draw)}
 function resize(){w=host.clientWidth;h=host.clientHeight;ratio=Math.min(devicePixelRatio,d.quality==='fast'?.75:d.quality==='high'?2:1.25);dirty=true;request()}
 const observer=new ResizeObserver(resize);observer.observe(host)
 canvas.onpointerdown=e=>{if(drag)return;canvas.setPointerCapture(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY,az,el,px,py,e.shiftKey||e.button===2];last=0;stats.drag=true}
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointermove=e=>{if(!drag||e.pointerId!==drag[0])return;let dx=e.clientX-drag[1],dy=e.clientY-drag[2]
 if(drag[7]){px=drag[5]+dx;py=drag[6]+dy}else{az=drag[3]-dx*.008;el=Math.max(-1.566,Math.min(1.566,drag[4]+dy*.008))}
 start=e.timeStamp;request()}
 function stop(e){if(!drag||e.pointerId!==drag[0])return;drag=null;stats.drag=false;stats.up=e.timeStamp;stats.end=[az,el,zoom,px,py];last=0;if(ratio<1&&d.quality==='auto')resize()}
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=stop
 canvas.onwheel=e=>{e.preventDefault();zoom=Math.min(5,Math.max(.4,zoom*Math.exp(-e.deltaY*.001)));request()}
 mesh();resize()
 return {view(t){if(t==='perspective')camera=camera===cam?pers:cam;else{[az,el,zoom=1,px=0,py=0]=Array.isArray(t)?t:({front:[0,0],side:[1.571,0],top:[0,1.57],home:[.7,.53]})[t]}request()},get:()=>[az,el,zoom,px,py],update(s,rebuild){step=s;if(rebuild||d.Q)mesh();request()},dispose(){active=false;cancelAnimationFrame(frame);observer.disconnect();clear();materials.forEach(m=>m.dispose());r.dispose();r.forceContextLoss();host.replaceChildren()}}
}
