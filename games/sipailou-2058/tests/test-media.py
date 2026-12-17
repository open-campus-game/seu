"""Check rendered assets, audio output and per-module settings in a fresh browser context."""
import os, json
from playwright.sync_api import sync_playwright

url=os.environ.get('GAME_URL','http://127.0.0.1:8769/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel=os.getenv('BROWSER_CHANNEL','chrome'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1100,'height':660})
    errors=[]
    page.on('pageerror', lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    def instrument(route):
        rsp=route.fetch()
        src=rsp.text().replace('master=bus(limiter,0)', '''const analyser=ctx.createAnalyser()
   analyser.fftSize=4096
   limiter.connect(analyser)
   window.checkMix=()=>{
     const samples=new Float32Array(4096)
     analyser.getFloatTimeDomainData(samples)
     return {master:master.gain.value,radio:!!announcement,sources:Object.keys(tracks),state:ctx.state,peak:Math.max(...samples.map(Math.abs)),levels:Object.values(tracks).map(n=>n.gain.value)}
   }
   master=bus(limiter,0)''')
        route.fulfill(response=rsp,body=src)
    page.route('**/games/sipailou-2058/audio.js',instrument)
    page.goto(url)
    page.wait_for_selector('.hub-entry-main',timeout=10000)
    if not page.locator('.shelf > [aria-live] [data-route="#/games/sipailou-2058"]').count():
        page.click('.browse')
    page.locator('.hub-entry[data-route="#/games/sipailou-2058"]:visible').first.click()
    page.wait_for_selector('canvas[data-gate=ready][data-hall=ready][data-swarm="4"][data-flagship=baked][data-props="3"][data-lamps=ready][data-crystal=ready]',timeout=90000)
    page.locator('#launchStart').click()
    page.keyboard.press('KeyP')
    page.wait_for_function("!document.getElementById('shade').hidden")
    page.locator('#sheet').get_by_text('操作与设置').click()
    mixers=page.locator('.mixer')
    assert mixers.count()==4
    assert mixers.evaluate_all("els=>els.map(e=>e.childNodes[0].textContent)")==['音乐','音效','环境','广播']
    page.locator('#sheet').evaluate('el=>el.scrollTop=el.scrollHeight')
    assert page.locator('.settings-bar button').evaluate('el=>el.getBoundingClientRect().top < el.closest("#sheet").getBoundingClientRect().top+20')
    page.keyboard.press('Escape')
    page.locator('#sheet').get_by_text('操作与设置').click()
    # Return to pause, resume and unlock audio with a user gesture.
    page.locator('#sheet').get_by_text('返回',exact=True).click()
    page.locator('#sheet').get_by_text('继续',exact=True).click()
    page.keyboard.press('KeyW')
    page.wait_for_function('window.checkMix && checkMix().state==="running" && checkMix().sources.length===5 && checkMix().peak>.002',timeout=15000)
    print('play',page.evaluate('checkMix()'))
    assert set(page.evaluate("checkMix().sources"))=={'advance','assault','siege','rain','overdrive'}
    page.keyboard.press('KeyP')
    page.wait_for_function("!document.getElementById('shade').hidden")
    page.locator('#sheet').get_by_text('操作与设置').click()
    page.locator('.mixer input').first.fill('0')
    page.reload()
    stored=json.loads(page.evaluate("localStorage.getItem('oc.seu.2058.options')"))
    assert stored['music']==0, stored
    assert page.evaluate("localStorage.getItem('sip.2058.v1')") is None
    assert page.evaluate("localStorage.getItem('sip.2058.best')") is None
    assert not errors,errors
    browser.close()
