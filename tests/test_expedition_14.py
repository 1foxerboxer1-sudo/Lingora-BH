from pathlib import Path
from playwright.sync_api import sync_playwright

url=(Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':393,'height':852},locale='ar-BH')
    errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.goto(url)
    page.wait_for_selector('.bottom')
    page.evaluate("state.sound=false;state.level='A1';navigate('expedition')")
    assert page.locator('#expWorld').count()==1
    assert page.locator('.exp-destination').count()==4
    assert page.locator('.exp-options button').count()==3
    assert page.evaluate("EXP_LEVELS.length===7 && Object.values(EXP_CONTENT).every(v=>v.length===4 && v.every(w=>w.length===3))")
    assert page.evaluate("expPrompt()[0]")=='Where is the ferry?'
    correct=page.evaluate("(expData().task+expData().place)%3")
    points=page.evaluate("state.xp")
    page.evaluate("(i)=>expChoose(i)",correct)
    assert page.evaluate("expData().answers[expKey(expData().task)].ok")
    assert page.evaluate("state.xp")==points+12
    page.evaluate("(i)=>expChoose(i)",correct)
    assert page.evaluate("state.xp")==points+12
    page.evaluate("expTask(1)")
    page.evaluate("expPractice()")
    assert page.evaluate("expData().mode")=='voice'
    page.evaluate("recognitionResult('It is next to the harbour.')")
    assert page.evaluate("expData().voiceFeedback")>=75
    page.evaluate("expPlace(2)")
    assert page.evaluate("expData().place")==2
    page.evaluate("expRotate(23)")
    assert page.evaluate("expData().angle")==23
    page.reload()
    page.wait_for_selector('.bottom')
    assert page.evaluate("expData().place")==2
    assert page.evaluate("expData().angle")==23
    page.evaluate("navigate('expedition')")
    assert page.locator('#expWorld').count()==1
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors,errors
    browser.close()
    print('PASS: 28 authored scene-level lessons, 3D scene, choices, voice, saved progress, mobile layout')
