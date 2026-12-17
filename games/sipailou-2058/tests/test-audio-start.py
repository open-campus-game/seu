"""A stalled late-game track must not delay the opening music or radio."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.getenv("BROWSER_CHANNEL", "chrome"),
        args=["--enable-unsafe-swiftshader","--autoplay-policy=user-gesture-required"])
    page = browser.new_page(has_touch=True, is_mobile=True, viewport=dict(width=844,height=390))
    errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.add_init_script("""
      const nativeFetch=window.fetch
      window.fetch=(url,...args)=>String(url).endsWith('/overdrive.mp3')?
        new Promise(resolve=>{window.releaseLast=()=>resolve(nativeFetch(url,...args))}):nativeFetch(url,...args)
      const resume=AudioContext.prototype.resume
      let allowed=false
      document.addEventListener('touchend',()=>allowed=true,true)
      AudioContext.prototype.resume=function(){
        if(!allowed)return Promise.reject(new Error('Simulated gesture requirement'))
        return resume.call(this)
      }
    """)
    def instrument(route):
        response=route.fetch()
        src=response.text().replace('master=bus(limiter,0)', '''window.audioStart=()=>[ctx.state,...Object.keys(tracks)]
   master=bus(limiter,0)''')
        route.fulfill(response=response,body=src)
    page.route('**/games/sipailou-2058/audio.js',instrument)
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:8769/')+'#/games/sipailou-2058')
    page.locator('#launchStart').wait_for(timeout=60000)
    page.locator('#launchStart').tap()
    page.wait_for_function("window.releaseLast && window.audioStart && audioStart().includes('advance')",timeout=60000)
    assert 'overdrive' not in page.evaluate("audioStart()")
    page.wait_for_function("audioStart()[0]==='running'")
    page.evaluate("releaseLast()")
    page.wait_for_function("audioStart().includes('overdrive')")
    assert not errors,errors
    browser.close()
