import assert from 'node:assert/strict'
import {around,entrance,flyby} from '../src/modules/games/sipailou-2058/march.js'
const start={x:0,z:0},goal={x:6,z:0}
const free=(x,z)=>Math.abs(x-3)>.5||Math.abs(z)>1.5
function sight(a,b){
 for(let i=0;i<=100;i++)if(!free(a.x+(b.x-a.x)*i/100,a.z+(b.z-a.z)*i/100))return false
 return true
}
let p=start
for(let i=0;i<8&&!sight(p,goal);i++){
 const next=around(p,goal,free,sight)
 assert.ok(next&&sight(p,next))
 p=next
}
assert.ok(sight(p,goal))
assert.equal(around(start,goal,()=>false,sight),null)
const lanes=[[0,-25,[0,-18]],[24,0,[18,0]],[3,0,[1,0]]]
assert.deepEqual(entrance(lanes,start,0,free,sight,[]),lanes[1])
assert.deepEqual(entrance(lanes,start,0,free,sight,[{p:{x:24,z:0}}]),lanes[0])
const arc=flyby(start,goal,4,(_,b)=>b.z>0)
assert.equal(arc.length,4)
assert.ok(arc[2].x>arc[3].x&&arc[2].x>goal.x+18)
assert.deepEqual(flyby(start,goal,4,()=>false),[])
console.log('Entry scoring, obstacle detour and flyby passed')
