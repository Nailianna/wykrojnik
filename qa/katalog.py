from pathlib import Path
import os,functools,threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(R)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 pg=b.new_page(viewport={'width':1440,'height':900});pg.add_init_script('window.__wkTest=true')
 errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.goto(f'http://127.0.0.1:{srv.server_port}')
 pg.locator('#hNew').click();pg.locator('#v2d').click()
 total=0
 for tab,gal in [('gory','galGo'),('doly','galSk'),('suk','galSu'),('spodnie','galSp'),('gorsety','galCor'),('okrycia','galOk')]:
  pg.locator('[data-t="'+tab+'"]').click();count=pg.locator('#'+gal+' button').count()
  for i in range(count):
   pg.locator('#'+gal+' button').nth(i).click();pg.wait_for_timeout(40)
   assert pg.locator('#selList input').count()>0,(gal,i)
   total+=1
  pg.locator('#v3d').click();pg.wait_for_timeout(220);assert pg.locator('#gl').is_visible()
  assert pg.evaluate('!!__bl.g3?.group'),tab
  pg.locator('#v2d').click()
 if errors:raise RuntimeError(errors)
 print(total,'fasonów wybranych przez UI; podgląd WebGL w 6 grupach; brak błędów strony.',flush=True);b.close()
