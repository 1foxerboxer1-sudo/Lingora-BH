from pathlib import Path
from playwright.sync_api import sync_playwright
from collections import Counter
root=Path('/mnt/data/LingoraBH_Android_Source')
html=(root/'app/src/main/assets/index.html').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path=('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox'])
 ctx=b.new_context(viewport={'width':393,'height':851},device_scale_factor=2)
 page=ctx.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(html)
 # exactly 6 authored and 4 multiple-choice options? 3 per item, 7 bands.
 levels=['Pre-A1','A1','A2','B1','B2','C1','C2']
 for level in levels:
  page.evaluate('(v)=>{state.level=v;state.sound=false;state.session=0;start("auto")}',level)
  assert page.evaluate('bankTier()')==level
  assert page.evaluate('levelBank[bankTier()].length')==6
  assert page.locator('.choice').count()==3
  assert page.evaluate('task().q') in page.evaluate('levelBank[bankTier()].map(x=>x.q)') # adaptive planner picks an eligible question
  page.evaluate('navigate("home")')
 print('PASS: 7 distinct CEFR bands, 42 individually defined learning questions')
 page.evaluate("state.level='A2';state.session=0;start('auto');state.smartIds=[4,0,1,2];state.step=0;render()")
 assert page.evaluate('task().skill')=='listening' # A2 question index 4, listening
 assert 'استمع أولًا' in page.locator('body').inner_text()
 assert 'The shop closes' not in page.locator('body').inner_text()
 page.locator('button:has-text("إظهار النص")').click()
 assert 'The shop closes' in page.locator('body').inner_text()
 print('PASS: listen-first lesson with accessible reveal transcript')
 # completion and due review from another level (cross-level records)
 page.evaluate('choose(1);next()') # force A2 listening review
 assert page.evaluate('state.reviewQueue.length')>=1
 page.evaluate("state.level='B2';navigate('home');startDue()")
 assert page.evaluate('state.mode')=='review'
 assert page.evaluate('task().en')=='The shop closes at half past six.'
 page.evaluate('choose(task().a);next()')
 print('PASS: cross-level spaced review uses saved source-level question')
 page.evaluate("state.level='C1';navigate('writing')")
 assert 'ورشة الكتابة' in page.locator('body').inner_text()
 page.locator('#writing-input').fill('The findings should be examined carefully.')
 page.locator('button:has-text("تحقق من الإجابة")').click()
 assert page.evaluate('state.writingAttempts.slice(-1)[0].ok') is True
 assert page.evaluate('state.writingAttempts.slice(-1)[0].level')=='C1'
 print('PASS: 7-band guided writing: normalized exact-match answer, locally saved')
 page.evaluate("navigate('home')")
 import base64
 logo=(root/'app/src/main/assets/logo.png').read_bytes()
 page.evaluate('(u)=>document.querySelector(".heroimg").src=u','data:image/png;base64,'+base64.b64encode(logo).decode())
 page.screenshot(path='/mnt/data/LingoraBH_v0.5_Home.png',full_page=True)
 page.evaluate("navigate('writing')")
 page.screenshot(path='/mnt/data/LingoraBH_v0.5_Writing.png',full_page=True)
 assert not errors,errors
 print('PASS: JavaScript runtime without exceptions, Android-size visual snapshots')
 b.close()
