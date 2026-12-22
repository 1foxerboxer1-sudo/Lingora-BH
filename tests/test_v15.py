from pathlib import Path
from playwright.sync_api import sync_playwright

url=(Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':393,'height':852},locale='ar-BH')
    errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.goto(url)
    page.wait_for_selector('.bottom')
    page.evaluate("state.sound=false;state.level='A1';navigate('walk3d')")
    page.wait_for_selector('#w15Canvas')
    assert page.locator('#w15Canvas').count()==1
    assert page.locator('.w15-button').count()==6
    assert page.evaluate('typeof w15Near==="function"')
    page.evaluate("state.walk3d={x:-4,z:8,yaw:0,visits:{}};w15Enter()")
    assert page.evaluate("state.screen")=='expedition'
    assert page.evaluate("expData().place")==0
    page.evaluate("navigate('studio15')")
    assert page.locator('.st15-tab').count()==4
    assert page.evaluate("Object.keys(SK15_UNITS).length===7&&Object.values(SK15_UNITS).every(v=>v.length===4&&v.every(a=>a.length===2))")
    page.evaluate("sk15Pick(3)")
    expected=page.evaluate("sk15Item()[0]")
    page.evaluate("(text)=>recognitionResult(text)",expected)
    assert page.evaluate("sk15Data().feedback.score")==100
    xp=page.evaluate("state.xp")
    page.evaluate("(text)=>recognitionResult(text)",expected)
    assert page.evaluate("state.xp")==xp
    page.evaluate("sk15Pick(2)")
    page.evaluate("sk15Answer('I study English every day.','writing')")
    assert page.evaluate("sk15Data().records[sk15Id()].attempts")>=1
    page.evaluate("talk15Start(1)")
    assert page.evaluate("state.screen")=='talk15'
    assert page.locator('#talk15-input').count()==1
    page.evaluate("recognitionResult('How much does this cost?')")
    assert page.evaluate("talk15State().last.intent")==0
    assert page.evaluate("talk15State().history.length")==1
    page.reload()
    page.wait_for_selector('.bottom')
    assert page.evaluate("talk15State().history.length")==1
    page.evaluate("navigate('walk3d')")
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert not errors,errors
    browser.close()
    print('PASS: walkable city, building lesson routes, four skills, speech word feedback, contextual NPC and persistence')
