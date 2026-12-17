export function parseHash(hash){
 const raw=(hash||'').replace(/^#\/?/,'')
 if(raw==='walk')return {name:'campus-walking',spot:null}
 if(raw.startsWith('walk/')){
  try{return {name:'campus-walking',spot:decodeURIComponent(raw.slice(5))}}
  catch{return {name:'hub'}}
 }
 const game=raw.match(/^games\/([a-z0-9-]+)(?:\/play|\/)?$/)
 if(game)return {name:'game',id:game[1]}
 if(raw&&!raw.includes('/'))return {name:'campus-walking',spot:raw}
 return {name:'hub'}
}
export function legacyHashFor(route){
 if(route.name==='campus-walking')return route.spot?`#/walk/${route.spot}`:'#/walk'
 return null
}
