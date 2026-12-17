"""Exercise the static launcher with extra games confined to this browser."""
import os
from playwright.sync_api import sync_playwright

url=os.environ.get('GAME_URL','http://127.0.0.1:8769/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel=os.getenv('BROWSER_CHANNEL','chrome'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
    page.goto(url)
    page.wait_for_selector('.hub-entry-main')
    assert not page.locator('canvas').count()
    assert not page.evaluate("performance.getEntriesByType('resource').some(r=>/\\.(glb|mp3)$|three.*js$/.test(r.name))")
    page.evaluate("""async()=>{
      const {modules}=await import('./shell/registry.js')
      for(const m of modules){
        const entry=await m.load()
        const path=(m.kind==='game'?'games/':'')+m.id+'/index.js'
        if(typeof entry.mount!=='function'||entry!==await import('./'+path))throw Error(m.id)
      }
    }""")
    page.click('.hub-entry-main')
    page.wait_for_selector('canvas[data-hall=ready][data-gate=ready]',timeout=90000)
    page.click('.home')
    page.wait_for_selector('.hub-entry-main')
    assert not page.locator('canvas').count()

    def add_games(route):
        response=route.fetch()
        route.fulfill(response=response,body=response.text()+"""
for(let i=1;i<=20;i++){
 modules.push({kind:'game',id:'demo-'+i,title:'测试 '+i,tags:['测试'],
  route:'#/games/demo-'+i,image:modules.find(m=>m.kind==='game').image,
  load:async()=>({mount({container,route,navigate}){
   const button=document.createElement('button')
   button.textContent=route.name
   button.onclick=()=>navigate('#/')
   container.append(button)
   return {unmount(){button.remove()}}
  }})
 })
}
""")
    page.route('**/shell/registry.js',add_games)
    for w,h in [(1440,900),(390,844),(700,360),(320,568)]:
        page.set_viewport_size({'width':w,'height':h})
        page.goto(url)
        page.wait_for_selector('.browse')
        assert not page.locator('canvas').count()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.click('[aria-label="上一款"]')
        assert '测试 20' in page.inner_text('.shelf [aria-live]')
        page.click('[aria-label="下一款"]')
        page.click('.browse')
        page.keyboard.press('Escape')
        page.click('.browse')
        page.click('dialog [data-route="#/games/demo-19"]')
        page.get_by_text('demo-19',exact=True).click()
        page.wait_for_selector('.hub-entry-main')
    assert not errors,errors
    browser.close()
