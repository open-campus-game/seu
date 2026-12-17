"""Run with a local static server and Python Playwright. No hooks in shipped code."""
import os
from playwright.sync_api import sync_playwright

url = os.environ.get("GAME_URL", "http://127.0.0.1:8769/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page()
    page.add_init_script("let seed2058=2058; Math.random=()=>((seed2058=seed2058*16807%2147483647)/2147483647)")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def intercept(route):
        response = route.fetch()
        script = response.text()
        if route.request.url.endswith("games/sipailou-2058/index.js"):
            script = script.replace("raf=requestAnimationFrame(frame)", "window.step=frame")
            script = script.replace("game.draw()", "void 0")
        else:
            script = script.replace(" return {tick,start:()=>start(0,0,0,0),", """
 window.checkScore=()=>{
  const previous=audio.scene,levels=[]
  audio.scene=(count,phase,inside)=>{levels.push([count,phase,inside]);previous(count,phase,inside)}
  start(5,3,0,0)
  const boss=enemies[0]
  tick(.04);hitEnemy(boss,500);tick(.04);hitEnemy(boss,500);tick(.04)
  audio.scene=previous
  return levels
 }
 window.checkCrystal=()=>{
  start(1,0,0,0);setView(0,168,0)
  hp=69;ammo=[21,0,0]
  for(let i=0;i<3;i++)hitEnemy(spawn(0,0,165),100)
  updateWorld(.04)
  const one=drops.length===1&&hp===69
  setView(0,166,0);updateWorld(.04)
  const collected=!drops.length&&hp===94&&ammo.join(',')==='21,3,6'
  hitEnemy(spawn(3,0,165),500);updateWorld(.04)
  return one&&collected&&hp===100&&!drops.length
 }
 window.checkFinale=steady=>{
  const prev=opts.steady
  opts.steady=steady
  start(5,3,0,0)
  const boss=enemies[0],fog=scene.fog.color.clone()
  function run(n){for(let i=0;i<n;i++)updateWorld(.04)}
  run(151) // The flagship finishes deploying at 6 s.
  const deployed=boss.rig.bays.every(o=>o.children.length&&Math.abs(o.position.x)>.07)
  hitEnemy(boss,500);run(16)
  const launch=enemies.length===3&&boss.rig.bays.every(o=>Math.abs(o.position.x)>.29)
  run(21)
  const lane=enemies.slice(1).every(e=>Math.abs(e.p.x)<6&&e.p.z>54&&clearSight(e.p,pos))
  for(const e of enemies.slice(1))hitEnemy(e,80)
  const before=boss.core.rotation.z
  hitEnemy(boss,500);run(15)
  const reverse=boss.core.rotation.z>before&&scene.fog.color.equals(fog)===steady
  hitEnemy(boss,500);run(9)
  pause()
  const altitude=boss.p.y
  tick(.04)
  const paused=boss.p.y===altitude
  resume();run(30);advance(1.2)
  const delayed=state==='play'&&finale.falling&&boss.p.y<altitude
  if(steady)restore()
  else run(140) // Debris stays active until 6.8 s after collapse.
  const cleaned=!finale.falling&&!boss.mesh.parent&&!boss.shadow.parent&&scene.fog.color.equals(fog)
  opts.steady=prev
  return {deployed,launch,lane,reverse,paused,delayed,cleaned}
 }
 window.checkMovement=()=>{
  start(1);setView(0,160,0);spawn(2,0,150)
  const owl=enemies[0]
  owl.attack=3;owl.age=5
  let far=0,peak=0
  for(let i=0;i<195;i++){
   updateWorld(.04)
   far=Math.max(far,owl.p.z-pos.z)
   peak=Math.max(peak,owl.p.y)
  }
  const count=world.children.length
  for(let i=0;i<500;i++){
   trace.ripple(pos);trace.puff(pos,1);trace.scar(pos,false,pos)
  }
  const bounded=count===world.children.length
  trace.step(5)
  const wet=[]
  for(let z=50;z<270;z++)wet.push(wetPatch(0,z))
  return {far,peak,back:dist(owl.p,pos),bounded,wet:wet.filter(Boolean).length}
 }
 window.clearAvenue=()=>{
  start(1,0,0,0)
  setView(0,201,0)
  advance(.04)
  for(let i=0;i<2;i++){
   for(const e of [...enemies])hitEnemy(e,1000)
   advance(1.2)
  }
 }
 window.enterCourt=()=>{start(2,0,0,0);setView(123,175,Math.PI/2)}
 window.checkExit=()=>{
  start(2,0,0,0)
  for(let i=0;i<3;i++){
   for(const e of [...enemies])hitEnemy(e,1000)
   advance(1.2)
  }
  setView(123,175,Math.PI/2)
 }
 window.status2058=()=>({stage,wave,state,hp,shield,kills,gun,ammo,done,x:pos.x,z:pos.z,
 enemies:enemies.map(e=>[e.p.x,e.p.z,e.hp]),portals:portals.length})
 window.autoplay=(first)=>{
  keys.clear()
  let goal=new V(0,0,0)
  if(stage===4)goal.set(-1,0,-12)
  if(portals.length)goal=(portals.find(o=>o.to===first)||portals[0]).mesh.position
  const e=enemies.filter(e=>clearSight(pos,e.p)).sort((a,b)=>dist(pos,a.p)-dist(pos,b.p))[0]
  if(e){
   goal=e.p
   keys.add('KeyJ')
   if(gun!==0)switchGun(0)
  }else if(stage===2&&enemies.length)goal.set(136,0,171.4)
  if(!e&&(portals.length||stage===4||stage<=1||stage===2&&enemies.length))keys.add('KeyW')
  yaw=Math.atan2(pos.x-goal.x,pos.z-goal.z)
 }
 return {tick,start:()=>start(0,0,0,0),""")
        route.fulfill(response=response, body=script)
    page.route("**/games/sipailou-2058/index.js", intercept)
    page.route("**/games/sipailou-2058/campaign.js", intercept)
    page.goto(url + "#/games/sipailou-2058")
    page.wait_for_selector("canvas[data-hall=ready][data-gate=ready][data-swarm=\"4\"]")
    page.evaluate("document.getElementById('launchStart').click()")
    page.evaluate("window.clock=0")
    def advance(frames):
        return page.evaluate("n=>{while(n--)step(clock+=40);return status2058()}", frames)
    page.keyboard.press("2")
    assert advance(1)["gun"] == 1
    page.keyboard.press("3")
    assert advance(1)["gun"] == 1
    page.keyboard.press("1")
    assert advance(1)["gun"] == 0
    page.keyboard.down("ArrowUp")
    assert advance(45)["wave"] == 1
    page.keyboard.up("ArrowUp")
    page.keyboard.down("z")
    assert advance(12)["ammo"][0] < 60
    page.keyboard.up("z")
    page.keyboard.press("p")
    assert advance(40)["state"] == "pause"
    page.keyboard.press("p")
    assert advance(1600)["state"] == "end"
    page.get_by_text("重试本段", exact=True).click()
    # No shooting or teleportation. Walk through each former barrier and the real doorway.
    page.keyboard.down("w")
    direct = advance(1000)
    page.keyboard.up("w")
    assert direct["z"] < -11 and direct["stage"] == 0 and direct["hp"] > 0, direct
    assert "大礼堂" in page.inner_text("#mission")
    page.keyboard.down("s")
    outside_hall = advance(320)
    page.keyboard.up("s")
    assert outside_hall["z"] > 28, outside_hall
    print("Gate → auditorium stage → outside", direct["z"], outside_hall["z"])
    page.evaluate("clearAvenue()")
    page.keyboard.down("ArrowUp")
    beyond = advance(700)
    page.keyboard.up("ArrowUp")
    assert beyond["z"] < -11 and beyond["stage"] == 1 and beyond["portals"] == 4, beyond
    print("Both sets of portals passed on foot", beyond["z"])
    page.evaluate("enterCourt()")
    assert advance(1)["gun"] == 2
    page.keyboard.down("w")
    street = advance(45)
    assert street["stage"] == 2 and street["x"] < 105, street
    avenue = advance(232)
    assert abs(avenue["x"]) < 2, avenue
    page.keyboard.up("w")
    page.keyboard.down("s")
    back = advance(277)
    page.keyboard.up("s")
    assert back["stage"] == 2 and back["x"] > 122 and back["wave"] == 1, back
    print("Court → west entrance → avenue → court", street["x"], avenue["x"], back["x"])
    page.evaluate("checkExit()")
    page.keyboard.down("w")
    outside = advance(43)
    page.keyboard.up("w")
    assert outside["stage"] == 2 and outside["portals"] == 2 and outside["done"] == 1, outside
    page.keyboard.down("ArrowRight")
    advance(18)
    page.keyboard.up("ArrowRight")
    page.keyboard.down("w")
    next_stage = advance(10)
    page.keyboard.up("w")
    assert next_stage["stage"] == 3 and next_stage["done"] == 1, next_stage
    print("West portal → playing field")
    page.reload()
    page.wait_for_selector("canvas[data-hall=ready][data-gate=ready][data-swarm=\"4\"]")
    page.evaluate("document.getElementById('launchStart').click()")
    page.evaluate("window.clock=0")
    previous_best = float("inf")
    for branch in (2, 3):
        result = page.evaluate("""first=>{
          for(let i=0;i<5000;i++){
            autoplay(first);step(clock+=40)
            if(i%25===0&&status2058().state==='end')break
          }
          return status2058()
        }""", branch)
        print(branch, result)
        assert result["state"] == "end" and result["hp"] > 0 and result["done"] == 3
        assert page.locator('.results strong').count() == 4
        page.get_by_text("再次突围", exact=True).click()
    assert page.evaluate("checkCrystal()")
    for steady in (False, True):
        checks = page.evaluate("mode=>checkFinale(mode)", steady)
        print("Finale", steady, checks)
        assert all(checks.values())
    movement = page.evaluate("checkMovement()")
    print("Flight and effects", movement)
    assert movement["far"] > 18 and movement["back"] < 13 and movement["peak"] > 7
    assert movement["bounded"] and 0 < movement["wet"] < 220
    assert not errors, errors
    browser.close()
