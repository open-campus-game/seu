"""Exercise the armor stage, including damage, victory, retry and cleanup."""
import os
from playwright.sync_api import sync_playwright

url=os.environ.get('GAME_URL','http://127.0.0.1:8769/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel=os.environ.get('BROWSER_CHANNEL','chrome'),args=['--enable-unsafe-swiftshader','--autoplay-policy=user-gesture-required'])
    page=browser.new_page(viewport={'width':1100,'height':700})
    page.add_init_script('''
      window.testAudio=[];
      const OriginalAudio=window.Audio;
      window.Audio=function(url){const element=new OriginalAudio(url);window.testAudio.push(element);return element};
    ''')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    def instrument(route):
        response=route.fetch()
        source=response.text().replace('  loop()\n  return {', '''
  loop()
 window.armorTest={restart(){reset(0,false)},
  marks(){return scene.children.filter(o=>o.isMesh&&o.userData.cosmetic&&!o.isInstancedMesh).length},
  blocked(){return !freeVehicle(enemies[0].x,enemies[0].z,0)},
  idleBattle(){
    const render=renderer.render,getDelta=clock.getDelta;
    try{
      renderer.render=()=>{};clock.getDelta=()=>.05;
      for(let i=0;i<1200&&state==='play';i++){cancelAnimationFrame(frame);loop()}
      return hp
    }finally{renderer.render=render;clock.getDelta=getDelta}
  },place(x,z,a){player.position.set(x,0,z);yaw=a;turret=0;speed=0;cooldown=0},
  shot(){fire()},health(){return enemies.map(e=>e.hp)},position(){return player.position.toArray()},
  damageWall(){return rubble.filter(p=>!p.visible).length},aim(){return turret},ready(){return cooldown<=0},spawnFree(){return freeVehicle(player.position.x,player.position.z,yaw)},introVehicles(){return introVehicles.length},
  introTracks(){return introVehicles.map(v=>({links:v.track?.links.length||0,batches:v.track?.batches.length||0,travel:v.track?.travel['1']||0}))},
  enemies(){return enemies.map(e=>[e.x,e.z,e.hp])},burnt(){return enemyModels.map(m=>{let b=false;m.traverse(o=>{if(o.isMesh&&o.material?.customProgramCacheKey?.()==='armor-burnt-wreck')b=true});return b})},calm(){enemies.forEach(e=>e.cool=999)},placeEnemy(i,x,z){const e=enemies[i];e.x=x;e.z=z;e.cool=999;enemyModels[i].position.set(x,0,z)},
  lookAt(i){const e=enemies[i],dx=e.x-player.position.x,dz=e.z-player.position.z;yaw=Math.atan2(-dx,-dz);turret=0;player.rotation.y=yaw}};
 return {''')
        route.fulfill(response=response,body=source)
    page.route('**/games/campus-armor/index.js',instrument)
    page.goto(url+'#/games/campus-armor')
    page.get_by_text('开始行动',exact=True).wait_for(timeout=90000)
    page.get_by_text('开始行动',exact=True).click()
    page.get_by_text('跳过运镜',exact=True).wait_for(timeout=90000)
    assert page.locator('.overlay').is_hidden()
    # The cinematic hides vehicles on its final shot, so only the staged count
    # is timing-independent here.
    assert page.evaluate('armorTest.introVehicles()') >= 4
    # Wait for the first intro frame so the camera clears the hall interior
    # and every moving convoy tank advances its track links.
    page.wait_for_function('armorTest.spawnFree()',timeout=10000)
    page.wait_for_function('armorTest.introTracks().every(t=>t.links===144&&t.batches>0&&t.travel>0)',timeout=10000)
    page.wait_for_function('''()=>{
      const c=document.querySelector('.armor canvas');
      return Math.abs(c.width/c.height-c.clientWidth/c.clientHeight)<0.01
    }''')
    page.set_viewport_size({'width':844,'height':390})
    page.wait_for_function('''()=>{
      const c=document.querySelector('.armor canvas');
      return Math.abs(c.width/c.height-c.clientWidth/c.clientHeight)<0.01
    }''')
    page.set_viewport_size({'width':1100,'height':700})
    page.wait_for_function("testAudio.some(a=>a.src.includes('briefing.mp3')&&(!a.paused||a.currentTime>0))||!document.querySelector('.sound-unlock').hidden")
    if page.locator('.sound-unlock').is_visible():
        page.get_by_text('开启声音',exact=True).click()
    page.wait_for_function("testAudio.some(a=>a.src.includes('briefing.mp3')&&(!a.paused||a.currentTime>0))")
    if page.locator('.exit').inner_text()=='跳过运镜':
        page.click('.exit')
    page.wait_for_function("testAudio.some(a=>a.src.includes('battle.mp3')&&!a.paused)")
    assert page.evaluate("testAudio.find(a=>a.src.includes('battle.mp3')).loop")
    assert page.evaluate("testAudio.find(a=>a.src.includes('briefing.mp3')).paused")
    enemyStart=page.evaluate('armorTest.enemies()')
    page.wait_for_function('(start)=>armorTest.enemies().some((e,i)=>Math.hypot(e[0]-start[i][0],e[1]-start[i][1])>1)',arg=enemyStart,timeout=15000)
    page.evaluate('armorTest.calm()')
    page.click('.music-toggle')
    assert page.evaluate("testAudio.find(a=>a.src.includes('battle.mp3')).paused")
    page.click('.music-toggle')
    page.wait_for_function("!testAudio.find(a=>a.src.includes('battle.mp3')).paused")
    page.keyboard.press('Escape')
    assert page.evaluate("testAudio.find(a=>a.src.includes('battle.mp3')).paused")
    page.get_by_text('继续行动',exact=True).click()
    page.wait_for_function("!testAudio.find(a=>a.src.includes('battle.mp3')).paused")
    initial=page.evaluate('armorTest.position()')
    page.keyboard.down('w')
    page.wait_for_function('(initial)=>armorTest.position()[2]<initial[2]-2',arg=initial,timeout=10000)
    page.keyboard.up('w')
    assert page.evaluate("armorTest.blocked()")
    # Aim west at the building facade across the road.
    page.evaluate('armorTest.place(0,110,Math.PI/2);armorTest.shot()')
    assert page.evaluate('armorTest.marks()')==1
    # Aim at a replaceable wall panel and verify its persistent damage.
    page.evaluate('armorTest.place(22,105,0)')
    page.evaluate('armorTest.shot()')
    assert page.evaluate('armorTest.damageWall()')>0
    # Fight both vehicles from the initial position. Enemy positions are
    # pinned inside the same evaluation as each shot because they now drive.
    page.evaluate('armorTest.place(0,110,0)')
    for _ in range(2):
        page.evaluate('armorTest.placeEnemy(0,0,55);armorTest.lookAt(0);armorTest.shot()')
        page.wait_for_function('armorTest.ready()',timeout=10000)
    assert page.evaluate('armorTest.health()')[0]==0
    page.keyboard.down('e')
    page.wait_for_function('armorTest.aim() < -0.56',timeout=5000)
    page.keyboard.up('e')
    page.evaluate('armorTest.placeEnemy(1,28,65);armorTest.lookAt(1);armorTest.shot()')
    page.wait_for_function('armorTest.ready()',timeout=10000)
    page.evaluate('armorTest.placeEnemy(1,28,65);armorTest.lookAt(1);armorTest.shot()')
    page.keyboard.press('Escape')
    page.wait_for_timeout(650)
    page.get_by_text('继续行动',exact=True).click()
    # A second patrol takes over without a victory panel or music restart.
    page.wait_for_function("armorTest.health().every(h=>h===2)")
    assert page.locator('.overlay').is_hidden()
    assert not page.evaluate("testAudio.find(a=>a.src.includes('battle.mp3')).paused")
    page.evaluate("armorTest.restart()")
    assert page.evaluate('armorTest.health()')==[2,2]
    assert page.evaluate('armorTest.burnt()')==[False,False]
    assert page.evaluate('armorTest.damageWall()')==0
    assert page.evaluate('armorTest.marks()')==0
    assert page.evaluate('armorTest.idleBattle()')==0
    page.get_by_text('行动中止',exact=True).wait_for()
    page.get_by_text('重新行动',exact=True).click()
    page.click('.exit');page.wait_for_selector('.hub-entry-main')
    assert page.locator('canvas').count()==0
    assert page.evaluate("testAudio.every(a=>a.paused)")
    # A launcher click unlocks the opening briefing voice before the module loads.
    page.click('.browse')
    page.locator('dialog [data-route="#/games/campus-armor"]').click()
    page.get_by_text('开始行动',exact=True).wait_for(timeout=90000)
    assert not page.evaluate("testAudio.filter(a=>a.src.includes('briefing.mp3')).some(a=>!a.paused)")
    page.get_by_text('开始行动',exact=True).click()
    page.get_by_text('跳过运镜',exact=True).wait_for(timeout=90000)
    page.wait_for_function("testAudio.filter(a=>a.src.includes('briefing.mp3')).some(a=>!a.paused)")
    assert page.locator('.overlay').is_hidden()
    assert page.locator('.sound-unlock').is_hidden()
    page.click('.exit');page.click('.exit')
    page.wait_for_selector('.hub-entry-main')
    assert page.evaluate("testAudio.every(a=>a.paused)")
    assert not errors,errors
    browser.close()
