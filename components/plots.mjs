import {dot,attend,product,schedule} from '../modules/math.mjs'
export const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const f=x=>Number.isFinite(x)?+x.toFixed(3):'—'
export function plot(d,s,hist){
 let body='',read='',math='',a='#4478ca',b='#089987',c='#dc8539',mut='var(--grid)',ink='currentColor'
 const line=(x,y,X,Y,color=mut,w=2,dash='')=>body+='<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+color+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>'
 const txt=(x,y,t,color=ink,size=17,id='')=>body+='<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" text-anchor="middle" data-id="'+id+'">'+esc(t)+'</text>'
 const rect=(x,y,w,h,col,opacity=1)=>body+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5" fill="'+col+'" opacity="'+opacity+'"/>'
 const circle=(x,y,r,col,id='')=>body+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" data-id="'+id+'"/>'
 function arrow(x,y,X,Y,col){line(x,y,X,Y,col,3);let t=Math.atan2(Y-y,X-x);for(let u of [-.48,.48])line(X,Y,X-12*Math.cos(t+u),Y-12*Math.sin(t+u),col,3)}
 function path(points,col){body+='<polyline fill="none" stroke="'+col+'" stroke-width="3" points="'+points.join(' ')+'"/>'}
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
 function axes(x,y){line(25,y,775,y);line(x,18,x,398);txt(785,y,'x');txt(x,15,'y')}
 function matrix(M,x,y,w,h,title,active,col){
 body+='<g data-symbol="'+title+'">';txt(x+w/2,y-12,title,col)
 M.forEach((r,i)=>r.forEach((v,j)=>{let W=w/r.length,H=h/M.length,X=x+j*W,Y=y+i*H,on=active(i,j)
 rect(X,Y,W-2,H-2,col,on?.75:.13);let t=String(f(v));txt(X+W/2,Y+H/2+5,t,ink,Math.min(16,1.6*W/t.length,H*.62))}));body+='</g>'
 }
 switch(d.type){
 case 'vector':{
 const scale=186/Math.max(6,Math.hypot(...d.a),Math.hypot(...d.b)),A=d.a,B=d.b,ab=dot(A,B),aa=dot(A,A),bb=dot(B,B),p=B.map(v=>v*ab/(bb||1)),X=x=>400+x*scale,Y=y=>210-y*scale
 for(let i=-6;i<=6;i++){line(400+i*31,24,400+i*31,396);line(214,210-i*31,586,210-i*31)}
 axes(400,210)
 if(bb){line(X(A[0]),Y(A[1]),X(p[0]),Y(p[1]),c,2,'5 4');line(400,210,X(p[0]),Y(p[1]),c,9)}
 ;[A,B].forEach(([x,y],i)=>{let col=i?b:a;arrow(400,210,X(x),Y(y),col);circle(X(x),Y(y),8,col,i?'b':'a');txt(X(x)+18,Y(y)+16,i?'b':'a',col)})
 let t=Math.atan2(A[1],A[0]),u=Math.atan2(B[1],B[0])-t;u=Math.atan2(Math.sin(u),Math.cos(u))
 if(aa*bb)path(seq(41,i=>[X(1.2*Math.cos(t+i*u/40)),Y(1.2*Math.sin(t+i*u/40))]),c)
 read='|a| = '+f(Math.sqrt(aa))+'   |b| = '+f(Math.sqrt(bb))+'   θ = '+(aa*bb?f(Math.abs(u)*180/Math.PI)+'°':'—')+'   projᵦ a = '+(bb?p.map(f):'—')
 math='a^T b='+f(ab);break}
 case 'function':case 'custom':case 'gradient':{
 let g=d.type==='gradient',fn=x=>g?x*x:d.coeff[0]*x*x+d.coeff[1]*x+d.coeff[2]
 let paths=g?[d.rate,d.other].map(r=>seq(s+1,i=>{let x=d.start*(1-2*r)**i;return [x,x*x]})):[]
 let R=g?Math.max(4,...paths.flat().map(v=>Math.abs(v[0]))):4
 let pts=d.points||seq(201,i=>{let x=R*(i/100-1);return [x,fn(x)]})
 let range=j=>{let v=pts.map(p=>p[j]),l=Math.min(0,...v),h=Math.max(0,...v);return x=>(x-l)/(h-l||1)}
 let rx=range(0),ry=range(1),X=x=>70+650*rx(x),Y=y=>365-312*ry(y),map=([x,y])=>[X(x),Y(y)]
 axes(X(0),Y(0));path(pts.map(map),a)
 for(let j of [0,pts.length-1])txt(X(pts[j][0]),392,f(pts[j][0]))
 txt(49,40,f(Math.max(...pts.map(p=>p[1]))))
 if(g){paths.forEach((p,j)=>{path(p.map(map),j?c:b);circle(...map(p.at(-1)),7,j?c:b);txt(300+j*220,36,(j?'B':'A')+'  x = '+f(p.at(-1)[0]),j?c:b)})
 math='x_{t+1}=(1-2\\eta)x_t';read='t = '+s+'   A η='+d.rate+'    B η='+d.other}
 else if(!d.points){let x=d.x,k=2*d.coeff[0]*x+d.coeff[1];line(X(-4),Y(fn(x)+k*(-4-x)),X(4),Y(fn(x)+k*(4-x)),c,3);circle(X(x),Y(fn(x)),7,b);math="f'("+x+")="+f(k);read='f(x) = '+f(fn(x))+'   [a,b,c] = '+d.coeff}
 else read='n = '+pts.length
 break}
 case 'matrix':{
 let M=product(d.A,d.B),i=Math.floor(s/M[0].length),j=s%M[0].length

 const H=Math.min(54,205/Math.max(d.A.length,d.B.length)),centers=[141,400,659]
 ;[d.A,d.B,M].forEach((m,k)=>{
 const w=Math.min(59,192/m[0].length),h=m.length*H,W=w*m[0].length,x=centers[k]-W/2,y=195-h/2,col=[a,b,c][k]
 txt(centers[k],47,['A','B','C'][k]+'   ·   '+m.length+' × '+m[0].length,col,19)
 for(let side of [-1,1]){
 let u=centers[k]+side*(W/2+7)
 line(u,y-3,u,y+h+3,ink,1.7)
 for(let v of [y-3,y+h+3])line(u,v,u-side*9,v,ink,1.7)
 }
 m.forEach((row,r)=>row.forEach((v,l)=>{
 let active=k===0?r===i:k===1?l===j:r===i&&l===j
 let X=x+l*w,Y=y+r*H
 if(active)rect(X+1,Y+2,w-2,H-4,k===2?'#bb581c':col,k===2?1:.16)
 let label=String(f(v))
 txt(X+w/2,Y+H/2+7,label,k===2&&active?'white':ink,Math.min(24,H*.66,w*1.48/label.length),k===2?r*m[0].length+l:'')
 }))
 txt(centers[k],348,d.lang==='en'?['Row '+(i+1),'Column '+(j+1),'Result'][k]:['第 '+(i+1)+' 行','第 '+(j+1)+' 列','结果  C ('+(i+1)+', '+(j+1)+')'][k],col,18)
 })
 txt(270,201,'×',ink,26);txt(530,201,'=',ink,26)
 read=d.A[i].map((x,k)=>x+' × '+(d.B[k][j]<0?'('+d.B[k][j]+')':d.B[k][j])).join(' + ')+' = '+f(M[i][j]);math='C_{'+(i+1)+','+(j+1)+'}=\\sum_k A_{ik}B_{k j}';break}
 case 'attention':{
 let {weights:w,scores,out}=attend(d)
 matrix(d.Q,10,40,240,130,'Q',i=>i===s,a);matrix(d.K,280,40,240,130,'K',()=>false,b);matrix(d.V,550,40,240,130,'V',()=>false,c)
 matrix(w,10,242,245,155,'Softmax',i=>i===s,a);matrix(out,550,242,240,155,'Output',i=>i===s,c)
 w[s].forEach((v,i)=>{let y=230+i*25;rect(280,y,180*v,16,b);txt(493,y+13,f(v),b,14)})
 read='q'+(s+1)+'   scores = ['+scores[s].map(f).join(', ')+']   O = ['+out[s].map(f).join(', ')+']   Σα = '+f(w[s].reduce((x,y)=>x+y));math='O=\\mathrm{softmax}(QK^T/(T\\sqrt{d_k}))V';break}
 case 'rope':{
 d.freq.forEach((v,i)=>{let W=800/d.freq.length,x=(i+.5)*W,r=W*.39
 circle(x,200,r,mut);circle(x,200,r-2,'var(--paper)');line(x-r,200,x+r,200);line(x,200-r,x,200+r)
 ;[d.m,d.n].forEach((p,j)=>arrow(x,200,x+r*Math.cos(p*v),200-r*Math.sin(p*v),j?b:a))
 txt(x,35,'ω = '+v);txt(x,365,'cos Δ = '+f(Math.cos((d.n-d.m)*v)))})
 read='Q (m) = '+d.m+'    K (n) = '+d.n;math='\\Delta \\theta=(n-m)\\omega';break}
 case 'distribution':{
 if(!hist)break
 let max=Math.max(...hist.bins);hist.bins.forEach((v,i)=>rect(60+i*17,360-v/max*300,15,v/max*300,a))
 line(400,38,400,362,c,2,'4 4');[0,.5,1].forEach(v=>txt(60+v*680,390,v));txt(38,58,max)
 math='\\mathrm{Var}(\\bar X)=1/(12n)';read='N = '+d.count+'   mean = '+f(hist.mean)+'    Var = 1/'+(12*d.size);break}
 case 'simulation':{
 let t=s/30,w=Math.sqrt(9.81/d.length),u=d.amplitude*Math.PI/180*Math.cos(w*t),L=75*d.length
 line(400,45,400,360,mut,2,'4 4');line(310,45,490,45,ink,4);line(400,45,400+L*Math.sin(u),45+L*Math.cos(u),a,3);circle(400+L*Math.sin(u),45+L*Math.cos(u),15,b);read='t = '+f(t)+' s    θ = '+f(u*180/Math.PI)+'°';math='T=2\\pi\\sqrt{L/g}='+f(2*Math.PI/w)+'\\,s';break}
 case 'schedule':{
 let {ops,machines,total}=schedule(d);machines.forEach((_,j)=>txt(42,83+j*68,'M'+(j+1)))
 ops.forEach(({m,i,j,start,finish},k)=>{let x=80+start*680/total,w=(finish-start)*680/total;rect(x,51+m*68,w,48,[a,b,c,'#ba80dd'][i],k===s?1:.48);if(w>34)txt(x+w/2,81+m*68,'J'+(i+1)+'.'+(j+1),ink,12)})
 txt(80,400,0);txt(750,400,f(total));let o=ops[s];read='J'+(o.i+1)+'.'+(o.j+1)+' → M'+(o.m+1)+'   ['+f(o.start)+', '+f(o.finish)+']';math='C_{max}='+f(total);break}
 case 'comparison':{
 const M=Math.max(...d.left,...d.right,1)
 d.labels.forEach((l,i)=>{let y=45+350*i/d.labels.length;txt(110,y+17,l,ink,Math.min(16,180/l.length));[d.left[i],d.right[i]].forEach((v,j)=>{rect(218,y+j*17,v/M*485,14,j?b:a);txt(745,y+j*17+12,f(v),ink,13)})})
 d.series.forEach((l,i)=>txt(310+i*220,25,l,i?b:a));break}
 case 'graph':{
 let p=d.labels.map((_,i)=>[400+290*Math.cos(i*6.283/d.labels.length),210+155*Math.sin(i*6.283/d.labels.length)]),inbound=[]
 for(let [i,j] of d.edges){let [x,y]=p[i],[X,Y]=p[j],t=Math.atan2(Y-y,X-x);arrow(x,y,X-34*Math.cos(t),Y-34*Math.sin(t),j===s?b:mut);if(j===s)inbound.push(d.values[i])}
 p.forEach(([x,y],i)=>{circle(x,y,32,i===s?a:mut,i);txt(x,y-1,d.labels[i],ink,Math.min(15,58/d.labels[i].length),i);txt(x,y+17,d.values[i],ink,13,i)})
 read=d.labels[s]+' ← ['+inbound+']   mean = '+f(inbound.reduce((v,x)=>v+x,0)/inbound.length);break}
 default:{
 let pos=i=>[145+255*(Math.floor(i/3)%2?2-i%3:i%3),85+123*Math.floor(i/3)]
 d.labels.forEach((v,i)=>{let [x,y]=pos(i);if(i){let [X,Y]=pos(i-1),u=Math.sign(x-X);arrow(X+u*95,Y+(u?0:31),x-u*95,y-(u?0:31),b)}
 rect(x-94,y-30,188,60,a,i===s?.78:.12);txt(x,y+6,v,ink,Math.min(17,175/v.length),i)})
 read=(s+1)+' / '+d.labels.length+'   '+d.labels[s]
 }}
 return {svg:'<svg viewBox="0 0 800 420" aria-label="'+esc(d.title)+'">'+body+'</svg>',read,math}
}

