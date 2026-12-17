import * as T from '../../vendor/three.module.min.js';
// Match the belt path in art/build.py. Bottom segments move against vehicle travel.
const L=5.1,r=.59,arc=Math.PI*r,loop=2*(L+arc);
function belt(o,t){
 t=T.MathUtils.euclideanModulo(t,loop);
 let a=0,y,z;
 if(t<L){y=t-L/2;z=0}
 else if(t<L+arc){a=(t-L)/r;y=L/2+r*Math.sin(a);z=r-r*Math.cos(a)}
 else if(t<2*L+arc){a=Math.PI;y=1.5*L+arc-t;z=2*r}
 else{a=Math.PI+(t-2*L-arc)/r;y=-L/2+r*Math.sin(a);z=r-r*Math.cos(a)}
 o.position.setY(z+.075).setZ(-y);o.rotation.x=a;
}
export {belt,loop};
