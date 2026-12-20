from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path('/mnt/data/LingoraBH_Android_Source/app/src/main/assets/index.html')
html=p.read_text()
with sync_playwright() as w:
 b=w.chromium.launch(headless=True, executable_path=('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox'])
 c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
 page=c.new_page()
 failures=[]
 page.on('pageerror',lambda e:failures.append(str(e)))
 page.set_content(html)
 import base64
 logo = 'data:image/png;base64,' + base64.b64encode(Path('/mnt/data/LingoraBH_Android_Source/app/src/main/assets/logo.png').read_bytes()).decode()
 page.evaluate('(src)=>document.querySelector(".heroimg").src=src',logo)
 assert page.locator('.live-city').count()==1
 assert page.evaluate('dueCards().length')==0
 page.evaluate("state.sound=false;state.level='A1';start('auto');choose(2);next()")
 assert page.evaluate('state.spaced.length')==1
 assert page.evaluate('dueCards().length')==1
 assert page.evaluate('state.reviewQueue.length')==1
 page.evaluate("navigate('home')")
 assert 'المراجعة المجدولة' in page.locator('body').inner_text()
 page.evaluate('startDue()')
 assert page.evaluate('state.mode')=='review'
 assert page.evaluate('state.reviewIds.length')==1
 page.evaluate('choose(task().a);next()')
 assert page.evaluate('dueCards().length')==0
 assert page.evaluate('state.reviewQueue.length')==0
 page.evaluate("navigate('voice');update('voiceSentence',1)")
 assert 'glass of water' in page.locator('body').inner_text()
 page.evaluate("recognitionResult('I would like a glass of water')")
 assert page.evaluate('state.voiceAttempts.length')==1
 assert page.evaluate('state.voiceAttempts[0].wordAgreement')==100
 page.evaluate("recognitionResult('hello there')")
 assert page.evaluate('state.voiceAttempts[1].wordAgreement')<60
 # Microphone is not accessed without user's explicit click.
 assert page.locator('button:has-text("انطق الآن")').count()==1
 # Callback from Android isn't invoked in browser unless mocked; test native path event dispatch.
 page.evaluate("window.LingoraSpeech={listen:()=>{window.__requested=true},isAvailable:()=>false}")
 page.locator('button:has-text("انطق الآن")').click()
 assert page.evaluate('window.__requested') is True
 page.evaluate("navigate('home')")
 page.evaluate('(src)=>document.querySelector(".heroimg").src=src',logo)
 page.screenshot(path='/mnt/data/LingoraBH_v0.4_Home.png',full_page=True)
 page.evaluate("navigate('voice')")
 page.evaluate('(src)=>document.querySelector(".heroimg").src=src',logo)
 page.screenshot(path='/mnt/data/LingoraBH_v0.4_Voice.png',full_page=True)
 assert not failures,failures
 print('PASS: 2D city render')
 print('PASS: wrong answer scheduled immediately and appears in review')
 print('PASS: correct review postpones next due date and clears mistake queue')
 print('PASS: voice sentence switching, transcript score and history')
 print('PASS: Android bridge voice request from user click')
 print('PASS: no browser JavaScript exceptions')
 b.close()
