export function last(d){
 switch(d.type){
 case 'matrix':return d.A.length*d.B[0].length-1
 case 'attention':return d.Q.length-1
 case 'simulation':return 300
 case 'gradient':return 24
 case 'schedule':return d.jobs.flat().length-1
 case 'graph':case 'architecture':case 'concept':case 'algorithm':return d.labels.length-1
 default:return 0
 }
}
