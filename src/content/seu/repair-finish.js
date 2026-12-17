import * as T from '../../../vendor/three.module.min.js'

// Keep fine lettering legible at arm's length without baking large image maps.
export function finishBenches(group,texture){
 const woodGrain=texture(512,256,c=>{
  c.fillStyle='#efdfd6';c.fillRect(0,0,512,256)
  for(let i=0;i<630;i++){
   c.strokeStyle=i%3?'#3d210d22':'#fff9ee66'
   c.lineWidth=.35+(i%8)*.13
   const y=i*.407,x=(i*217)%512
   c.beginPath()
   for(let k=0;k<=110;k++){
    const u=x-80+k*2
    c.lineTo(u,y+3*Math.sin(u*.014+y*.11)+.51*Math.sin(u*.079+y*.6))
   }
   c.stroke()
  }
 })
 const timber=new Set(['Exposed hardwood','Lacquered elm','Dark elm'])
 group.traverse(obj=>{
  if(!obj.isMesh)return
  const mat=obj.material
  const wood=timber.has(mat.name)
  if(wood){
   const g=obj.geometry,p=g.attributes.position,n=g.attributes.normal
   const uv=new Float32Array(p.count*2)
   for(let i=0;i<p.count;i++){
    uv[i*2]=(Math.abs(n.getX(i))>.7?p.getZ(i):p.getX(i))*.74
    uv[i*2+1]=(Math.abs(n.getY(i))>.7?p.getZ(i):p.getY(i))*2.2
   }
   g.setAttribute('uv',new T.BufferAttribute(uv,2))
   mat.map=woodGrain
  }
  // Fill from the overhead tubes and green desk lamp, limited to these meshes.
  mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 benchPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nbenchPos=(modelMatrix*vec4(position,1.)).xyz-vec3(116.5,0.,-9.5);')
   shader.fragmentShader='varying vec3 benchPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 lamp=benchPos-vec3(1.348,1.49,.669);
    float shade=1.-smoothstep(.05,.65,lamp.y+.62);
    float falloff=.38/(.22+dot(lamp,lamp)*3.);
    outgoingLight+=diffuseColor.rgb*(vec3(.26,.24,.2)*smoothstep(0.,1.2,benchPos.y)+
      vec3(1.,.81,.51)*falloff*shade);
    #include <opaque_fragment>`)
  }
 })
 // Desk contact shadows follow the same local metre coordinates as Blender.
 for(const [s,z,x] of [[1,.65,1.88],[-1,3.91,2.29]]){
  const map=texture(1024,256,c=>{
   c.scale(1024/3.78,256/.82)
   c.translate(-.31,.41)
   c.scale(1,s)
   function shade(u,v,w,d){
    for(let j=0;j<13;j++){
     const r=j*.006
     c.fillStyle='rgba(22,12,7,.089)'
     c.beginPath();c.roundRect(u-w/2-r,v-d/2-r,w+2*r,d+2*r,r+.01);c.fill()
    }
   }
   shade(x,-.126,.53,.47);shade(x,.274,.49,.168)
   shade(x+s*.34,.263,.068,.112)
   shade(.662,-.071,.45,.325);c.save()
   c.translate(3.69,0);c.rotate(.72)
   shade(0,0,.598,.376)
   c.restore()
   shade(3.093,-.182,.31,.184);shade(3.092,.188,.31,.219)
   if(s>0){
    shade(1.253,-.2,.19,.19);shade(.995,.08,.09,.09);shade(2.62,.12,.2,.27)
   }else{
    shade(1.2,.17,.404,.144);shade(1.574,.192,.29,.18)
   }
  })
  const shadow=new T.Mesh(new T.PlaneGeometry(3.78,.82),
   new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  shadow.rotation.x=-Math.PI/2;shadow.position.set(2.2,.8581,z)
  group.add(shadow)
 }
 const cover=texture(768,1024,c=>{
  c.fillStyle='#f1e4b9';c.fillRect(0,0,768,1024)
  c.fillStyle='#185952';c.fillRect(0,0,46,1024);c.fillRect(0,440,768,584)
  c.fillStyle='#ae4327';c.fillRect(46,405,722,23)
  c.textAlign='center';c.font='bold 43px serif'
  c.fillText('高等学校工科教材',405,124)
  c.fillStyle='#172e2c';c.font='bold 105px SimSun, STSong, serif'
  c.fillText('模拟电子电路',405,312,680)
  c.strokeStyle='#e9cd85';c.lineWidth=8
  for(let j=0;j<3;j++){
   c.beginPath()
   for(let x=90;x<720;x++)c.lineTo(x,686+(70+j*32)*Math.sin(x*.018+j*.45))
   c.stroke()
  }
  c.fillStyle='#e9cd85';c.font='bold 34px serif'
  c.fillText('电 子 技 术 基 础 系 列',401,958)
 })
 const book=new T.Mesh(new T.PlaneGeometry(.216,.287),new T.MeshBasicMaterial({map:cover}))
 book.rotation.order='YXZ';book.rotation.x=-Math.PI/2;book.rotation.y=-.13
 book.position.set(2.62,.901,.77);group.add(book)
 function face(x,y,z,w,h,s,map,curved=false){
  const g=new T.PlaneGeometry(w,h,curved?20:1,curved?14:1)
  if(curved){
   const p=g.attributes.position
   for(let j=0;j<p.count;j++){
    const u=p.getX(j)*2/w,v=p.getY(j)*2/h
    p.setZ(j,.018*(1-u*u)*(1-v*v))
   }
  }
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map}))
  mesh.position.set(x,y,z)
  if(s<0)mesh.rotation.y=Math.PI
  group.add(mesh)
  return g
 }
 for(const s of [1,-1]){
  const z=s>0?.65:3.91
  const crt=texture(768,576,c=>{
   c.fillStyle='#151815';c.fillRect(0,0,768,576)
   c.beginPath();c.roundRect(7,8,754,560,39);c.clip()
   c.fillStyle=s>0?'#071d1b':'#0e2141';c.fillRect(0,0,768,576)
   c.font='bold 26px monospace'
   c.shadowColor='#6cfecc';c.shadowBlur=3
   if(s>0){
    c.fillStyle='#94eabd'
    const rows=['C:> WXGL.EXE','', '   东 大 家 电 维 修 部     1996-09-12',
     '  ───────────────────────','   编号    品名        故障       状态','',
     '   0912    收音机      无声       完工','   0913    录音机      卡带       待取',
     '   0914    台灯        接触不良   检修','   0915    电风扇      不转       待修',
     '','','   F1 帮助   F2 登记   F3 查询   ESC 退出','', '   输入编号 > _']
    rows.forEach((row,i)=>c.fillText(row,36,55+i*33))
   }else{
    c.fillStyle='#a4dedc';c.fillText('AUDIO TEST    /    CH 1     1 kHz',43,59)
    c.strokeStyle='#355475'
    for(let i=0;i<12;i++)c.strokeRect(48+i*56,98,56,350)
    for(let i=0;i<7;i++)c.strokeRect(48,98+i*50,672,50)
    c.beginPath();c.strokeStyle='#a4f3a2';c.lineWidth=4
    for(let i=0;i<=672;i++)c.lineTo(48+i,273+114*Math.sin(i*.034)+9*Math.sin(i*.102))
    c.stroke();c.fillText('500 mV / DIV       0.2 ms / DIV',48,513)
   }
   c.shadowBlur=0
   for(let y=0;y<576;y+=4){c.fillStyle='#02061044';c.fillRect(0,y,768,1)}
   const glare=c.createLinearGradient(0,0,320,480)
   glare.addColorStop(0,'#ddefff38');glare.addColorStop(.62,'#cde9ff00')
   c.fillStyle=glare;c.fillRect(0,0,768,576)
  })
  face(s>0?1.88:2.29,1.31,z+s*.1,.366,.284,s,crt,true)
  const gauge=texture(512,240,c=>{
   c.fillStyle='#dbcca7';c.fillRect(0,0,512,240)
   c.translate(256,362)
   for(let i=0;i<=60;i++){
    const a=(i-30)*.022
    c.save();c.rotate(a);c.fillStyle=i>47?'#ac3121':'#241d19'
    c.fillRect(0,-318,2,i%5?14:28)
    if(i%10===0){c.font='bold 18px serif';c.fillText(i,-8,-270)}
    c.restore()
   }
   c.fillStyle='#201b19';c.font='bold 26px serif';c.fillText('V   Ω   mA',-62,-156)
   c.rotate(s*.38);c.fillStyle='#952714';c.fillRect(0,-320,5,320)
  })
  face(3.093,1.113,z-s*.076,.26,.119,s,gauge)
  const labels=texture(512,600,c=>{
   c.fillStyle='#d6c8a5';c.fillRect(0,0,512,600)
   c.textAlign='center';c.fillStyle='#312922';c.font='bold 31px serif'
   const list=s>0?['电阻','电容','晶体管','二极管','保险丝','开关','插头','端子','螺钉']:
    ['色环','瓷片','电解','磁头','皮带','灯泡','焊锡','线圈','垫片']
   list.forEach((v,i)=>c.fillText(v,256,45+i*66))
  })
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
   const label=face(3.483+i*.207,.971+.15*j,z+s*(-.035+(s<0&&i===0&&j===1?.063:0)),.114,.042,s,labels)
   const uv=label.attributes.uv
   for(let v=0;v<uv.count;v++)uv.setY(v,.9-(j*3+i)*.11+.1*uv.getY(v))
  }
 }
}
