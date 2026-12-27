export function check(d){
 const fail=msg=>{throw Error(d.type+' '+msg)}
 for(const k of ['A','B','Q','K','V'])if(d[k]?.some(r=>r.length!==d[k][0].length))fail(k+' rows must have equal lengths')
 if(d.A&&d.A[0].length!==d.B.length)fail('B rows must equal A columns: '+d.A[0].length)
 if(d.Q&&(d.Q[0].length!==d.K[0].length||d.K.length!==d.V.length))fail('Expected Q.cols=K.cols and K.rows=V.rows')
 if(d.edges?.some(e=>Math.max(...e)>=d.labels.length))fail('edges must use zero-based indices within labels')
 for(const k of ['values','left','right'])if(d[k]&&d[k].length!==d.labels.length)fail(k+' expected length '+d.labels.length)
 if(d.jobs?.flat().some(x=>x.length!==d.jobs[0][0].length))fail('jobs must give durations for the same machines')
 d.views?.forEach(check)
}
export const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
export const product=(A,B)=>A.map(a=>B[0].map((_,j)=>dot(a,B.map(b=>b[j]))))
export function attend(d){
 const scores=d.Q.map(q=>d.K.map(k=>dot(q,k)/Math.sqrt(q.length)))
 const weights=scores.map(row=>{let e=row.map(x=>Math.exp((x-Math.max(...row))/d.T));return e.map(x=>x/e.reduce((a,b)=>a+b))})
 return {scores,weights,out:product(weights,d.V)}
}
export function schedule(d){
 let machines=d.jobs[0][0].map(()=>0),end=d.jobs.map(()=>0),ops=[]
 for(let j=0;j<4;j++)d.jobs.forEach((job,i)=>{
 if(!job[j])return
 const times=job[j].map((t,m)=>Math.max(end[i],machines[m])+t),finish=Math.min(...times),m=times.indexOf(finish)
 ops.push({i,j,m,start:finish-job[j][m],finish});end[i]=machines[m]=finish
 })
 return {ops,machines,total:Math.max(...end)}
}
export function sample({seed=42,count,size}){
 let bins=Array(40).fill(0),sum=0
 for(let i=0;i<count;i++){
 let x=0;for(let j=0;j<size;j++)x+=(seed=seed*16807%2147483647)/2147483647
 x/=size;sum+=x;bins[Math.floor(x*40)]++
 }
 return {bins,mean:sum/count}
}
