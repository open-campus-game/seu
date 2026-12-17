"""Exercise mission triggers with an accelerated simulation and the live campus."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel=os.getenv('BROWSER_CHANNEL','chrome'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(has_touch=True,is_mobile=True,viewport={'width':844,'height':390})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    def instrument(route):
        response=route.fetch()
        src=response.text().replace('  loop()\n  return {','''  loop()
  window.test={
    radio(){return [openingTrack.src,openingTrack.currentTime,openingTrack.paused]},
    jump(n){reset(n,false)},
    clearPatrol(){enemies.forEach((_,i)=>park(i))},
    brake(){keys.add('KeyW');speed=7},
    release(){keys.clear()},
    pos(){return player.position.toArray()},
    ally(){return [missionState.ally.visible,missionState.ally.position.toArray()]},
    friend(){const f=document.querySelector('.friend');return [f.hidden,f.className,f.textContent,document.querySelector('.nav').textContent]},
    info(){return [stage,state,hp,kills,missionState.checkpoint,missionState.repair,...enemies.map(e=>e.hp)]},
    place(x,z,a=0){player.position.set(x,0,z);speed=turret=cooldown=0;yaw=a;resetChaseCamera()},
    shoot(){fire();return [cooldown,rubble.filter(o=>!o.visible).length]},
    breakDown(){for(let i=0;i<3;i++)missionState.hurt();const a=missionState.ally.position;this.place(a.x,a.z+6,0)},
    run(n,follow=false){
      const draw=renderer.render,delta=clock.getDelta
      const blocked=[]
      try{
        renderer.render=()=>{};clock.getDelta=()=>.05
        for(let i=0;i<n&&state==='play';i++){
          enemies.forEach(e=>e.cool=999)
          if(follow){
            this.clearPatrol()
            const a=missionState.ally,p=a.position
            if(!world.free(p.x,p.z))blocked.push([p.x,p.z])
            this.place(p.x+10*Math.sin(a.rotation.y),p.z+10*Math.cos(a.rotation.y),a.rotation.y)
          }
          cancelAnimationFrame(frame);loop()
        }
      }finally{renderer.render=draw;clock.getDelta=delta}
      return blocked
    }
  }
  return {''')
        route.fulfill(response=response,body=src)
    page.route('**/games/campus-armor/index.js',instrument)
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:8769/')+'#/games/campus-armor')
    page.get_by_text('开始行动',exact=True).tap(timeout=90000)
    page.get_by_text('跳过运镜',exact=True).tap(timeout=90000)
    ev=page.evaluate

    ev('test.jump(1);test.place(-74,74);test.run(1);test.clearPatrol();test.place(-74,8);test.run(1)')
    page.wait_for_function("test.radio()[0].endsWith('/rescue.mp3') && test.radio()[1]>0 && !test.radio()[2]")
    # Wave-two enemies are intentionally left alive: parking beside the Wolf
    # must still start the transfer.
    ev('test.place(-146,-7,Math.PI);test.run(1)')
    if os.getenv('SNAPS'):page.screenshot(path='/tmp/rescue.jpg')
    assert ev('test.shoot()')==[0,0]
    ev('test.place(-141,8,Math.PI/2);test.run(35)')
    status=ev('test.friend()')
    assert not status[0] and 'busy' in status[1] and '接收中' in status[2] and '接收中' not in status[3],status
    page.locator('.pause').tap()
    assert ev('test.info()[1]')=='pause'
    page.locator('.start').tap()
    ev('test.run(48)')
    assert ev('test.info()[0]')==2
    assert ev('test.pos()')==[-141,0,8]
    assert page.locator('.overlay').is_hidden()
    page.wait_for_function("test.radio()[0].endsWith('/escort.mp3') && test.radio()[1]>0 && !test.radio()[2]")
    ev('test.breakDown();test.run(20)')
    status=ev('test.friend()')
    assert 'repair' in status[1] and '抢修中' in status[2] and '抢修中' not in status[3],status
    ev('test.run(85)')
    assert not ev('test.info()[5]')
    blocked=ev('test.run(1450,true)')
    assert not blocked,blocked[:5]
    assert ev('test.info()[0]')==3,ev('test.info()')
    assert ev('test.ally()')==[True,[-30,0,56]],ev('test.ally()')
    assert page.locator('.overlay').is_hidden()
    ev('test.jump(3);test.run(1)')
    for z in [120,185,230]:
        assert ev('test.info().slice(-2)')==[2,2]
        ev(f'test.clearPatrol();test.place(0,{z},Math.PI);test.run(1)')
    ev('test.place(0,253,Math.PI);test.brake();test.run(65)')
    assert page.locator('.dock.online').is_visible()
    assert 255<=ev('test.pos()[2]')<=264
    ev('test.release();test.run(54)')
    assert ev('test.info().slice(-2)')==[2,0]
    if os.getenv('SNAPS'):page.screenshot(path='/tmp/dock.jpg')
    ev('test.place(0,240);test.run(60)')
    assert '暂停' in page.locator('.dock').inner_text()
    ev('test.place(0,262);test.run(135)')
    assert ev('test.info().slice(-2)')==[2,2]
    ev('test.run(175)')
    assert ev('test.info()[1]')=='outro',ev('test.info()')
    page.locator('.exit').tap()
    assert ev('test.info()[1]')=='end'
    assert page.locator('.chapters button').count()==4
    assert not errors,errors
    browser.close()
