"""Check both browser autoplay policies using a fresh profile for each run."""
import os
from playwright.sync_api import sync_playwright

url=os.environ.get('GAME_URL','http://127.0.0.1:8769/')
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
            page.get_by_text('开启声音',exact=True).wait_for(timeout=10000)
            assert page.evaluate("testAudio.find(a=>a.src.includes('intro.mp3')).paused")
            page.get_by_text('开启声音',exact=True).click()
        page.wait_for_function("testAudio.some(a=>a.src.includes('intro.mp3')&&!a.paused)",timeout=10000)
        assert page.locator('.sound-unlock').is_hidden()
        if page.locator('.exit').inner_text()=='跳过运镜':
            page.locator('.exit').click()
        page.wait_for_function("testAudio.some(a=>a.src.includes('battle.mp3')&&!a.paused)",timeout=10000)
        assert not errors,errors
        browser.close()
