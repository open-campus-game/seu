import * as T from '../../../vendor/three.module.min.js'
export const lawn=0x829354,slabs=0xb5ac9d,path=0x908c85,curb=0xc3baaa
const seam=0x5a564d
function randomSequence(seed){
 return ()=>((seed=seed*16807%2147483647)/2147483647)
}

// Partition the union on the actual edges of all rectangles. Only exposed
// boundaries get a kerb; no artificial steps across intersecting paths.
export function layPaths(box,roads){
 const edges=axis=>[...new Set(roads.flatMap(r=>[r[axis]-r[axis+2]/2,r[axis]+r[axis+2]/2]))].sort((a,b)=>a-b)
 const xs=edges(0),zs=edges(1)
 const cells=xs.slice(1).map((x,i)=>zs.slice(1).map((z,j)=>{
  const u=(xs[i]+x)/2,v=(zs[j]+z)/2
  const r=roads.find(([a,b,w,d])=>Math.abs(u-a)<w/2&&Math.abs(v-b)<d/2)
  return r?(Math.min(r[2],r[3])>=8?slabs:path):0
 }))
 const borders=new Map()
 function boundary(vertical,fixed,start,end,s){
  const key=[vertical,fixed,s].join(',')
  if(!borders.has(key))borders.set(key,{vertical,fixed,s,runs:[]})
  const {runs}=borders.get(key)
  if(runs.length&&runs.at(-1)[1]===start)runs.at(-1)[1]=end
  else runs.push([start,end])
 }
 for(let i=0;i<cells.length;i++){
  const col=cells[i]
  let start=0
  for(let j=0;j<col.length;j++){
   if(j===0||col[j]!==col[j-1])start=j
   if(!col[j])continue
   if(col[j]!==col[j+1])box((xs[i]+xs[i+1])/2,-.045,(zs[start]+zs[j+1])/2,xs[i+1]-xs[i],.1,zs[j+1]-zs[start],col[j])
   for(const s of [-1,1]){
    const k=s>0?1:0
    if(!cells[i+s]?.[j])boundary(true,xs[i+k],zs[j],zs[j+1],s)
    if(!col[j+s])boundary(false,zs[j+k],xs[i],xs[i+1],s)
   }
  }
 }
 const rand=randomSequence(1923)
 for(const {vertical,fixed,s,runs} of borders.values()){
  for(const [a,b] of runs){
   function strip(l,r,offset,w,top,c){
    const m=(l+r)/2,u=fixed+offset*s
    box(vertical?u:m,top-.065,vertical?m:u,vertical?w:r-l,.13,vertical?r-l:w,c)
   }
   strip(a,b,-.127,.245,.012,seam)
   strip(a,b,.077,.215,.051,0x726d61)
   strip(a,b,-.145,.163,.021,0x928b7b)
   const count=Math.max(1,Math.round((b-a)/1.04))
   for(let k=0;k<count;k++){
    const size=(b-a)/count
    strip(a+k*size+.009,a+(k+1)*size-.009,.072,.194,.088,rand()<.26?0xaba69b:curb)
   }
  }
 }
}

