import * as T from '../../vendor/three.module.min.js'
import {GLTFLoader} from '../../vendor/GLTFLoader.js'

export function glowMap(){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),rad=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [n,a] of [[0,1],[.1,.69],[.24,.26],[.5,.085],[1,0]])rad.addColorStop(n,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=rad;ctx.fillRect(0,0,128,128)
 return new T.CanvasTexture(c)
}
export function avenue(scene,night,lamps,ready){
 const bent=([x,z])=>night&&x<0&&z===184
 const map=glowMap()
 const transform=new T.Matrix4()
 new GLTFLoader().load('./assets/campus-common/models/avenue-lamp.glb',({scene:lamp})=>{
  lamp.traverse(m=>{
   if(!m.isMesh)return
   const batch=new T.InstancedMesh(m.geometry,m.material,lamps.length)
   if(!night)m.material.emissiveIntensity=.05
   lamps.forEach(([x,z],i)=>{
    transform.makeRotationZ(bent([x,z])?.29:0).setPosition(x,0,z)
    batch.setMatrixAt(i,transform)
   })
   batch.receiveShadow=true;batch.castShadow=true;scene.add(batch)
  })
  if(night){
   const mat=new T.SpriteMaterial({map,color:0xffae57,depthWrite:false,blending:T.AdditiveBlending})
   for(const [x,z] of lamps){
    const bulb=new T.Sprite(mat)
    bulb.position.set(x-(bent([x,z])?1.24:0),bent([x,z])?4.14:4.32,z);bulb.scale.set(4.3,4.3,1)
    scene.add(bulb)
   }
  }
  ready()
 },undefined,e=>console.warn('路灯未载入',e))

 // Folded, lobed plane-tree leaves. All colours and poses are in a single instanced draw.
 let seed=2058
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const vertices=[0,.11,0],indices=[]
 const contour=[[0,1],[.21,.42],[.71,.62],[.56,.11],[.94,-.04],[.41,-.26],[.51,-.61],[0,-.48],[-.52,-.68],[-.46,-.26],[-.89,-.12],[-.48,.12],[-.72,.55],[-.2,.39]]
 contour.forEach(([x,z],i)=>{
  vertices.push(x,Math.abs(x)*.24,z)
  indices.push(0,i+1,(i+1)%contour.length+1)
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 const leaves=new T.InstancedMesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide}),2100)
 const colors=[0xb56d21,0x865332,0xe0a545,0x93612f,0xe8ba61].map(n=>new T.Color(n))
 for(let i=0;i<leaves.count;i++){
  const x=(i%2?1:-1)*(6.1-5.8*random()**4),z=48+230*random(),k=.064+.087*random()
  transform.makeRotationY(random()*Math.PI*2).scale(new T.Vector3(k,k,k)).setPosition(x,.025,z)
  leaves.setMatrixAt(i,transform);leaves.setColorAt(i,colors[Math.floor(random()*colors.length)])
 }
 leaves.receiveShadow=true;scene.add(leaves)
 return {leaves,lamps}
}
