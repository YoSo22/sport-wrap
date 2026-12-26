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
 for style,index in [('solid',1),('track',3),('aurora',2),('print',0),('tide',4)]:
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
   for i in range(len(data["cards"])):
    page.select_option('select',index=i)
    page.evaluate('f=>{draw(f)}',i*52+4)
   page.fill('#left','Новый заголовок')
   with page.expect_download() as dl:page.click('#save')
   assert json.loads(dl.value.path().read_bytes())['cards'][-1]['left']=='Новый заголовок'
   assert page.evaluate('active.size')==len(data['days'])
  assert not errors,errors
  if style=='tide':
   for i in range(len(data['cards'])):
    page.select_option('select',index=i)
    page.locator('canvas').screenshot(path=str(shots/f'scene-{i}.png'))
  page.close()
 b.close()
from PIL import Image
grid=Image.new('RGB',(1314,1158),'#181725')
for i in range(8):
 with Image.open(shots/f'scene-{i}.png') as im:
  grid.paste(im.resize((324,576),Image.Resampling.LANCZOS),(330*(i%4),582*(i//4)))
grid.save(shots/'series.jpg',quality=94)
