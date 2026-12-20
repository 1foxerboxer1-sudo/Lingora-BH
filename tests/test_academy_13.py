from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
file_url = (root / "app/src/main/assets/index.html").as_uri()

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, args=["--no-sandbox"])
    page = browser.new_page(viewport={"width":393,"height":851}, locale="ar-BH")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(file_url)
    page.wait_for_selector(".bottom")
    page.evaluate("state.sound=false;state.level='A1';navigate('academy')")
    assert page.locator(".academy-horizon").count() == 1
    assert page.get_by_text("المهمة 1 / 4").count() == 1
    assert page.evaluate("academyTasks().length") == 4
    first = page.evaluate("academyTasks()[0].source.a")
    xp = page.evaluate("state.xp")
    page.evaluate("(i)=>academySelect(i)", first)
    assert page.evaluate("academyStore().feedback.ok")
    assert page.evaluate("state.xp") == xp+15
    page.evaluate("(i)=>academySelect(i)", first)
    assert page.evaluate("state.xp") == xp+15, "repeat answer must not reaward XP"
    page.get_by_role("button", name="التالي").click()
    assert page.get_by_text("المهمة 2 / 4").count() == 1
    page.evaluate("academyChooseScene('market')")
    assert page.get_by_text("المهمة 1 / 4").count() == 1
    assert page.evaluate("academyProgress().done") == 1
    saved = page.evaluate("JSON.stringify(academyStore().done)")
    page.reload()
    page.wait_for_selector(".bottom")
    assert page.evaluate("JSON.stringify(academyStore().done)") == saved
    page.evaluate("navigate('academy')")
    page.evaluate("homeworkTextRecognized('The library opens at nine every day.')")
    assert page.evaluate("state.screen") == "homework"
    assert page.locator("#hwtext").input_value() == "The library opens at nine every day."
    page.get_by_role("button", name="اصنع تمرينًا من الجملة").click()
    assert page.evaluate("state.homeworkDraft") is not None
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert not errors, errors
    browser.close()
    print("PASS: offline academy, scoring once, scenes, per-profile saved progress, mobile layout")
