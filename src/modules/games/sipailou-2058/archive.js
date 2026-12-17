import {owlFinish} from './metal.js'
import * as T from '../../../../vendor/three.module.min.js'
import {GLTFLoader} from '../../../../vendor/GLTFLoader.js'

const records=[
 ['iron-guard','巡行机','四足地面单位','对角步态让机身在转向时保持稳定。它们通常从岔路成群接近。'],
 ['iron-rhino','铁犀','重型装甲单位','双履带各自转动，上舱能独立跟随目标。积水里会留下两道短暂的痕迹。'],
 ['night-owl','夜枭','空中单位','从高处俯冲，掠过大道后爬升折返。引擎声会随飞行方向横穿声场。'],
 ['black-flagship','黑钟','悬浮旗舰','礼堂上空的时间异常源。七段金属环围绕舰艏核心转动，左右机库各容纳一架夜枭。'],
 ['field-swift','雨燕','机枪','深灰机匣与橄榄绿侧板，顶部印有 58 号识别标记。'],
 ['field-comet','流星','火箭筒','筒身的两道浅色环带和 27 号铭牌在暗处也容易辨认。'],
 ['field-fan','回廊','霰弹枪','宽体轮廓和短促的横向护板，编号 82。']
]
export function archive(dialog){
 const loader=new GLTFLoader(),scene=new T.Scene(),pivot=new T.Group()
 let renderer,index=0,pending=0,drag,frame,model
 const extent=new T.Box3(),point=new T.Vector3()
 const camera=new T.PerspectiveCamera(32,1,.01,40)
 const key=new T.DirectionalLight(0xffdfba,3.5),rim=new T.DirectionalLight(0x87dafa,4)
 key.position.set(3,5,4);rim.position.set(-3,2,-4)
 scene.add(pivot,key,rim,new T.HemisphereLight(0xe0f6ff,0x657583,2))
 const view=dialog.querySelector('.exhibit'),caption=dialog.querySelector('p')
 function dispose(root){
  const resources=new Set()
  root?.traverse(o=>{
   if(!o.isMesh)return
   resources.add(o.geometry);resources.add(o.material)
   for(const value of Object.values(o.material))if(value?.isTexture)resources.add(value)
  })
  for(const item of resources)item.dispose()
 }
 function draw(){
  if(!dialog.open||!renderer)return
  const w=view.clientWidth,h=view.clientHeight
  if(!w||!h)return
  renderer.setSize(w,h,false)
  camera.aspect=w/h
  if(model){
   pivot.updateMatrixWorld(true)
   const half=Math.tan(camera.fov*Math.PI/360)*.88
   let distance=1
   // Fit all eight corners after rotation, including perspective foreshortening.
   for(let i=0;i<8;i++){
    point.set(i&1?extent.max.x:extent.min.x,i&2?extent.max.y:extent.min.y,
     i&4?extent.max.z:extent.min.z).applyMatrix4(pivot.matrixWorld)
    distance=Math.max(distance,point.z+Math.max(Math.abs(point.x)/camera.aspect,Math.abs(point.y))/half)
   }
   camera.position.z=distance
  }
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
 }
 function invalidate(){
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(draw)
 }
 async function show(i){
  index=(i+records.length)%records.length
  const id=++pending,[file,name,type,info]=records[index]
  dialog.querySelector('small').textContent=(index<4?'敌人图鉴':'装备鉴赏')+'　/　0'+(index+1)+'　·　07'
  dialog.querySelector('h2').textContent=name+'　'+type
  caption.textContent='正在调取模型…'
  pivot.clear();dispose(model);model=null;invalidate()
  try{
   const {scene:root}=await loader.loadAsync('./assets/games/sipailou-2058/models/'+file+'.glb')
   if(id!==pending){dispose(root);return}
   if(file==='night-owl')root.traverse(o=>{if(o.isMesh)owlFinish(o.material)})
   model=root
   const bounds=new T.Box3().setFromObject(root),center=bounds.getCenter(new T.Vector3())
   root.position.sub(center)
   extent.copy(bounds).translate(center.negate())
   pivot.scale.setScalar(2/bounds.getSize(new T.Vector3()).length())
   pivot.rotation.set(.29,index<4?-.5:1.02,0,'XYZ')
   pivot.add(root)
   caption.textContent=info
   invalidate()
  }catch{if(id===pending)caption.textContent=info+'　模型加载失败，可切换后重试。'}
 }
 dialog.querySelector('[data-back]').onclick=()=>show(index-1)
 dialog.querySelector('[data-next]').onclick=()=>show(index+1)
 dialog.querySelector('[data-close]').onclick=()=>dialog.close()
 dialog.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1))}
  e.stopPropagation()
 }
 view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
 view.onpointermove=e=>{
  if(!drag)return
  pivot.rotation.y+=(e.clientX-drag[0])*.012
  pivot.rotation.x=T.MathUtils.clamp(pivot.rotation.x+(e.clientY-drag[1])*.01,-1.48,1.48)
  drag=[e.clientX,e.clientY];invalidate()
 }
 view.onlostpointercapture=()=>{drag=null}
 dialog.onclose=()=>{
  pending++;cancelAnimationFrame(frame);pivot.clear();dispose(model);model=null
  renderer?.renderLists.dispose()
 }
 new ResizeObserver(invalidate).observe(view)
 return ()=>{
  dialog.showModal()
  if(!renderer){
   renderer=new T.WebGLRenderer({alpha:true,antialias:true})
   renderer.setPixelRatio(Math.min(1.5,devicePixelRatio))
   view.append(renderer.domElement)
  }
  show(index)
 }
}
