import {f,esc} from '../components/plots.mjs'
import {attend,dot,product,schedule} from '../modules/math.mjs'
export const guided=d=>['matrix','attention','graph','vector','gradient','distribution','schedule','rope'].includes(d.type)
const fmt=x=>Math.abs(x)>0&&Math.abs(x)<.001?x.toExponential(2):String(f(x))
const par=x=>x<0?'('+fmt(x)+')':fmt(x)
export function lesson(d,s,en){
 const t=(z,e)=>en?e:z,frames=[]
 function add(title,text,value,kind='',k=0,ms=3200){frames.push({title,text,value,kind,k,ms})}
 if(d.A){
 let j=s%d.B[0].length,i=Math.floor(s/d.B[0].length),a=d.A[i],b=d.B.map(r=>r[j]),p=a.map((x,k)=>x*b[k]),sum=p.reduce((a,b)=>a+b,0),name='C['+(i+1)+', '+(j+1)+']'
 add(t('确定位置','Select'),t('先看目标格的行号和列号。蓝色的行与绿色的列有相同数量的元素。','Match the blue row to the green column by their shared dimension.'),'A['+(i+1)+', :] × B[:, '+(j+1)+']','select')
 p.forEach((v,k)=>{
 let eq=par(a[k])+' × '+par(b[k])
 add(t('配对','Pair'),t('从左向右数第 '+(k+1)+' 项，与从上向下数第 '+(k+1)+' 项配对。','Match position '+(k+1)+' across the row and down the column.'),eq,'pair',k,2300)
 add(t('相乘','Multiply'),t('只乘这一对。'+(v===0?'乘积为零，这一项不会改变总和。':'把乘积留在下方，等所有项算完再相加。'),'Multiply this pair. Keep the product below for the final sum.'),eq+' = '+fmt(v),'times',k,2400)
 })
 let total=0
 p.forEach((v,k)=>{let prev=total;total+=v;add(t('累加','Sum'),t('把第 '+(k+1)+' 个乘积加入小计。原来的行和列仍保留在上方。','Add product '+(k+1)+' to the running total.'),fmt(prev)+' + '+par(v)+' = '+fmt(total),'add',k,2000)})
 add(t('写入结果','Write'),t('把总和送回目标格。改变行号或列号，就能用同样的方法计算下一个位置。','Return the sum to its cell. Pick another output to repeat.'),name+' = '+fmt(sum),'write',0,3800)
 }else if(d.Q){
 let {scores,weights,out}=attend(d),w=weights[s]
 add(t('选查询','Query'),t('用同一个查询逐一匹配所有键。','Match this query with every key.'),'Q = ['+d.Q[s].map(f)+']','Q')
 scores[s].forEach((x,k)=>add(t('算分数','Score'),t('点积除以键维度的平方根。','Scale the dot product by the square root of the key dimension.'),'Q · K'+(k+1)+' / √'+d.Q[s].length+' = '+fmt(x),'K',k))
 add(t('分配权重','Weight'),t('对分数除以温度再做 Softmax，各项权重和为 1。','Apply softmax after dividing by temperature. Weights sum to one.'),'α = ['+w.map(f)+']','Softmax')
 w.forEach((v,k)=>add(t('取值','Value'),t('将权重乘到对应的整行 V 上。','Scale this whole value row.'),fmt(v)+' × ['+d.V[k].map(f)+'] ≈ ['+d.V[k].map(x=>f(x*v))+']','V',k))
 add(t('聚合','Output'),t('将每一列的加权贡献分别相加。','Sum weighted contributions per column.'),'O = ['+out[s].map(f)+']','Output')
 }else if(d.edges){
 let ids=d.edges.filter(e=>e[1]===s).map(e=>e[0]),v=ids.map(i=>d.values[i])
 add(t('选目标','Target'),t('只沿指向当前节点的箭头收集信息。','Only incoming arrows contribute.'),d.labels[s]+' ← '+(ids.map(i=>d.labels[i]).join(', ')||'∅'),'target')
 ids.forEach(i=>add(t('传递','Send'),t('沿入边送来一个数值。','Follow the incoming edge.'),d.labels[i]+' → '+d.labels[s]+'   '+d.values[i],'message',i))
 if(ids.length)add(t('求均值','Mean'),t('把收到的值相加，再除以入边数量。','Divide the incoming sum by the number of edges.'),'('+v.map(par).join(' + ')+') / '+v.length+' = '+fmt(v.reduce((a,b)=>a+b,0)/v.length),'mean')
 }else if(d.type==='vector'){
 let a=d.a,b=d.b,p=dot(a,b),l=dot(b,b)
 add(t('辨认方向','Direction'),t('拖动蓝色端点，观察两个方向之间的夹角。','Drag the blue tip to change the angle.'),'a = ['+a+']    b = ['+b+']','angle')
 add(t('投影','Project'),t('沿垂线落到 b 所在直线。零向量无法确定投影方向。','Drop the perpendicular onto the line of b, if nonzero.'),l?'proj = ['+b.map(x=>f(x*p/l))+']':'—','projection')
 add(t('点积','Dot product'),t('投影的有向长度乘以 b 的长度，等于各分量乘积之和。','Sum component products.'),a.map((x,i)=>par(x)+' × '+par(b[i])).join(' + ')+' = '+fmt(p),'dot')
 }else if(d.type==='gradient'){
 const x=r=>d.start*(1-2*r)**Math.max(0,s-1)
 add(t('起点','Start'),t('比较两条路径在上一步的位置。','Compare the previous positions.'),'A '+fmt(x(d.rate))+'   B '+fmt(x(d.other)))
 for(let [k,r] of [d.rate,d.other].entries())add(t('参数更新','Update')+' '+(k?'B':'A'),t('梯度是当前位置的两倍。减去学习率乘梯度。','Subtract the rate times twice the current position.'),s?fmt(x(r))+' − '+r+' × '+par(2*x(r))+' ≈ '+fmt(x(r)*(1-2*r)):'x₀ = '+d.start,'path',k)
 }else if(d.type==='distribution'){
 add(t('抽样','Sample'),t('每组从均匀分布中独立抽取 n 个值。','Take n independent uniform samples per group.'),'n = '+d.size)
 add(t('分箱','Bin'),t('每组贡献一个均值，把均值落入相应区间。','Bin one sample mean per group.'),'N = '+d.count,'bins')
 add(t('比较离散度','Variance'),t('调整组内数量，观察均值向 0.5 集中。','Increase sample size to concentrate around 0.5.'),'Var = 1 / '+(12*d.size))
 }else if(d.freq){
 d.freq.forEach((w,i)=>add(t('旋转平面','Plane')+' '+(i+1),t('观察这一对向量。同步平移两个位置，角差保持不变。','Shift both positions. The relative angle stays fixed.'),'('+d.n+' − '+d.m+') × '+w+' = '+fmt((d.n-d.m)*w)+' rad','plane',i))
 }else if(d.jobs){
 let o=schedule(d).ops[s]
 add(t('分配机器','Assign'),t('在可选机器中选择最早完工者。','Choose the earliest finish.'),'J'+(o.i+1)+'.'+(o.j+1)+' → M'+(o.m+1))
 add(t('占用时间','Duration'),t('开始时间加加工时间，得到完工时刻。','Add processing time to the start.'),fmt(o.start)+' + '+fmt(o.finish-o.start)+' = '+fmt(o.finish),'span')
 }
 return frames
}

