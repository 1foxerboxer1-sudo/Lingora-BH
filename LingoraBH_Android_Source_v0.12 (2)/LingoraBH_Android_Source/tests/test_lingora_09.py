from pathlib import Path
from playwright.sync_api import sync_playwright
src=Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html'
with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True, executable_path=('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox'])
  context=browser.new_context(viewport={'width':393,'height':851}, locale='ar-BH')
  page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.evaluate("window.__store={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>window.__store[k]??null,setItem:(k,v)=>window.__store[k]=v,removeItem:k=>delete window.__store[k]}})")
  page.set_content(src.read_text());page.evaluate('state.sound=false;save()')
  page.evaluate("state.history=[{level:'A1',skill:'listening',ok:false},{level:'A1',skill:'listening',ok:false},{level:'A1',skill:'reading',ok:true},{level:'B1',skill:'listening',ok:true}];save();navigate('coach')")
  plan=page.evaluate('coachPlan()')
  assert plan['target']=='listening',plan
  assert page.get_by_text('فهم المسموع',exact=False).count()>0
  assert page.evaluate("coachStats('A1').find(x=>x.skill==='listening').rate") ==0
  assert page.evaluate("coachStats('A1').find(x=>x.skill==='reading').rate") ==100
  page.get_by_role('button',name='🧭 تشخيص أولي من أربعة أسئلة').click()
  assert page.evaluate('state.screen')=='diagnostic'
  assert page.evaluate('state.diagnostic.ids.length')==4
  for i in range(4):
    target=page.evaluate('diagnosticTask().a')
    page.evaluate('(i)=>diagnosticAnswer(i)',target if i%2==0 else (target+1)%3)
  assert page.evaluate('state.diagnostic.done')
  assert len(page.evaluate('state.diagnosticHistory'))==1
  assert len(page.evaluate('state.diagnostic.answers'))==4
  assert sum(x['ok'] for x in page.evaluate('state.diagnostic.answers'))==2
  old=page.evaluate('window.__store')
  page2=context.new_page();page2.on('pageerror',lambda e:errors.append(str(e)))
  page2.evaluate("window.__store={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>window.__store[k]??null,setItem:(k,v)=>window.__store[k]=v,removeItem:k=>delete window.__store[k]}})")
  page2.evaluate('(saved)=>Object.assign(window.__store,saved)',old)
  page2.set_content(src.read_text());page=page2
  assert page.evaluate('state.diagnosticHistory.length')==1
  page.evaluate("navigate('coach')")
  assert 'تشخيصات سابقة في المستوى: 1' in page.locator('main').inner_text()
  page.evaluate("navigate('profiles')")
  page.locator('#new-profile-name').fill('اختبار مستقل')
  page.get_by_role('button',name='إنشاء ملف مستقل').click()
  assert page.evaluate('(state.diagnosticHistory||[]).length')==0
  assert page.evaluate('coachStats().every(x=>x.rate===null)')
  assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
  assert not errors,errors
  print('PASS v0.9: per-level evidence based coach, 4-item diagnostic, persistence, isolation across profiles, 393px mobile, no JS exceptions')
  browser.close()
