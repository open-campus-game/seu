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
        source=response.text().replace(' return {unmount(){', '''
 window.armorTest={place(x,z,a){player.position.set(x,0,z);yaw=a;turret=0;speed=0;cooldown=0},
  shot(){fire()},health(){return enemies.map(e=>e.hp)},position(){return player.position.toArray()},
  damageWall(){return rubble.filter(p=>!p.visible).length},aim(){return turret},ready(){return cooldown<=0},spawnFree(){return freeVehicle(player.position.x,player.position.z,yaw)},introVehicles(){return introVehicles.length}};
 return {unmount(){''')
        route.fulfill(response=response,body=source)
    page.route('**/games/campus-armor/index.js',instrument)
    page.goto(url+'#/games/campus-armor')
    page.get_by_text('跳过运镜',exact=True).wait_for(timeout=90000)
    assert page.locator('.overlay').is_hidden()
    # The cinematic hides vehicles on its final shot, so only the staged count
    # is timing-independent here.
    assert page.evaluate('armorTest.introVehicles()') >= 4
    # Wait for the first intro frame so the camera clears the hall interior.
    page.wait_for_function('armorTest.spawnFree()',timeout=10000)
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
    # Aim at a replaceable wall panel and verify its persistent damage.
    page.evaluate('armorTest.place(22,105,0)')
    page.evaluate('armorTest.shot()')
    assert page.evaluate('armorTest.damageWall()')>0
    # Fight both vehicles from the initial position using ordinary controls.
    page.evaluate('armorTest.place(0,110,0)')
    for _ in range(2):
        page.keyboard.press('Space')
        page.wait_for_function('armorTest.ready()',timeout=10000)
    assert page.evaluate('armorTest.health()')[0]==0
    page.keyboard.down('e')
    page.wait_for_function('armorTest.aim() < -0.56',timeout=5000)
    page.keyboard.up('e')
    page.keyboard.press('Space')
    page.wait_for_function('armorTest.ready()',timeout=10000)
    page.keyboard.press('Space')
    assert page.evaluate('armorTest.health()')==[0,0], page.evaluate('([armorTest.health(),armorTest.aim(),armorTest.position()])')
    page.get_by_text('任务完成',exact=True).wait_for(timeout=5000)
    assert page.evaluate("testAudio.find(a=>a.src.includes('battle.mp3')).paused")
    page.get_by_text('重新行动',exact=True).click()
    assert page.evaluate('armorTest.health()')==[2,2]
    assert page.evaluate('armorTest.damageWall()')==0
    page.click('.exit');page.wait_for_selector('.hub-entry-main')
    assert page.locator('canvas').count()==0
    assert page.evaluate("testAudio.every(a=>a.paused)")
    # A launcher click unlocks the opening briefing voice before the module loads.
    page.click('.browse')
    page.locator('dialog [data-route="#/games/campus-armor"]').click()
    page.get_by_text('跳过运镜',exact=True).wait_for(timeout=90000)
    page.wait_for_function("testAudio.filter(a=>a.src.includes('briefing.mp3')).some(a=>!a.paused)")
    assert page.locator('.overlay').is_hidden()
    assert page.locator('.sound-unlock').is_hidden()
    page.click('.exit');page.click('.exit')
    page.wait_for_selector('.hub-entry-main')
    assert page.evaluate("testAudio.every(a=>a.paused)")
    assert not errors,errors
    browser.close()