export function matrixScene(d,s,frame,en){
 const m=product(d.A,d.B),n=d.A[0].length,j=s%m[0].length,i=Math.floor(s/m[0].length),p=d.A[i].map((x,k)=>x*d.B[k][j])
 const {kind,k}=frame,blue='#397ccc',green='#099987',gold='#c66323',ink='currentColor',h=Math.min(43,176/Math.max(d.A.length,d.B.length)),origins=[[],[]]
 let out='',target
 const text=(x,y,v,col=ink,size=20,extra='')=>'<text x="'+x+'" y="'+y+'" fill="'+col+'" text-anchor="middle" dominant-baseline="central" font-size="'+size+'" '+extra+'>'+esc(v)+'</text>'
 const box=(x,y,w,H,col,o)=>'<rect x="'+(x-w/2)+'" y="'+(y-H/2)+'" width="'+w+'" height="'+H+'" rx="7" fill="'+col+'" opacity="'+o+'"/>'
 const fly=(from,to,label,col,size=22)=>'<g class="flight" data-move="'+[from[0]-to[0],from[1]-to[1]]+'">'+box(...to,Math.max(44,String(label).length*size*.62+10),34,'var(--paper)',1)+text(...to,label,col,size)+'</g>'
 ;[d.A,d.B,m].forEach((M,g)=>{
 const cx=[140,400,660][g],w=Math.min(52,194/M[0].length),x=cx-w*M[0].length/2,y=139-h*M.length/2,col=[blue,green,gold][g]
 out+=text(cx,21,'ABC'[g]+'   ·   '+M.length+' × '+M[0].length,col,17)
 for(let sign of [-1,1])out+='<path d="M '+(cx+sign*w*M[0].length/2)+' '+(y-4)+' h '+sign*7+' v '+(h*M.length+8)+' h '+(-sign*7)+'" fill="none" stroke="currentColor" stroke-width="1.6"/>'
 M.forEach((row,r)=>row.forEach((v,l)=>{
 let X=x+(l+.5)*w,Y=y+(r+.5)*h,id=r*row.length+l,on=g===0?r===i:g===1?l===j:id===s,focus=on&&g<2&&(g? r:l)===k&&['pair','times'].includes(kind)
 if(on&&g<2)origins[g][g?r:l]=[X,Y]
 if(on&&g===2)target=[X,Y]
 let value=g===2&&id>=s?'·':fmt(v)
 out+='<g '+(g===2?'data-cell="'+id+'"':'')+'>'
 if(g===2)out+=box(X,Y,w-1,h-1,col,0);if(on)out+=box(X,Y,w-2,h-2,col,focus?1:.14)
 out+=text(X,Y,value,focus?'white':ink,Math.min(22,h*.6,w*1.45/value.length))
 out+='</g>'
 }))
 })
 out+=text(270,139,'×')+text(530,139,'=')+'<path d="M35 250H765" stroke="var(--grid)"/>'
 const spacing=Math.min(177,727/n),at=q=>400+spacing*(q-(n-1)/2)
 for(let q=0;q<n;q++){
 const x=at(q),active=q===k,done=['add','write'].includes(kind)||q<k||q===k&&kind==='times'
 let a=fmt(d.A[i][q]),b=fmt(d.B[q][j]),font=Math.min(21,spacing*.61/Math.max(a.length,b.length))
 if(kind==='select'||!done&&!active){out+=text(x,298,'k = '+(q+1),'#8495a6',16);continue}
 let left=[x-spacing*.25,291],right=[x+spacing*.25,291]
 if(active&&kind==='pair')out+=fly(origins[0][q],left,a,blue,font)+fly(origins[1][q],right,b,green,font)
 else out+=text(...left,a,blue,font)+text(...right,b,green,font)
 out+=text(x,291,'×',ink,17)
 if(active&&kind==='times'){
 out+=fly(left,[x-9,338],a,blue,font).replace('class="flight"','class="flight incoming"')+fly(right,[x+9,338],b,green,font).replace('class="flight"','class="flight incoming"')
 }
 if(done){
 const val=fmt(p[q]),size=Math.min(22,spacing*1.37/val.length)
 out+=(active&&kind==='times'?text(x,338,val,gold,size,'class="arrived"'):text(x,338,val,kind==='add'&&q<=k?gold:ink,size))
 }
 }
 if(kind==='add'){
 let subtotal=fmt(p.slice(0,k+1).reduce((a,b)=>a+b,0))
 out+=box(400,402,224,48,gold,.1)+text(367,402,'Σ  =',gold,19)+fly([at(k),338],[430,402],fmt(p[k]),gold).replace('class="flight"','class="flight incoming"')+text(430,402,subtotal,gold,22,'class="arrived"')
 }
 if(kind==='write')out+=text(400,402,p.map(par).join(' + ')+' = '+fmt(m[i][j]),gold,Math.min(21,750/(p.map(par).join(' + ').length+5)))+fly([400,402],target,fmt(m[i][j]),gold,Math.min(21,h*.6,260/m[0].length/fmt(m[i][j]).length))
 return '<svg viewBox="0 0 800 440" aria-label="'+esc(d.title)+'">'+out+'</svg>'
}
