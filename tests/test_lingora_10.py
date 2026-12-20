from pathlib import Path
from playwright.sync_api import sync_playwright
src=Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html'
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True, executable_path=('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None), args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':393,'height':851}, locale='ar-BH')
    errors=[]
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.evaluate("window.__store={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>window.__store[k]??null,setItem:(k,v)=>window.__store[k]=v,removeItem:k=>delete window.__store[k]}})")
    page.set_content(src.read_text())
    page.evaluate('state.sound=false; navigate("weeklyPlan")')
    assert 'سبعة أيام' in page.locator('main').inner_text()
    assert page.evaluate('weekProgress().length') == 0
    page.evaluate('toggleWeekDay(0)')
    assert page.evaluate('weekProgress()') == [0]
    page.evaluate('toggleWeekDay(0)')
    assert page.evaluate('weekProgress()') == []
    page.evaluate('toggleWeekDay(2)')
    saved=page.evaluate('window.__store')
    page.close()
    page=browser.new_page(viewport={'width':393,'height':851},locale='ar-BH')
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.evaluate("window.__store={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>window.__store[k]??null,setItem:(k,v)=>window.__store[k]=v,removeItem:k=>delete window.__store[k]}})")
    page.evaluate('(x)=>Object.assign(window.__store,x)',saved)
    page.set_content(src.read_text())
    assert page.evaluate('weekProgress()') == [2]
    page.evaluate('update("level","B2"); navigate("weeklyPlan")')
    assert page.evaluate('weekProgress()') == []
    page.evaluate('toggleWeekDay(4)')
    page.evaluate('update("level","A1"); navigate("weeklyPlan")')
    assert page.evaluate('weekProgress()') == [2]
    page.evaluate('window.confirm=()=>true; resetWeeklyPlan()')
    assert page.evaluate('weekProgress()') == []
    assert page.evaluate('state.weeklyPlanCycle') == 1
    page.evaluate('openWeekActivity(1)')
    assert page.evaluate('state.screen') == 'play'
    page.evaluate('navigate("weeklyPlan")')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors, errors
    print('PASS v0.10 seven-day plan, completion, level separation, persistence, activity launch, cycle reset, mobile fit')
    browser.close()
