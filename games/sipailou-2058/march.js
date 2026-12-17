// Score authored entry lanes only. A hidden approach wins over a visible one.
export function entrance(lanes,pos,yaw,free,sight,enemies){
 let best=lanes[0],score=-Infinity
 for(const [x,z,via] of lanes){
  const p={x,z}
  if(!free(x,z)||!sight(p,{x:via[0],z:via[1]}))continue
  const d=Math.hypot(x-pos.x,z-pos.z)
  const front=-(x-pos.x)*Math.sin(yaw)-(z-pos.z)*Math.cos(yaw)
  const crowded=enemies.some(e=>Math.hypot(e.p.x-x,e.p.z-z)<2)
  const value=Math.min(d,45)+(front<.62*d?16:0)+(sight(p,pos)?0:24)-(crowded?60:0)
  if(value>score){score=value;best=[x,z,via]}
 }
 return best
}

// Search only after a sustained stall. Stop at the first clear approach.
export function around(start,goal,free,sight){
 const queue=[start],seen=new Set(['0,0'])
 for(let i=0;i<queue.length&&i<240;i++){
  const p=queue[i]
  if(i&&sight(p,goal)){
   let step=p
   while(step.prev!==start&&!sight(start,step))step=step.prev
   return {x:step.x,z:step.z}
  }
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=p.x+dx,z=p.z+dz,key=Math.round(x-start.x)+','+Math.round(z-start.z)
   if(seen.has(key))continue
   seen.add(key)
   if(free(x,z)&&sight(p,{x,z}))queue.push({x,z,prev:p})
  }
 }
 return null
}

export function flyby(p,pos,width,open){
 const side=p.x>pos.x?-1:1
 const length=Math.hypot(pos.x-p.x,pos.z-p.z)||1
 const dx=(pos.x-p.x)/length,dz=(pos.z-p.z)/length
 for(const sign of [side,-side]){
  const points=[[6,.3],[17,.55],[20,1],[14,1.3]].map(([forward,lateral])=>({
   x:pos.x+forward*dx+sign*width*lateral*dz,
   z:pos.z+forward*dz-sign*width*lateral*dx
  }))
  if(points.every((q,i)=>open(points[i-1]||p,q)))return points
 }
 return []
}
