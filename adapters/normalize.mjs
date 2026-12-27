// Accept alternate wrappers only if every payload field remains unambiguous.
export function parseCandidate(text){
 const blocks=[...text.matchAll(/\x60\x60\x60json\s*([\s\S]*?)\x60\x60\x60/gi)]
 if(!blocks.length)return JSON.parse(text)
 if(blocks.length!==1)throw Error('Expected one JSON block')
 const d=JSON.parse(blocks[0][1]),note=text.replace(blocks[0][0],'').trim()
 if(!d.note&&note)d.note=note
 return d
}
export function normalize(data){
 const d=structuredClone(data),repairs=[]
 function walk(v){
 if(!v||typeof v!=='object')return
 const key=v.type
 if(typeof key==='string'&&/^[a-z]+$/.test(key)&&Object.hasOwn(v,key)&&v[key]&&typeof v[key]==='object'&&!Array.isArray(v[key])){
 const fields=Object.entries(v[key])
 if(fields.every(([k])=>/^[a-zA-Z]+$/.test(k)&&!(k in v))){delete v[key];for(const [k,x] of fields)v[k]=x;repairs.push('flatten '+key)}
 }
 if(key==='lab'&&Array.isArray(v.views))v.views.forEach(walk)
 }
 walk(d);return {d,repairs}
}
