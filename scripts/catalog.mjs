import fs from 'node:fs'
const write=(p,x)=>fs.writeFileSync(p,typeof x==='string'?x:JSON.stringify(x,null,2))
const num=(minimum=-1000,maximum=1000)=>({type:'number',minimum,maximum}),int=(a,b)=>({...num(a,b),type:'integer'}),str={type:'string',minLength:1,maxLength:160},arr=(items,minItems=2,maxItems=12)=>({type:'array',items,minItems,maxItems}),pair=arr(num(),2,2),mat=arr(arr(num(),1,7),1,7),names=arr({...str,maxLength:18},2,9)
const common={formula:{...str,maxLength:280},title:str,source:{...str,maxLength:500},note:{...str,maxLength:500},lang:{enum:['zh','en']},step:int(0,1000),theme:{enum:['auto','dark','light']},quality:{enum:['auto','fast','balanced','high']},mode:{enum:['intuition','principle','experiment','engineering','research']},layout:{enum:['reading','focus','article','linked','compare','slides']},seed:int(1,999999),unit:str}
let all=[]
function add(type,title,fields,values,note){
 const data={type,title,...Object.fromEntries(Object.keys(fields).map((k,i)=>[k,values[i]])),note}
 const schema={type:'object',required:['type','title',...Object.keys(fields)],additionalProperties:false,properties:{type:{const:type},...fields,...common}}
 write('schemas/'+type+'.json',schema);write('examples/'+type+'.json',data);write('recipes/'+type+'.md','# '+title+'\n\n'+note+'\n\nInputs: '+Object.keys(fields).join(', ')+'. Check the baseline and vary one parameter. Explain the limiting case and avoid inferring real data from this example.\n')
 all.push(schema)
}
add('vector','向量点积与投影',{a:pair,b:pair},[[4,1],[2,3]],'拖动端点。保持 b 不变，把 a 转到与 b 垂直，观察投影和点积同时归零。零向量的夹角无定义。')
add('surface','曲面坐标与固定点',{alpha:num(-1,1)},[.65],'固定 P=(0.6,0.4,0.52)，改变 α。α=1 时 P 恰好落在 w=0 曲面。旋转视角不会改变坐标。')
add('function','切线与导数',{coeff:arr(num(),3,3),x:num(-4,4)},[[1,0,-2],1],'系数按二次、一次、常数排列。移动切点，比较左右两侧斜率。')
add('gradient','梯度下降与震荡',{rate:num(0,1.2),other:num(0,1.2),start:num(-4,4)},[.15,.85,3],'在 f=x²+y² 上从 (x,0) 出发。学习率 0.5 一步到达原点，1 时等幅震荡。')
add('matrix','逐项计算矩阵乘积',{A:mat,B:mat},[[[1,2,3],[4,5,6]],[[2,1],[0,1],[1,3]]],'点选右侧矩阵中的任意位置，看看它来自哪一行和哪一列。试着把一个乘数改成零，预测总和会怎样变化。')
add('attention','缩放点积注意力',{Q:mat,K:mat,V:mat,T:num(.1,5)},[[[.8,.6,.4],[.1,1,0]],[[1,.1,.2],[.1,1,.3],[-.6,-.5,.8],[.3,.2,1]],[[1,0],[0,1],[-1,0],[.5,.5]],1],'选择查询行，改变温度。权重和始终为 1。固定 Q、K 改变 V 时，权重不变。此处演示单头无掩码计算。')
add('rope','相对位置与独立旋转',{m:int(0,200),n:int(0,200),freq:arr(num(0,3),2,4)},[4,12,[.32,.08,.015]],'每对起始向量均为 (1,0)。两个位置同时平移，角差和点积保持不变。频率为教学示例。')
const edges=arr(arr(int(0,8),2,2),1,20)
add('graph','邻居消息聚合',{labels:names,edges,values:arr(num(),2,9)},[['A','B','C','D','E'],[[0,1],[2,1],[1,3],[4,3]],[2,3,6,1,4]],'点选目标节点。只聚合入边，不含自环。此处为均值聚合，未使用可学习注意力。')
for(let [key,title,list,note] of [['architecture','Transformer 解码器',['Token','Embedding','Masked attention','Add & Norm','FFN','Add & Norm','Logits'],'沿主路径查看张量流。此处展示单个后归一化块的主路径，省略残差支线与重复层。'],['algorithm','二分查找 7',['1 3 5 7 9','中点值 5','舍弃左侧和 5','7 9','找到 7'],'输入必须有序。每次比较排除一部分候选区间。'],['concept','固定预算的购买力',['预算 100 元','单价 10 元','可买 10 件'],'保持预算不变，单价翻倍时可购数量减半。']])add(key,title,{labels:names},[list],note)
add('distribution','样本均值分布',{size:int(1,100),count:int(100,10000)},[12,3000],'对独立均匀分布 U(0,1) 反复取样。样本均值的理论方差为 1/(12n)。有限模拟存在波动。')
add('simulation','小角度单摆',{length:num(.2,4),amplitude:num(1,15)},[1,10],'忽略阻力，采用小角度近似。摆长变为四倍时，周期变为两倍。')
add('comparison','两组数据比较',{labels:names,left:arr(num(0),2,9),right:arr(num(0),2,9),series:arr(str,2,2)},[['Q heads','KV heads'],[8,8],[8,2],['MHA','GQA']],'固定查询头数量，对比 KV 头数量。示例不代表实测速度。')
add('custom','样本曲线',{points:arr(pair,2,2000)},[[[-2,4],[-1,1],[0,0],[1,1],[2,4]]],'折线只连接给定数据点，不用于外推。')
add('schedule','柔性车间 · 贪心排程',{jobs:arr(arr(arr(num(.1,100),2,5),1,4),1,4)},[[[[3,5],[4,2]],[[4,2],[2,5]]]],'每轮按作业顺序安排一道工序，选择最早完工机器，平局取编号最小者。此策略不保证全局最优。')
const read=k=>JSON.parse(fs.readFileSync('examples/'+k+'.json'))
add('lab','从向量到注意力',{views:arr({oneOf:[...all]},2,8)},[[read('vector'),read('attention'),read('rope')]],'按章节分别探究方向、权重和位置。各章使用独立的教学数据。')
write('schemas/common.json',common)

