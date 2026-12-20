from playwright.sync_api import sync_playwright
from pathlib import Path
p=Path('/mnt/data/LingoraBH_Android_Source/app/src/main/assets/index.html')
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path=('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':393,'height':851},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(p.read_text())
 assert page.evaluate('Object.keys(VOCAB_DATA).length')==7
 assert page.evaluate('Object.values(VOCAB_DATA).every(v=>v.length===12)')
 page.evaluate("state.sound=false;navigate('vocab')")
 assert page.locator('#vocab-answer').count()==1
 assert page.locator('.vocab-item').count()==12
 page.locator('#vocab-answer').fill('wrong')
 page.get_by_role('button',name='تحقق واحفظ المحاولة').click()
 assert page.evaluate("state.vocabStats['A1:0'].tries") == 1
 assert page.evaluate("state.vocabStats['A1:0'].correct") == 0
 page.locator('#vocab-answer').fill('family')
 page.get_by_role('button',name='تحقق واحفظ المحاولة').click()
 assert page.evaluate("state.vocabStats['A1:0'].correct") == 1
 page.locator('#vocab-answer').fill('family')
 page.get_by_role('button',name='تحقق واحفظ المحاولة').click()
 assert page.evaluate("state.vocabStats['A1:0'].correct") == 2
 assert '1/12' in page.locator('body').inner_text()
 assert page.evaluate("state.vocabStats['A1:0'].correct") == 2
 page.evaluate("state.level='C2';state.vocabIndex=11;navigate('vocab')")
 assert 'idiosyncratic' in page.locator('body').inner_text()
 page.get_by_role('button',name='التالي').click()
 assert page.evaluate('state.vocabIndex')==0
 page.evaluate("navigate('home')")
 assert page.get_by_role('button',name='📖 مختبر المفردات').count()==1
 assert not errors,errors
 print('PASS: 7 CEFR bands, 84 words, typed quiz, mastery, local mastery tracking, navigation, zero JS errors')
 b.close()
