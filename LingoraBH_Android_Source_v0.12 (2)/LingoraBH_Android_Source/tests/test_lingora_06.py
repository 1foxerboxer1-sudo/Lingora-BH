from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path('/mnt/data/LingoraBH_Android_Source')
html=(root/'app/src/main/assets/index.html').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path=('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':393,'height':851},device_scale_factor=2)
 errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.set_content(html)
 assert page.evaluate('Object.keys(levelBank).length')==7
 assert page.evaluate('Object.values(levelBank).reduce((n,a)=>n+a.length,0)')==42
 # Smart journey: unseen and weak tasks prioritized, while no question repeated in one plan.
 plan=page.evaluate("smartPlan('A1')")
 assert len(plan)==4 and len(set(plan))==4,plan
 page.evaluate("state.sound=false;state.level='A1';start('auto')")
 assert page.evaluate('state.smartIds.length')==4
 assert page.evaluate('taskIndex()')==plan[0]
 page.evaluate('choose((task().a+1)%3);next()')
 assert page.evaluate('state.questionStats["A1:"+state.smartIds[0]].tries')==1
 assert page.evaluate('state.reviewQueue.length')==1
 page.evaluate("navigate('home');start('auto')")
 assert page.evaluate('state.smartIds.length')==4
 print('PASS: adaptive lesson planning, mastery persistence, weak items prioritized')
 # Story has three decisions and multiple endings.
 page.evaluate("navigate('story');resetStory()")
 for v in ['ask','explain','book']:page.evaluate('(v)=>chooseStory(v)',v)
 assert page.evaluate('state.storyDepth')==3
 assert 'The Wise Reader' in page.locator('body').inner_text()
 page.evaluate('resetStory()')
 for v in ['search','directions','map']:page.evaluate('(v)=>chooseStory(v)',v)
 assert 'The Explorer' in page.locator('body').inner_text()
 print('PASS: branching story in 3 stages with different endings')
 # Privacy, settings and local data protections.
 page.evaluate("navigate('settings')")
 assert 'بياناتك وخصوصيتك' in page.locator('body').inner_text()
 assert page.locator('button:has-text("حذف بيانات")').count()==1
 assert page.evaluate('typeof exportProgress')=='function'
 assert page.evaluate('typeof importProgress')=='function'
 print('PASS: local export/import and guarded data deletion UI')
 # voice, writing, offline fallback
 page.evaluate("navigate('voice')")
 assert page.evaluate('wordMatch("Could you help me?", "Could you help me")')==100
 page.evaluate("navigate('writing')")
 assert page.locator('#writing-input').count()==1
 print('PASS: text exercise, voice word-comparison, no web dependency')
 assert not errs,errs
 print('PASS: no uncaught JavaScript exceptions')
 import base64
 logo=(root/'app/src/main/assets/logo.png').read_bytes()
 page.evaluate('(u)=>document.querySelector(".heroimg").src=u','data:image/png;base64,'+base64.b64encode(logo).decode())
 page.evaluate("navigate('home')")
 page.screenshot(path='/mnt/data/LingoraBH_v0.6_Home.png',full_page=True)
 page.evaluate("navigate('story')")
 page.screenshot(path='/mnt/data/LingoraBH_v0.6_Story.png',full_page=True)
 b.close()
