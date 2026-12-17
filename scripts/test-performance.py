"""Fixed camera and synthetic multi-unit load, without runtime debug APIs."""
import os, json
from playwright.sync_api import sync_playwright
url=os.getenv('GAME_URL','http://127.0.0.1:8976/')
with sync_playwright() as pw:
    engine=os.getenv('ENGINE','chrome')
    browser=(pw.webkit.launch() if engine=='webkit' else pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader']))
    p=browser.new_page(viewport={'width':960,'height':540})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text[:250]) if m.type=='error' else None)
    def patch(route):
        res=route.fetch()
        src=res.text()
        if route.request.url.endswith('sipailou-2058/index.js'):
            src=src.replace('raf=requestAnimationFrame(frame)','window.nextFrame=frame').replace('game.draw()','void 0')
        else:
            src=src.replace(' return {tick,start:()=>start(0,0,0,0),unlockAudio(){',' window.bench={start,setView,enemies,spawn,renderer,opts,quality,updateWorld}\n return {tick,start:()=>start(0,0,0,0),unlockAudio(){')
        route.fulfill(response=res,body=src)
    p.route('**/src/modules/games/sipailou-2058/index.js',patch)
    p.route('**/src/modules/games/sipailou-2058/campaign.js',patch)
    p.goto(url.rstrip('/')+'/#/games/sipailou-2058')
    p.wait_for_selector('canvas[data-hall=ready][data-swarm="4"][data-props="3"][data-distance="3"]',timeout=20000)
    p.wait_for_timeout(800)
    print(engine,p.evaluate("""()=>{const {renderer:r,enemies,spawn,setView}=bench
      setView(0,244,0,.035)
      for(let i=0;i<24;i++)spawn(i%6===0?3:i%6===1?2:0,(i%6-2.5)*2,207-9*Math.floor(i/6))
      r.info.autoReset=false
      window.measure=()=>{
        r.info.reset();nextFrame(window.ms=(window.ms||0)+16)
        return {calls:r.info.render.calls,triangles:r.info.render.triangles,width:r.domElement.width,units:enemies.length}
      }
      return {ready:Math.round(performance.now()),bytes:performance.getEntriesByType('resource').filter(r=>r.name.includes('/models/')).reduce((a,r)=>a+r.encodedBodySize,0)}
    }"""),flush=True)
    for q in os.getenv('TIERS','high,medium,low,high').split(','):
        report=p.evaluate("""q=>{
          if(q!=='default')bench.quality(q)
          measure()
          const result=measure()
          if(result.units!==24)throw Error('Missing enemies')
          return result
        }""",q)
        print(q,json.dumps(report),flush=True)
        p.screenshot(path='/tmp/sipailou-'+q+'.jpg')
    result=p.evaluate("""()=>{
      const {enemies,quality,setView,updateWorld}=bench
      quality('low')
      measure()
      const before=enemies.filter(e=>e.distant).length
      for(let i=0;i<360;i++){
       if(i%60===0)setView(0,i%120?214:244,0,0)
       updateWorld(.016)
       if(enemies.some(e=>!Number.isFinite(e.p.x+e.p.y+e.p.z)))throw Error('Non-finite position')
      }
      quality('high')
      setView(0,202,0,0)
      updateWorld(.016)
      return {before,after:enemies.filter(e=>e.distant).length,
       visible:enemies.filter(e=>e.mesh.children.filter(o=>o.visible).length===1).length}
    }""")
    print('LOD transitions',result)
    assert result['before']==24 and result['after']<24 and result['visible']==24
    assert not errors,errors
    browser.close()
