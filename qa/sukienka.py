import os, sys, json, tempfile, functools, threading
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import fitz
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(tempfile.mkdtemp(prefix='wykrojnik-qa-'))
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 pg=b.new_page(viewport={'width':1440,'height':960},accept_downloads=True)
 pg.add_init_script('window.__wkTest=true;')
 errors=[];pg.on('pageerror',lambda x:(errors.append(str(x)),print('ERROR',x,flush=True)))
 pg.goto('http://127.0.0.1:'+str(srv.server_port));pg.locator('#hNew').click();pg.locator('#v2d').click()
 pg.locator('[data-t="suk"]').click();pg.locator('#galSu button').filter(has_text='Odcinana').click()
 for k,v in [('upper','straps'),('lower','kolo2'),('pocket','boczna')]:pg.select_option('#studio-'+k,v)
 pg.locator('[data-panel="modelka"]').click()
 for k,v in [('wzrost','154'),('wb','15')]:
  pg.locator('#m_'+k).fill(v);pg.locator('#m_'+k).press('Tab')
 pg.locator('[data-panel="tkanina"]').click()
 pg.locator('details').filter(has=pg.locator('#sampleFile')).locator('summary').click()
 doc=fitz.open();doc.new_page();page=doc.new_page();page.draw_rect(page.rect,color=(.52,.12,.24),fill=(.52,.12,.24))
 ref=OUT/'test-reference.pdf';doc.save(ref);doc.close()
 pg.locator('#sampleFile').set_input_files(ref);pg.wait_for_selector('#sampleSwatches button')
 pg.locator('#samplePage').fill('2');pg.locator('#samplePage').press('Tab')
 pg.wait_for_function("document.querySelector('#sampleSwatches button')?.title?.startsWith('#8')")
 pg.locator('#sampleSwatches button').first.click()
 col=pg.locator('#colA').input_value();assert col!='#d9447d',col
 pg.locator('#ownSkirtLook').check();pg.locator('#skirtTint').fill('#355f65');pg.locator('#skirtFabric').select_option('satyna')
 pg.wait_for_timeout(650);pg.screenshot(path=str(OUT/'studio-3d.png'))
 pg.locator('[data-panel="druk"]').click();pg.locator('#cutMap summary').click();pg.locator('#cutDrawing svg').first.wait_for(state='attached')
 pg.locator('[data-panel="wydruk"]').click()
 with pg.expect_download(timeout=60000) as download:pg.locator('#pdf').click()
 out=OUT/'test-studio-A4.pdf';download.value.save_as(out)
 doc=fitz.open(out);assert len(doc)>1 and abs(min(doc[1].rect.width,doc[1].rect.height)-595.3)<1
 alltext=' '.join(p.get_text() for p in doc).lower();assert 'kieszeni' in alltext and 'rami' in alltext
 print('PDF',len(doc),'A4; próbka',col,'; zapis',pg.evaluate('__bl.state.proj'),flush=True)
 doc.close();pid=pg.evaluate('__bl.state.proj')
 pg.reload();pg.wait_for_function("!!window.__bl?.state?.p?.studio")
 assert pg.evaluate('__bl.state.proj')==pid and pg.evaluate('__bl.state.p.studio.lower')=='kolo2'
 assert pg.evaluate('__bl.state.color')==col
 pg.locator('#navHome').evaluate('e=>e.click()')
 assert pg.locator('#hDone .hgo').count()==1
 with pg.expect_download() as copy:pg.locator('#hDone').get_by_role('button',name='Pobierz ostatni PDF').click()
 prior=OUT/'archiwum.pdf';copy.value.save_as(prior);assert out.read_bytes()==prior.read_bytes()
 print('Plik z ostatnich projektów jest identyczny bajt po bajcie.',flush=True)
 pg.locator('#hInsp').click();assert pg.locator('#inGo').is_visible()
 assert not errors,errors
 b.close();print('UI OK',flush=True)
