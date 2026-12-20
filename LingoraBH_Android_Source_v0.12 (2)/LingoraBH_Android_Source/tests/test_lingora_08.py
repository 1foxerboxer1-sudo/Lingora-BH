from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html'
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True, executable_path=('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox'])
 context=b.new_context(viewport={'width':393,'height':851})
 page=context.new_page(); errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.evaluate("window.__store={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>window.__store[k]??null,setItem:(k,v)=>window.__store[k]=v,removeItem:k=>delete window.__store[k]}})")
 page.set_content(p.read_text())
 page.evaluate("state.sound=false;navigate('dialogue')")
 assert 'محادثات الحياة الواقعية' in page.locator('main').inner_text()
 assert page.locator('.dialogue-line').count()==1
 page.locator('.choice').nth(0).click()
 assert page.evaluate('state.dialogueStage')==1
 assert page.locator('.dialogue-line').count()==3
 page.locator('.choice').nth(0).click()
 assert page.evaluate('state.dialogueStage')==2
 assert page.evaluate('state.dialogueGood')==2
 page.evaluate("state.sound=false;navigate('dialogue')")
 assert page.evaluate('state.dialogueGood')==2
 page.evaluate("navigate('profiles')")
 page.locator('#new-profile-name').fill('متعلم ثان')
 page.get_by_role('button',name='إنشاء ملف مستقل').click()
 assert page.evaluate('profiles.length')==2
 assert page.evaluate('activeProfile')!='primary'
 assert page.evaluate('(state.dialogueGood||0)')==0
 page.evaluate('state.xp=120;save();switchProfile("primary")')
 assert page.evaluate('state.xp')!=120
 assert page.evaluate('state.dialogueGood')==2
 page.evaluate('switchProfile(profiles[1].id)')
 assert page.evaluate('state.xp')==120
 saved=page.evaluate('window.__store')
 page2=context.new_page();page2.on('pageerror',lambda e: errors.append(str(e)))
 page2.evaluate("window.__store={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>window.__store[k]??null,setItem:(k,v)=>window.__store[k]=v,removeItem:k=>delete window.__store[k]}})")
 page2.evaluate('(saved)=>Object.assign(window.__store,saved)',saved)
 page2.set_content(p.read_text())
 page=page2
 assert page.evaluate('state.xp')==120
 assert page.evaluate('profiles.length')==2
 page.evaluate("navigate('profiles')")
 assert '120 XP' in page.locator('main').inner_text()
 assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
 assert not errors, errors
 print('PASS v0.8: branching offline dialogues, progress persistence, per-user local profile isolation, family dashboard, 393px layout, no JS errors')
 b.close()
