from playwright.sync_api import sync_playwright
from pathlib import Path
p=Path('/mnt/data/LingoraBH_Android_Source/app/src/main/assets')
html=(p/'index.html').read_text()
checks=[]
with sync_playwright() as w:
 browser=w.chromium.launch(headless=True,executable_path=('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 # Set content for quick UI checks (file:/// blocked in sandbox Chromium).
 page.set_content(html)
 def check(name,fn):
  try: fn();checks.append((name,'PASS'))
  except Exception as e:checks.append((name,'FAIL '+str(e)[:150]))
 check('home loads',lambda: page.locator('button').count()>5 or (_ for _ in ()).throw(AssertionError('missing buttons')))
 def settings():
  page.evaluate("navigate('settings')")
  page.evaluate("update('soundStyle','wood');update('voiceAge','child');update('voiceGender','male');update('level','B2');update('performance','low')")
  assert page.evaluate('state.voiceGender')=='male'
  assert page.evaluate('state.level')=='B2'
  assert page.locator('select').count()>=5
 check('settings including voice selector',settings)
 def journey():
  page.evaluate("state.sound=false;start('auto')")
  for i in range(4):
   page.evaluate('choose(task().a)')
   page.evaluate('next()')
  assert page.evaluate('state.screen')=='report'
  assert page.evaluate('state.correct')==4
  assert page.evaluate('state.xp')==200
  assert page.evaluate('state.history.length')==4
 check('four adaptive-mode demo lessons',journey)
 def city():
  page.evaluate("navigate('city');unlockCity()")
  assert page.evaluate('state.city')==2
  assert page.evaluate('state.xp')==100
 check('city unlock costs XP',city)
 def story():
  page.evaluate("navigate('story');resetStory();chooseStory('ask')")
  assert page.evaluate('state.storyDepth')==1
  assert page.evaluate('state.storyPath[0]')=='ask'
 check('branching story',story)
 def analyzer():
  page.evaluate("navigate('skills')")
  assert 'CEFR' in page.locator('#app').inner_text()
  page.evaluate("navigate('detective')")
  page.evaluate("navigate('memory')")
  assert 'ذاكرة المواقف' in page.locator('#app').inner_text()
 check('skill detective and situational memory',analyzer)
 def homework():
  page.evaluate("navigate('homework')")
  page.locator('#hwtext').fill('She goes to school every day.')
  page.evaluate('createHomework()')
  assert 'She ____ to school every day' in page.locator('#hwresult').inner_text()
  assert 'goes' in page.locator('#hwresult').inner_html()
 check('homework cloze generator',homework)
 def nativeback():
  page.evaluate("navigate('voice')")
  assert page.evaluate('androidBack()') is True
  assert page.evaluate('state.screen')=='home'
  assert page.evaluate('androidBack()') is False
 check('Android back navigation',nativeback)
 def contrast():
  # Brand background #173B77 and white text must exceed 4.5:1
  def luminance(color):
   rgb=[int(color[i:i+2],16)/255 for i in (1,3,5)]
   linear=[c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in rgb]
   return sum(x*y for x,y in zip(linear,(.2126,.7152,.0722)))
  c=(1.05)/(luminance('#173B77')+.05)
  assert c>4.5, c
 check('brand text contrast WCAG AA',contrast)
 # mock logo source for screenshot in about:blank content: inline data URI
 import base64
 src='data:image/png;base64,'+base64.b64encode((p/'logo.png').read_bytes()).decode()
 page.evaluate('(src)=>document.querySelector(".heroimg").src=src',src)
 page.screenshot(path=str(Path(__file__).resolve().parents[1]/'LingoraBH_Screenshot.png'),full_page=True)
 assert not errors,errors
 check('no JS runtime errors',lambda: None if not errors else (_ for _ in ()).throw(AssertionError(str(errors))))
 browser.close()
for name,r in checks:print(r,name)
failed=[x for x in checks if x[1]!='PASS']
if failed:raise SystemExit('failed: '+str(failed))
