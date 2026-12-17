"""Check touch HUD bounds and interaction in portrait and landscape."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.environ.get('BROWSER_CHANNEL','chrome'),
                                 args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(has_touch=True, is_mobile=True, viewport=dict(width=844,height=390))
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(os.environ.get('GAME_URL','http://127.0.0.1:8769/')+'#/games/campus-armor')
    page.get_by_text('开始行动',exact=True).tap(timeout=90000)
    page.get_by_text('跳过运镜',exact=True).tap(timeout=90000)
    for width,height in [(320,640),(390,844),(667,375),(844,390)]:
        page.set_viewport_size(dict(width=width,height=height))
        page.wait_for_function('w=>innerWidth===w',arg=width)
        assert page.evaluate("""()=>{
          const top=document.querySelector('.armor .top')
          return top.getBoundingClientRect().height<=44 &&
            [...document.querySelectorAll('.armor button,.armor .stick')].every(b=>{
              const r=b.getBoundingClientRect()
              return !r.width || (r.left>=0 && r.right<=innerWidth && r.bottom<=innerHeight &&
                getComputedStyle(b).userSelect==='none' && b.scrollWidth<=b.clientWidth+1)
            })
        }"""),width
    page.locator('.pause').tap()
    page.locator('.start').tap()
    page.locator('[data-key=Space]').tap()
    page.wait_for_function("document.querySelector('.reload').textContent.includes('秒')")
    assert not errors,errors
    browser.close()
