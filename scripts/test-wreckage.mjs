import assert from 'node:assert/strict'
import * as T from '../vendor/three.module.min.js'
import {wreckage} from '../src/modules/games/sipailou-2058/wreckage.js'
for(const small of [true,false]){
 const world=new T.Group()
 let hits=0
 const parts=wreckage(world,small,()=>.52,p=>{
  assert.ok(p.y>.52&&p.y<.65)
  hits++
 })
 const pos=new T.Vector3(0,14,0)
 for(let i=0;i<80;i++)parts.scatter(pos,1.65)
 parts.step(.04)
 const cap=small?24:56
 assert.equal(parts.count,cap)
 assert.equal(world.children.length,1)
 for(let i=0;i<80;i++)parts.step(.04)
 assert.equal(hits,cap)
 for(let i=0;i<100;i++)parts.step(.04)
 assert.equal(parts.count,0)
 parts.scatter(pos,1)
 parts.step(.04)
 assert.ok(parts.count>0)
 parts.clear()
 parts.step(.04)
 assert.equal(parts.count,0)
 console.log('Recycled',cap,'panels in one batch')
}
