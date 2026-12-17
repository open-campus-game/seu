// With local server running and playwright-core installed, run node campus-walking/tests/test-walk.cjs.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage()
  page.on('pageerror',console.error)
  await page.route('**/campus-walking/index.js',async route=>{
   const response=await route.fetch()
   let body=(await response.text()).replaceAll('raf=requestAnimationFrame(frame)','window.tick=frame')
    .replace('renderer.render(scene,camera)','window.point=pos.toArray();window.heading=yaw;renderer.render(scene,camera)')
   body=body.replace(' return {unmount(){',' window.layout={blocks,sites,roads};window.place=(x,z,a)=>{pos.set(x,1.65,z);yaw=a;dirty=true}\n return {unmount(){')
   await route.fulfill({response,body})
  })
  await page.goto((process.env.GAME_URL||'http://127.0.0.1:8769/')+'#/walk')
  await page.waitForSelector('canvas[data-hall=ready]',{timeout:30000})
  const advance=n=>page.evaluate(frames=>{
   window.time=window.time||0
   while(frames-->0)tick(window.time+=40)
   return point
  },n)
  // Conservative half-metre raster of the outdoor collision rectangles.
  const {sites,blocks,roads}=await page.evaluate(()=>window.layout)
  const size=1050,grid=new Uint8Array(size*size)
  const idx=(x,z)=>Math.round(2*x)+630+(Math.round(z*2)+410)*size
  for(let i=0;i<size;i++)for(let j=0;j<size;j++){
   const x=(i-630)/2,z=(j-410)/2
   if(x<=(Math.abs(z-28)<4?-315:z>96?-186:-305)||x>=(Math.abs(z-74)<4?177:167)||z<=(x<0?-149:-199)||z>=305||(z>=280&&Math.abs(x)>=25))grid[i+j*size]=1
  }
  for(const [x,z,w,d] of blocks){
   for(let i=Math.floor(2*x-w-.56);i<=Math.ceil(2*x+w+.56);i++)
    for(let j=Math.floor(2*z-d-.56);j<=Math.ceil(2*z+d+.56);j++)grid[idx(i/2,j/2)]=1
  }
  const paved=new Uint8Array(size*size)
  for(const [x,z,w,d] of roads){
   for(let i=Math.ceil(2*x-w+.4);i<=2*x+w-.4;i++)
    for(let j=Math.ceil(2*z-d+.4);j<=2*z+d-.4;j++){
     const k=idx(i/2,j/2)
     if(!grid[k])paved[k]=1
    }
  }
  const todo=[idx(0,302)]
  for(let n=0;n<todo.length;n++)for(const step of [-1,1,-size,size]){
   const k=todo[n]+step
   if(paved[k]===1){paved[k]=2;todo.push(k)}
  }
  for(const [name,x,z] of [...sites,['前工院西门',116,175],['院心',136,175],['北廊',136,168],['南廊',136,182],['东廊',150,175],['东门外',174,74],['西门外',-312,28]]){
   assert.equal(paved[idx(x,z)],2,'paved route to '+name)
  }
  console.log(sites.length,'viewpoints and both side exits reachable on pavement')
  assert.equal(await page.locator('#credit').count(),0)
  await page.keyboard.press('m')
  assert.equal(await page.locator('dialog #credit').isVisible(),true)
  await page.keyboard.press('m')
  for(let x=123;x<=149;x+=.5)for(const z of [168,182])assert.equal(paved[idx(x,z)],2)
  for(let z=168;z<=182;z+=.5)for(const x of [123,149])assert.equal(paved[idx(x,z)],2)
  const queue=[idx(0,302)]
  for(let n=0;n<queue.length;n++)for(const offset of [-1,1,-size,size]){
   const k=queue[n]+offset
   if(grid[k]===0){grid[k]=2;queue.push(k)}
  }
  for(const [name,x,z] of sites)assert.equal(grid[idx(x,z)],2,name)
  console.log(sites.length,'outdoor points reachable')
  const keyboard=page.keyboard
  const initial=await advance(1)
  const heading=()=>page.evaluate(()=>window.heading)
  for(const [key,direction] of [['a',1],['ArrowRight',-1],['d',-1],['ArrowLeft',1]]){
   const before=await heading()
   await keyboard.down(key)
   assert.deepEqual(await advance(25),initial)
   await keyboard.up(key)
   assert(Math.abs(await heading()-before-direction*Math.PI/2)<1e-6)
  }
  await page.mouse.move(500,350)
  await page.mouse.down()
  await page.mouse.move(600,350)
  await page.mouse.up()
  await keyboard.down('w')
  await keyboard.down('a')
  const curved=await advance(5)
  assert(curved[0]>initial[0]&&curved[2]<initial[2])
  assert(Math.abs(await heading()+.4-Math.PI/10)<1e-6)
  await keyboard.up('a')
  await keyboard.up('w')
  await page.evaluate(()=>window.place(104,175,-Math.PI/2))
  await keyboard.down('w')
  const court=await advance(40)
  assert(court[0]>122&&court[0]<125)
  await keyboard.up('w')
  await keyboard.down('s')
  assert((await advance(40))[0]<105)
  await keyboard.up('s')
  await keyboard.press('m')
  await page.locator('g[data-i="0"]').click()
  await keyboard.down('w')
  const gate=await advance(630)
  console.log('closed',gate)
  assert(gate[2]>21&&gate[2]<22)
  await keyboard.press('e')
  const stage=await advance(315)
  console.log('stage',stage)
  assert(stage[2]<-16&&stage[1]>3)
  await keyboard.up('w')
  await keyboard.down('s')
  const outside=await advance(300)
  console.log('outside',outside)
  assert(outside[2]>27&&outside[1]===1.65)
  await keyboard.up('s')
  for(const side of [-1,1]){
   await page.evaluate(s=>window.place(-215.65,-75+s*11.2,s>0?0:Math.PI),side)
   await keyboard.down('Shift')
   await keyboard.down('w')
   const midway=await advance(86)
   const landing=await advance(114)
   const descent=await advance(200)
   await keyboard.up('w')
   assert(midway[1]>3.3&&midway[1]<3.8)
   assert(Math.abs(landing[1]-5.49)<.01&&Math.abs(landing[2]+75)<.01)
   assert(Math.abs(descent[2]+75+side*11.2)<.01&&descent[1]===1.65)
   console.log('gym stair',side,midway,landing,descent)
  }
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
