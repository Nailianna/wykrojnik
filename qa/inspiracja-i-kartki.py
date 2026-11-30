from pathlib import Path
import tempfile,json,os,threading,functools,subprocess,sys,socket,time
from urllib.request import urlopen
from playwright.sync_api import sync_playwright
import fitz
q=Path(tempfile.mkdtemp(prefix='wykrojnik-kartki-'));root=Path(__file__).resolve().parents[1]
sock=socket.socket();sock.bind(('127.0.0.1',0));port=sock.getsockname()[1];sock.close();url=f'http://127.0.0.1:{port}'
proc=subprocess.Popen([sys.executable,str(root/'start.py')],env=dict(os.environ,WK_PORT=str(port),WK_NO_RENDER='1',WK_NO_BROWSER='1'),stdout=subprocess.DEVNULL)
try:
 for i in range(50):
  try:
   if urlopen(url,timeout=.7).status==200:break
  except OSError:time.sleep(.15)
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
  pg=b.new_page(viewport={'width':1450,'height':950});pg.add_init_script('window.__wkTest=true');errors=[]
  pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.goto(url);pg.locator('#hInsp').click()
  response={'opis':'Koszula próbna','propozycje':[{'fason':'to_shirt','parametry':{},'tkanina':'satyna','kolor':'#863d57','dopasowanie':85,'roznice':['Tył wymaga sprawdzenia']}],'braki':[]}
  def api(route):
   out={'data':[{'id':'test-sonnet'}]} if route.request.method=='GET' else {'content':[{'type':'text','text':json.dumps(response)}]}
   route.fulfill(status=200,json=out)
  pg.route('**/api/claude',api)
  pg.locator('#inImg').set_input_files(root/'przyklad/Sukienka-na-ramiaczkach-3D.png')
  pg.locator('#inGo').click();pg.locator('#anKeyIn').fill('sk-ant-test-local-only-00000000000000');pg.locator('#anKeyGo').click()
  pg.locator('#inGo').click();pg.locator('#inRes button').first.click();assert pg.evaluate('__bl.state.style')=='to_shirt'
  pg.locator('#navHome').click();pg.locator('#hPdf').click()
  d=fitz.open()
  for i in range(2):
   p=d.new_page(width=595.2756,height=841.8898);cm=72/2.54
   pts=([(20,6),(6,6),(6,24),(20,24)] if i==0 else [(1,24),(12,24),(12,6),(1,6)])
   p.draw_polyline([(x*cm,y*cm) for x,y in pts],color=(0,0,0),width=.55)
  src=q/'test-tiles.pdf';d.save(src);d.close()
  pg.locator('#anFiles').set_input_files(src)
  pg.wait_for_function("document.querySelectorAll('.anDoc').length===1")
  pg.locator('.anDoc select').select_option('arkusz')
  pg.locator('details').filter(has=pg.locator('#tileRead')).locator('summary').click()
  pg.locator('#tileRead').click();pg.wait_for_selector('#tileUse');pg.locator('#tileUse').click()
  pg.wait_for_function("document.querySelector('#tileInfo').textContent.includes('gotowy do importu')")
  pg.locator('#anRaw').click();pg.wait_for_function("__bl.state.style==='import'");pieces=pg.evaluate("__bl.state.imp.pieces.map(p=>[p.w,p.h])")
  assert any(abs(w-25)<.12 and abs(h-18)<.12 for w,h in pieces),pieces
  pg.locator('#gradeBox summary').click();pg.select_option('#gradeMode','custom');pg.locator('#gradeBase').fill('60');pg.select_option('#gradeMeasure','ot');pg.locator('#gradeAdd').click()
  assert pg.evaluate("!!__bl.state.p.seamEdits.single.grade.rules.length")
  print('Start lokalny, inspiracja z kontrolowaną odpowiedzią, składanie dwóch A4 (25 × 18 cm) i reguła dopasowania OK.',flush=True)
  pg.locator('#navHome').click();pg.locator('#hPdf').click()
  src=q/'dwa-rozmiary.pdf';multi=fitz.open();page=multi.new_page(width=842,height=1191)
  page.draw_rect(fitz.Rect(40,40,350,600),width=1,color=(1,0,0))
  page.draw_rect(fitz.Rect(40,40,420,700),width=2,color=(0,0,1));multi.save(src);multi.close()
  pg.locator('#anFiles').set_input_files(src);pg.wait_for_selector('.anDoc select');pg.locator('.anDoc select').select_option('arkusz')
  pg.locator('#anRaw').click();pg.wait_for_function("__bl.state.imp?.name?.includes('rozmiary')")
  pg.locator('#strokeBox summary').click();pg.wait_for_function("document.querySelectorAll('#strokeRows input').length===2")
  lines=pg.locator('#strokeRows input');lines.nth(0).fill('S');lines.nth(1).fill('M');pg.locator('#strokeSave').click()
  pg.locator('#impSize').select_option('M');assert pg.evaluate("__bl.state.imp.size==='M' && __bl.state.imp.pieces.length===1")
  print('Dwa rozmiary wektorowe bez warstw rozdzielono i sprawdzono przez UI.',flush=True)
  assert not errors,errors;b.close()
finally:
 proc.terminate();proc.wait(timeout=8)
