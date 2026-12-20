from pathlib import Path
from playwright.sync_api import sync_playwright
src=Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html'
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,executable_path=('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':393,'height':851},locale='ar-BH')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.evaluate("window.__store={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>window.__store[k]??null,setItem:(k,v)=>window.__store[k]=v,removeItem:k=>delete window.__store[k]}})")
    page.set_content(src.read_text())
    page.evaluate("state.sound=false; navigate('homework')")
    page.locator('#hwtext').fill('She goes to school every day.')
    page.get_by_role('button',name='اصنع تمرينًا من الجملة').click()
    answer=page.evaluate('state.homeworkDraft.answer')
    assert page.evaluate('state.homeworkDraft.prompt').count('____')==1
    xp=page.evaluate('state.xp')
    page.locator('#hwanswer').fill(answer)
    page.get_by_role('button',name='تحقق من إجابتي').click()
    assert page.evaluate('state.homeworkAttempts.length')==1
    assert page.evaluate('state.xp')==xp+10
    page.evaluate('checkHomework()')
    assert page.evaluate('state.homeworkAttempts.length')==1
    saved=page.evaluate("window.__store")
    page.close()
    page=browser.new_page(viewport={'width':393,'height':851},locale='ar-BH')
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.evaluate("window.__store={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>window.__store[k]??null,setItem:(k,v)=>window.__store[k]=v,removeItem:k=>delete window.__store[k]}})")
    page.evaluate("(x)=>Object.assign(window.__store,x)",saved)
    page.set_content(src.read_text())
    assert page.evaluate('state.homeworkAttempts.length')==1
    assert page.evaluate('state.homeworkDraft.feedback.ok')
    page.evaluate("navigate('homework')")
    page.locator('#hwtext').fill('We visited the museum last week.')
    page.get_by_role('button',name='اصنع تمرينًا من الجملة').click()
    page.locator('#hwanswer').fill('not-the-answer')
    page.get_by_role('button',name='تحقق من إجابتي').click()
    assert page.evaluate('state.homeworkAttempts.length')==2
    assert page.evaluate('state.homeworkDraft.feedback.ok')==False
    assert page.evaluate('state.xp')==xp+10
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert errors==[],errors
    print('PASS v0.11 homework: create, check, score once, wrong answer, local persistence, mobile fit')
    browser.close()
