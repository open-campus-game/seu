import {layPaths,curb} from '../src/campus-common/landscape.js'
import assert from 'node:assert/strict'
function check(roads,area,perimeter){
 const tiles=[],stones=[]
 layPaths((x,y,z,w,h,d,c)=>{
  if(Math.abs(y+.045)<1e-6)tiles.push({x,z,w,d})
  if(c===curb||c===0xaba69b)stones.push({x,z,w,d})
 },roads)
 assert.equal(tiles.reduce((total,t)=>total+t.w*t.d,0),area)
 for(const [i,t] of tiles.entries()){
  for(const u of tiles.slice(i+1))assert(Math.abs(t.x-u.x)>=(t.w+u.w)/2||Math.abs(t.z-u.z)>=(t.d+u.d)/2)
 }
 const border=stones.reduce((total,t)=>total+Math.max(t.w,t.d)+.018,0)
 assert(Math.abs(border-perimeter)<.001)
 for(const t of stones)assert(!roads.some(([x,z,w,d])=>Math.abs(t.x-x)<w/2&&Math.abs(t.z-z)<d/2))
}
check([[0,0,12,4],[0,0,4,12]],80,48)
check([[0,0,16,12],[0,0,8,4]],192,56)
check([[0,0,4,4],[4,0,4,4]],32,24)
console.log('Intersections, contained and adjacent pavements passed.')
