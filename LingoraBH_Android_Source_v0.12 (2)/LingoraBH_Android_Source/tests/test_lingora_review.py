from playwright.sync_api import sync_playwright
from pathlib import Path
import json
html=(Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').read_text()
def with_store(saved=None):
    bootstrap="""<script>window.__fakeStore=__STATE__;Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem(k){return window.__fakeStore[k]||null},setItem(k,v){window.__fakeStore[k]=String(v)}}});</script>"""
    return html.replace('<script>',bootstrap.replace('__STATE__',json.dumps({'lingorabh_v1':saved} if saved else {}))+'<script>',1)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path=('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox'])
 c=b.new_context(viewport={'width':390,'height':844})
 page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(with_store())
 page.evaluate("state.sound=false;start('auto');choose(2);next()")
 assert page.evaluate('state.reviewQueue.length')==1
 assert page.evaluate('state.reviewQueue[0].tier')=='A1'
 assert page.evaluate('state.reviewQueue[0].index')==0
 page.evaluate("navigate('detective');start('review')")
 assert page.evaluate('state.mode')=='review'
 page.evaluate("choose(task().a);next()")
 assert page.evaluate('state.reviewQueue.length')==0
 assert page.evaluate('state.reviewCorrect')==1
 assert page.evaluate('state.screen')=='report'
 assert page.evaluate('state.correct')==1
 xp=page.evaluate('state.xp')
 stored=page.evaluate("window.__fakeStore['lingorabh_v1']")
 assert stored is not None
 page2=c.new_page();page2.on('pageerror',lambda e:errors.append(str(e)));page2.set_content(with_store(stored))
 assert page2.evaluate('state.xp')==xp
 assert page2.evaluate('state.reviewQueue.length')==0
 page2.evaluate("navigate('detective');start('review')")
 assert page2.evaluate('state.screen')=='detective'
 assert not errors,errors
 print('PASS mistake is stored and reviewed')
 print('PASS review success clears review queue')
 print('PASS review session completes and counts scores once')
 print('PASS serialized state restores on app relaunch')
 print('PASS empty review queue cannot start')
 b.close()
