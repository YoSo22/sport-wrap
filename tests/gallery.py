"""Exercise all visual styles with fictional data and capture documentation."""
from pathlib import Path
import tempfile,sys,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'skills/sport-wrap/scripts'))
from build import build,prepare
shots=root/'docs/images'
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
 b=pw.chromium.launch()
 for style,index in [('solid',1),('track',2),('aurora',0),('print',3)]:
  data=json.loads((root/'examples/demo.json').read_text(encoding='utf8'))
  data['style']=style
  html=build(prepare(data),Path(tmp))
  page=b.new_page(viewport={'width':1100,'height':920})
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.goto(html.as_uri())
  page.evaluate('ready')
  page.select_option('select',index=index)
  page.locator('canvas').screenshot(path=str(shots/(style+'.png')))
  print(style,flush=True)
  if style=='aurora':
   page.screenshot(path=str(shots/'editor.png'))
   for i in range(9):
    page.select_option('select',index=i)
    page.evaluate('f=>{draw(f)}',i*52+4)
   page.fill('#left','Новый заголовок')
   with page.expect_download() as dl:page.click('#save')
   assert json.loads(dl.value.path().read_bytes())['cards'][-1]['left']=='Новый заголовок'
   assert page.evaluate('active.size')==18
  assert not errors,errors
  page.close()
 b.close()
