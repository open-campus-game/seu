const LEGACY_SPOTS=new Set(['walk','hall','overview','inside','gym','east','west','court','field','library','engineering','mengfang','zhongda','jianxiong','jinling','dongnan','zhongshan','wusi','nangao','tube','repair','repair-desk','repair-bench','workshop','workshop-seats','textbook','patio','bridge','lecture','classrooms','engineering-south','jinling-office','liuyuan','yifu','gate-inside','jianxiong-rear'])
export function parseHash(hash){
 const raw=(hash||'').replace(/^#/,'')
 if(!raw||raw==='/'||raw==='/')return {name:'hub'}
 if(raw==='/walk'||raw==='walk')return {name:'campus-walking',spot:null}
 if(raw.startsWith('/walk/'))return {name:'campus-walking',spot:decodeURIComponent(raw.slice(6))}
 if(raw==='/games/sipailou-2058'||raw==='games/sipailou-2058')return {name:'game',id:'sipailou-2058'}
 if(raw==='/games/sipailou-2058/play')return {name:'game',id:'sipailou-2058'}
 if(LEGACY_SPOTS.has(raw))return {name:'campus-walking',spot:raw==='walk'?null:raw}
 if(raw.startsWith('/games/')){const id=raw.split('/')[2];return {name:'game',id}}
 return {name:'campus-walking',spot:raw}
}
export function legacyHashFor(route){
 if(route.name==='campus-walking')return route.spot?`#/walk/${route.spot}`:'#/walk'
 return null
}
