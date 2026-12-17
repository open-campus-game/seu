import * as T from '../../vendor/three.module.min.js';

// Bake turbulent opacity once. Every puff uses the same small texture.
function cloudMap(){
 const n=128, pixels=new Uint8Array(n*n), lattice=Float32Array.from({length:65536},Math.random);
 function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
  const at=(u,v)=>lattice[(u+v*256)&65535];
  return T.MathUtils.lerp(T.MathUtils.lerp(at(i,j),at(i+1,j),a),T.MathUtils.lerp(at(i,j+1),at(i+1,j+1),a),b);
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const r=Math.hypot(x-64,y-64)/64;
  let f=0;
  for(let k=1;k<=32;k*=2)f+=(noise(x*k/19,y*k/19)-.5)/Math.pow(k,.69);
  pixels[y*n+x]=255*T.MathUtils.clamp(1-r+f*.69,0,1)*(1-T.MathUtils.smoothstep(r,.72,1));
 }
 const map=new T.DataTexture(pixels,n,n,T.RedFormat);
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
 return map;
}
export function marchEffects(scene,mobile){
 const texture=cloudMap(),limit=mobile?360:640;
 const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry());
 const attribute=(name,size)=>{
  const attr=new T.InstancedBufferAttribute(new Float32Array(limit*size),size);
  attr.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,attr);return attr;
 };
 const center=attribute('centerFX',3),params=attribute('paramsFX',4),color=attribute('tintFX',4);
 const mat=new T.ShaderMaterial({
  uniforms:{time:{value:0},cloud:{value:texture}},transparent:true,depthWrite:false,
  vertexShader:`
   attribute vec3 centerFX;
   attribute vec4 paramsFX,tintFX;
   varying vec2 q;
   varying vec4 tint;
   varying float kind;
   void main(){
    q=uv;tint=tintFX;kind=paramsFX.w;
    vec4 p=viewMatrix*vec4(centerFX,1.);
    float a=paramsFX.z;
    p.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*(position.xy*paramsFX.xy);
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   uniform sampler2D cloud;
   uniform float time;
   varying vec2 q;
   varying vec4 tint;
   varying float kind;
   void main(){
    float r=length(q-.5)*2.;
    float f=texture2D(cloud,q).r;
    float alpha=smoothstep(.03,.79,f);
    vec3 rgb=tint.rgb*(.52+.7*f+.32*q.y);
    if(kind>.5){
     float heat=clamp(f*1.22+.34-.75*r,0.,1.);
     rgb=mix(vec3(.84,.035,.002),vec3(1.,.48,.019),smoothstep(.03,.58,heat));
     rgb=mix(rgb,vec3(1.,.98,.76),smoothstep(.53,.97,heat));
    }
    if(kind>1.5){rgb=tint.rgb;alpha=pow(max(0.,1.-r),2.);}
    if(kind>2.5){
     // A wide, stationary foot with turbulence advecting upwards.
     float noise=texture2D(cloud,vec2(q.x,.5+.32*sin(q.y*5.-time*7.+kind))).r;
     float side=abs(2.*q.x-1.+.17*q.y*sin(9.*q.y-time*6.+kind));
     float heat=1.-side-.94*q.y+.43*(noise-.5)+.24*(f-.5);
     alpha=smoothstep(-.06,.18,heat)*smoothstep(0.,.12,q.y)*(1.-smoothstep(.75,1.,q.y));
     rgb=mix(vec3(.67,.024,.002),vec3(1.,.34,.006),smoothstep(.02,.53,heat));
     rgb=mix(rgb,vec3(1.,.91,.42),smoothstep(.53,.91,heat));
    }
    gl_FragColor=vec4(rgb,alpha*tint.a);
    #include <colorspace_fragment>
   }`
 });
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=5;
 geo.instanceCount=0;scene.add(mesh);
 const light=new T.PointLight(0xffaa48,0,18,1.6);scene.add(light);
 const events=[],particles=[],tint=new T.Color();
 function emit(x,y,a,angle,t,burst=false){
  const seeds=Array.from({length:burst?51:13},()=>[Math.random(),Math.random(),Math.random()]);
  events.push({x,y,a,angle,t,burst,seeds});
 }
 function update(now,s,camera){
  mat.uniforms.time.value=now;camera.updateMatrixWorld();
  let count=0;light.intensity=0;
  function puff(x,y,a,w,h,rot,kind,c,opacity){
   if(opacity<=.01||count>=limit)return;
   const p=particles[count]??(particles[count]={});
   const m=camera.matrixWorldInverse.elements;
   p.x=x;p.y=y;p.z=s-a;p.depth=m[2]*x+m[6]*y+m[10]*p.z+m[14];
   if(p.depth>0)return;
   p.w=w;p.h=h;p.rot=rot;p.kind=kind;p.c=c;p.opacity=opacity;count++;
  }
  for(let k=events.length-1;k>=0;k--){
   const {x,y,a,angle,t,burst,seeds}=events[k],age=now-t;
   if(age>(burst?13:1.75)){events.splice(k,1);continue}
   if(age<0)continue;
   const fade=Math.max(0,1-age/(burst?.47:.19));
   const power=fade*(burst?330:135);
   if(power>light.intensity){light.position.set(x,y+1,s-a);light.intensity=power}
   const fx=-Math.sin(angle),fa=Math.cos(angle);
   if(fade){
    const extent=burst?22:12;
    puff(x,y,a,extent,extent,0,2,0xff9c27,fade*.88);
   }
   for(let i=0;i<seeds.length;i++){
    const [u,v,w]=seeds[i],dir=u*6.283,dx=Math.cos(dir),da=Math.sin(dir);
    if(!burst){
     const along=(.25+v*2.9)*(1-Math.exp(-age*22));
     const side=(w-.5)*(1.8+age*2.7);
     const X=x+fx*along+fa*side,A=a+fa*along-fx*side;
     if(i<7){
      const size=(1.65+u*2.2)*(.6+fade*.52);
      puff(X,y+(u-.5)*.95,A,size,size,dir+age*3,1,0,fade*1.6);
     }else{
      const size=1.65+age*3.6;
      puff(X+age,y+age*(.8+u),A,size,size,dir+age*.48,0,0xa39685,.5*(1-age/1.75));
     }
    }else if(i<11){
     const rise=Math.min(1,age*3.4),size=(3+v*5)*(.35+.65*rise);
     puff(x+dx*rise*1.7,y+age*(2+w*3),a+da*rise*1.7,size,size,dir+age,1,0,Math.min(1,fade*1.9));
    }else if(i<24){
     const r=(age+v*4)%4;
     if(age+v*4<4&&age<4)continue;
     const size=3+r*2.6;
     puff(x+dx*(1+r*.6)+r*.55,y+r*3.2,a+da*(1+r*.55),size,size*1.12,dir+r*.34,0,
      r<1?0x261f1d:0x443d38,.9*(1-r/4)*Math.min(1,(13-age)/3));
    }else if(i<30){
     const size=2+age*6;
     puff(x+dx*age*7,y-1,a+da*age*7,size,size*.54,dir*.08,0,0xb2956b,.8*(1-age/2));
    }else if(i<42){
     const Y=y+age*(9+w*15)-age*age*13;
     if(Y>y-1)puff(x+dx*age*14,Y,a+da*age*14,.38,2.1,dir,2,0xffbf4d,1-age/1.65);
    }else{
     const side=((i-42)%3-1)*.87,along=(Math.floor((i-42)/3)-1)*1.58;
     const height=(2.3+v*1.55)*(.88+.12*Math.sin(age*10+dir)+.09*Math.sin(age*16+w*19));
     const fuel=Math.min(1,(9-age)/2.4);
     if(fuel>0){
      const h=height*fuel;
      puff(x+fx*along+fa*side,y-.3+h*.5,a+fa*along-fx*side,
       (1.2+u*.8)*fuel,h,0,3+dir,0,fuel*.93);
     }
    }
   }
  }
  const visible=particles.slice(0,count).sort((a,b)=>a.depth-b.depth);
  visible.forEach((p,i)=>{
   center.setXYZ(i,p.x,p.y,p.z);params.setXYZW(i,p.w,p.h,p.rot,p.kind);
   tint.set(p.c);color.setXYZW(i,tint.r,tint.g,tint.b,p.opacity);
  });
  geo.instanceCount=count;mesh.visible=count>0;
  if(count)for(const attr of [center,params,color])attr.needsUpdate=true;
 }
 return {emit,clear(){events.length=0},update,dispose(){scene.remove(mesh,light);geo.dispose();mat.dispose();texture.dispose()}};
}
