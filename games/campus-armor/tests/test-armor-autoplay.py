"""Check both browser autoplay policies using a fresh profile for each run."""
import os
from playwright.sync_api import sync_playwright

url=os.environ.get('GAME_URL','http://127.0.0.1:8769/')
TIMEOUT=30000
with sync_playwright() as pw:
    for policy in ['no-user-gesture-required','user-gesture-required']:
        browser=pw.chromium.launch(channel=os.environ.get('BROWSER_CHANNEL','chrome'),
            args=['--enable-unsafe-swiftshader','--autoplay-policy='+policy])
        page=browser.new_page(viewport={'width':800,'height':600})
        page.add_init_script('''window.testAudio=[];const NativeAudio=window.Audio;
          window.Audio=function(url){const a=new NativeAudio(url);testAudio.push(a);return a}''')
        if policy=='user-gesture-required':
            page.add_init_script('''
              let allowedByGesture=false;document.addEventListener('pointerdown',()=>allowedByGesture=true,true);
              const nativePlay=HTMLMediaElement.prototype.play;
              HTMLMediaElement.prototype.play=function(){
                if(!allowedByGesture)
                  return Promise.reject(new DOMException('Autoplay blocked','NotAllowedError'));
                return nativePlay.call(this);
              };
            ''')
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url+'#/games/campus-armor')
        page.get_by_text('跳过运镜',exact=True).wait_for(timeout=90000)
        if policy=='user-gesture-required':
            page.get_by_text('开启声音',exact=True).wait_for(timeout=TIMEOUT)
            assert not page.evaluate("testAudio.some(a=>a.src.includes('briefing.mp3')&&!a.paused)")
            page.get_by_text('开启声音',exact=True).click()
        # If the slow software renderer lets the 16 s intro finish before this
        # check, currentTime > 0 still proves the voice clip played.
        page.wait_for_function(
            "testAudio.some(a=>a.src.includes('briefing.mp3')&&(!a.paused||a.currentTime>0))",
            timeout=TIMEOUT)
        assert page.locator('.sound-unlock').is_hidden()
        if page.locator('.exit').inner_text()=='跳过运镜':
            page.locator('.exit').click()
        page.wait_for_function("testAudio.some(a=>a.src.includes('battle.mp3')&&!a.paused)",timeout=TIMEOUT)
        assert page.evaluate("testAudio.every(a=>!a.src.includes('intro.mp3'))")
        assert not errors,errors
        browser.close()
