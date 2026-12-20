from pathlib import Path
import re
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
html = (root / 'app/src/main/assets/index.html').read_text(encoding='utf-8')
assert 'lang="ar"' in html
assert 'dir="rtl"' in html
assert 'viewport-fit=cover' in html
assert 'function save()' in html
assert 'function render()' in html
assert 'localStorage' in html
assert 'prefers-reduced-motion' in html
manifest = ET.parse(root / 'app/src/main/AndroidManifest.xml').getroot()
android = '{http://schemas.android.com/apk/res/android}'
app = manifest.find('application')
assert app is not None
assert app.attrib[android + 'allowBackup'] == 'false'
assert app.attrib[android + 'usesCleartextTraffic'] == 'false'
gradle = (root / 'app/build.gradle').read_text(encoding='utf-8')
assert re.search(r'minSdk\s+24\b', gradle)
assert (root / '.github/workflows/android.yml').is_file()
print('PASS: HTML, offline storage, accessibility, Android manifest security defaults, build workflow')