// Tileable seeded noise at several physical scales, shared by the field and lawns.
export function surfaces(texture){
 const rand=randomSequence(1928)
 function mottled(ctx,n,amount){
  const grid=Float32Array.from({length:n*n},()=>rand()-.5)
  const size=ctx.canvas.width
  const pixels=ctx.getImageData(0,0,size,size),p=pixels.data
  for(let j=0;j<size;j++){
   const v=j*n/size,y=v|0,b=v-y
   const r=y*n,s=((y+1)%n)*n
   for(let i=0;i<size;i++){
    const u=i*n/size,x=u|0,a=u-x,z=(x+1)%n
    const l=(grid[r+x]*(1-a)+grid[r+z]*a)*(1-b)+(grid[s+x]*(1-a)+grid[s+z]*a)*b
    const k=4*(j*size+i)
    p[k]+=amount*l;p[k+1]+=amount*l;p[k+2]+=amount*l
   }
  }
  ctx.putImageData(pixels,0,0)
 }
 const turf=texture(768,768,ctx=>{
  ctx.fillStyle='#d6dab9';ctx.fillRect(0,0,768,768)
  for(const [n,a] of [[7,36],[23,47],[65,32],[164,35]])mottled(ctx,n,a)
  for(let i=0;i<65000;i++){
   const x=rand()*768,y=rand()*768
   ctx.strokeStyle=['#3e552e98','#a09c6099','#fcffceaa','#80945588'][i%4]
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*9-4.5,y-rand()*8);ctx.stroke()
  }
 })
 function paving(tiles){
  return texture(768,768,ctx=>{
   ctx.fillStyle=tiles?'#827f75':'#e2e1dd';ctx.fillRect(0,0,768,768)
   if(tiles)for(let j=0;j<12;j++)for(let i=-1;i<6;i++){
    const x=128*i+64*(j%2),y=j*64,v=Math.round(202+rand()*40)
    ctx.fillStyle='rgb('+v+','+(v-1)+','+(v-4)+')'
    ctx.fillRect(x+1,y+1,126,62)
    ctx.fillStyle='#fff8e1a8';ctx.fillRect(x+2,y+1,124,2)
    ctx.fillStyle='#38332c38';ctx.fillRect(x+1,y+60,126,3)
   }
   for(const [n,v] of [[5,24],[31,22],[127,25],[768,tiles?34:60]])mottled(ctx,n,v)
   for(let i=0;i<24000;i++){
    ctx.fillStyle=i%2?'#443d342c':'#fffced79'
    ctx.fillRect(rand()*768,rand()*768,rand()*3,rand()*2)
   }
  })
 }
 return {turf,pavers:paving(true),aggregate:paving(false)}
}

// Retain a small pool of world-anchored blade patches around the viewer.
export function meadow(scene,roads,blocks){
 const vertices=[]
 for(let i=0;i<5;i++){
  const a=i*2.4,x=.047*Math.cos(a),z=.047*Math.sin(a)
  vertices.push(x-.012,-.02,z,x+.012,-.02,z,x*1.6,.055+i*.012,z*1.6)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.computeVertexNormals()
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float dist=length(cameraPosition.xz-instanceMatrix[3].xz);
   transformed.y=mix(transformed.y,-.02,smoothstep(7.,13.,dist));`)
 }
 const tiles=[],dummy=new T.Object3D()
 const tones=[0x64742f,0x7a863f,0x535f2a,0x9c9248,0x465625].map(v=>new T.Color(v))
 const extent=4,size=4
 let last=''
 function fill(mesh,a,b){
  const rand=randomSequence(7654321+a*4099+b*97)
  const x=a*size,z=b*size
  const avoid=[...roads,...blocks].filter(([u,v,w,d])=>Math.abs(u-x-2)<w/2+2.3&&Math.abs(v-z-2)<d/2+2.3)
  let count=0
  for(let i=0;i<690;i++){
   const u=x+rand()*size,v=z+rand()*size
   if(u> -211&&u< -117&&v> -102&&v<46)continue
   if(avoid.some(([l,r,w,d])=>Math.abs(u-l)<w/2+.24&&Math.abs(v-r)<d/2+.24))continue
   dummy.position.set(u,0,v);dummy.rotation.y=rand()*6.28
   dummy.scale.setScalar(.53+rand()*.83);dummy.updateMatrix()
   mesh.setMatrixAt(count,dummy.matrix);mesh.setColorAt(count,tones[i%tones.length]);count++
  }
  mesh.count=count;mesh.instanceMatrix.needsUpdate=true
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  mesh.computeBoundingSphere()
 }
 return (pos,hide)=>{
  const a=Math.floor(pos.x/size),b=Math.floor(pos.z/size)
  const key=hide?'hidden':a+','+b
  if(last===key)return
  last=key
  if(hide){for(const mesh of tiles)mesh.visible=false;return}
  const n=extent*2+1
  for(let i=a-extent;i<=a+extent;i++)for(let j=b-extent;j<=b+extent;j++){
   const k=((i%n+n)%n)*n+(j%n+n)%n
   if(!tiles[k]){
    const mesh=tiles[k]=new T.InstancedMesh(geo,mat,690)
    mesh.receiveShadow=true
    scene.add(mesh)
   }
   const mesh=tiles[k];mesh.visible=true
   if(mesh.name!==i+','+j){fill(mesh,i,j);mesh.name=i+','+j}
  }
 }
}
