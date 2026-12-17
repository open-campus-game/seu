"""Check rendered assets, audio output and mixing in a fresh browser context."""
import os
from playwright.sync_api import sync_playwright

url=os.environ.get('GAME_URL','http://127.0.0.1:8769/play/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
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
     return {master:master.gain.value,radio:!!radio,sources:Object.keys(tracks),state:ctx.state,peak:Math.max(...samples.map(Math.abs)),levels:Object.values(tracks).map(n=>n.gain.value)}
   }
   master=bus(limiter,0)''')
        route.fulfill(response=rsp,body=src)
    page.route('**/sound.js',instrument)
    page.goto(url)
    page.wait_for_selector('canvas[data-gate=ready][data-hall=ready][data-swarm="4"][data-flagship=baked][data-props="3"][data-lamps=ready][data-crystal=ready]')
    page.click('#collection')
    for i in range(7):
        page.wait_for_function("!document.querySelector('#archive p').textContent.includes('调取')")
        assert '失败' not in page.inner_text('#archive p')
        assert page.locator('#archive canvas').count() == 1
        if i < 6:
            page.click('[data-next]')
    page.keyboard.press('Escape')
    page.click('#start')
    page.wait_for_function('window.checkMix && checkMix().sources.length===5 && checkMix().peak>.002',timeout=12000)
    print('play',page.evaluate('checkMix()'))
    page.wait_for_function('checkMix().radio')
    assert page.evaluate("checkMix().sources") == ['advance','assault','siege','rain','overdrive']
    page.wait_for_function('checkMix().levels[0]>.1 && checkMix().levels[1]===0')
    page.keyboard.down('w')
    page.wait_for_function("checkMix().levels[1]>.13 && checkMix().levels[0]<.05",timeout=18000)
    page.keyboard.up('w')
    page.keyboard.down('j')
    page.wait_for_timeout(350)
    page.keyboard.up('j')
    assert page.evaluate('checkMix().peak')>0
    page.keyboard.press('p')
    page.wait_for_function("checkMix().state==='suspended'")
    page.locator('#sheet').get_by_text('操作与设置').click()
    assert page.locator('.mixer').count()==4
    assert page.locator('.mixer').evaluate_all("els=>els.map(e=>e.childNodes[0].textContent)")==['音乐','音效','环境','广播']
    page.locator('.mixer input').first.fill('0')
    page.keyboard.press('p')
    page.wait_for_function("checkMix().state==='running' && [0,1,2,4].every(i=>checkMix().levels[i]<.002)",timeout=10000)
    print('music down',page.evaluate('checkMix()'))
    page.keyboard.press('p')
    page.locator('#sheet').get_by_text('操作与设置').click()
    page.locator('#sheet').get_by_text('静音 · 关').click()
    page.keyboard.press('p')
    page.wait_for_function("checkMix().state==='running' && checkMix().master<.001")
    page.reload()
    assert page.evaluate("JSON.parse(localStorage.getItem('sip.options')).music===0")
    assert not errors,errors
    browser.close()
