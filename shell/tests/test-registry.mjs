import assert from 'node:assert/strict'
import {existsSync, readdirSync, statSync} from 'node:fs'
import {resolve, sep} from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'

const repo=fileURLToPath(new URL('../../',import.meta.url))
const root=resolve(process.argv[2]||repo)
const url=file=>pathToFileURL(resolve(root,file))
const {modules,findModule}=await import(url('shell/registry.js'))
const {parseHash}=await import(url('shell/router.js'))
const ids=new Set()
assert.deepEqual(modules.filter(m=>m.kind==='campus').map(m=>m.id),['campus-walking'])
for(const m of modules){
 assert.match(m.id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
 assert(!ids.has(m.id),'重复模块 '+m.id)
 ids.add(m.id)
 assert.equal(findModule(m.id),m)
 assert(['game','campus'].includes(m.kind),m.id)
 const game=m.kind==='game'
 const dir=game?'games/'+m.id:m.id
 assert.equal(m.route,game?'#/'+dir:'#/walk')
 const route=parseHash(m.route)
 assert.equal(route.name,game?'game':m.id)
 if(game)assert.equal(route.id,m.id)
 assert(Array.isArray(m.tags)&&m.tags.length,m.id)
 for(const field of [m.title,...m.tags,game?m.image:m.action]){
  assert(typeof field==='string'&&field.trim()&&!/[<>"]/.test(field),m.id+' 元数据无效')
 }
 for(const file of [dir+'/index.js',...(game?[m.image,dir+'/credits.html']:[])]){
  const path=resolve(root,file)
  assert(path.startsWith(root+sep)&&existsSync(path)&&statSync(path).isFile()&&statSync(path).size,file)
 }
 assert.equal(typeof m.load,'function')
}
for(const entry of readdirSync(resolve(root,'games'),{withFileTypes:true})){
 if(entry.isDirectory()&&existsSync(resolve(root,'games',entry.name,'index.js')))
  assert.equal(findModule(entry.name)?.kind,'game','未注册 '+entry.name)
}
assert.deepEqual(parseHash('#hall'),parseHash('#/walk/hall'))
assert.equal(parseHash('#/walk/%XX').name,'hub')
assert.equal(parseHash('#/games/sipailou-2058/play').id,'sipailou-2058')
console.log('模块注册与路由检查通过', [...ids])
