"""Test du parcours « Avant de partir » sur un écran de téléphone (Playwright + petit serveur local avec lecture par morceaux).
Utilisation : python3 tests/test_parcours.py   (ajouter nosw pour tester sans le mode hors ligne)
Captures dans /tmp/test_*.png."""
import threading, functools, http.server, socketserver, time
from playwright.sync_api import sync_playwright

from pathlib import Path
ROOT = str(Path(__file__).resolve().parents[1])
OUT = '/tmp/test_'
PORT = 8791

import os, re as _re
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def send_head(self):
        rng = self.headers.get('Range')
        path = self.translate_path(self.path)
        if not rng or not os.path.isfile(path):
            return super().send_head()
        m = _re.match(r'bytes=(\d*)-(\d*)', rng)
        size = os.path.getsize(path)
        start = int(m.group(1)) if m.group(1) else 0
        end = int(m.group(2)) if m.group(2) else size - 1
        end = min(end, size - 1)
        f = open(path, 'rb'); f.seek(start)
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.send_header('Content-Length', str(end - start + 1))
        self.send_header('Accept-Ranges', 'bytes')
        self.end_headers()
        self._remaining = end - start + 1
        return f
    def copyfile(self, source, outputfile):
        rem = getattr(self, '_remaining', None)
        if rem is None:
            return super().copyfile(source, outputfile)
        while rem > 0:
            chunk = source.read(min(65536, rem))
            if not chunk: break
            outputfile.write(chunk); rem -= len(chunk)
        self._remaining = None

Handler = functools.partial(Quiet, directory=ROOT)
socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.ThreadingTCPServer(('127.0.0.1', PORT), Handler)
th = threading.Thread(target=httpd.serve_forever, daemon=True)
th.start()
BASE = f'http://localhost:{PORT}/index.html'

def label(pg):
    return pg.inner_text('.cv-n') + ' | ' + pg.inner_text('.cv-k')

try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        import sys
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, service_workers=('block' if 'nosw' in sys.argv else 'allow'))
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(BASE + '#livreur')
        pg.evaluate("localStorage.setItem('premier-shift-v1', JSON.stringify({name:'Test',skip:true,mode:'formation',postes:['livreur']}))")
        pg.reload(); pg.wait_for_timeout(800)
        pg.goto(BASE + '#livreur-m1'); pg.wait_for_timeout(500)
        print('1', label(pg)); pg.screenshot(path=OUT + '1_intro.png')
        pg.click('[data-act="card-next"]'); pg.wait_for_timeout(400)
        print('2', label(pg)); pg.screenshot(path=OUT + '2_video.png')
        pg.click('.cv-vid'); pg.wait_for_timeout(1500)
        print('   story:', pg.inner_text('.story-s'), '| bars', pg.eval_on_selector_all('.story-bars span', 'e=>e.length'))
        print('   dbg before:', pg.evaluate("(() => { const v = document.querySelector('.story video'); return v ? {d:v.duration, t:v.currentTime, rs:v.readyState, p:v.paused, e:v.error && v.error.code, src:v.currentSrc} : null })()"))
        pg.evaluate("(() => { const v = document.querySelector('.story video'); v.currentTime = Math.max(0, v.duration - 0.3); })()")
        pg.wait_for_timeout(6000)
        print('   dbg after:', pg.evaluate("(() => { const v = document.querySelector('.story video'); return v ? {d:v.duration, t:v.currentTime, rs:v.readyState, p:v.paused, ended:v.ended} : 'no video' })()"), '| story hidden', pg.eval_on_selector('#story', 'e=>e.hidden'))
        print('3 after video ->', label(pg)); pg.screenshot(path=OUT + '3_retenir.png')
        # clip on point 4 (17.2 -> 19.9)
        pg.click('.pts2 li:nth-child(4) .pt-btn'); pg.wait_for_timeout(1200)
        t = pg.evaluate("(() => { const v = document.querySelector('.story video'); return v ? v.currentTime : -1; })()")
        print('   clip story:', pg.inner_text('.story-s'), '| t =', round(t, 2), '| hidden', pg.eval_on_selector('#story', 'e=>e.hidden'))
        pg.wait_for_timeout(3500)
        print('   clip closed:', pg.eval_on_selector('#story', 'e=>e.hidden'), '| card', label(pg))
        # go forward to part 3 retenir
        for _ in range(4):
            pg.click('[data-act="card-next"]'); pg.wait_for_timeout(250)
        print('4', label(pg)); pg.screenshot(path=OUT + '4_retenir3.png', full_page=True)
        pg.click('[data-act="card-next"]'); pg.wait_for_timeout(250)
        print('5', label(pg))
        pg.click('[data-act="card-next"]'); pg.wait_for_timeout(250)
        print('6', label(pg))
        # mark module seen to unlock questions if locked
        pg.evaluate("(() => { const s = JSON.parse(localStorage.getItem('premier-shift-v1')); s.seen = s.seen || {}; s.seen['livreur.0'] = true; localStorage.setItem('premier-shift-v1', JSON.stringify(s)); })()")
        pg.goto(BASE + '#livreur-m1-q'); pg.reload(); pg.wait_for_timeout(600)
        print('6b', label(pg))
        oks = ["Lis la synthèse et touches « Terminer »", "Appelles le client : Bancontact ou cash ?", "À part : sac bandoulière ou sur le sac"]
        for ok in oks:
            pg.click(f'.opt:has-text("{ok.split(" ")[0]}")') if False else None
            btns = pg.query_selector_all('.opt')
            for bt in btns:
                if bt.inner_text().strip() == ok:
                    bt.click(); break
            pg.wait_for_timeout(1100)
        print('7 after quiz ->', label(pg)); pg.screenshot(path=OUT + '7_fin.png')
        pg.click('[data-act="to-fiche"]'); pg.wait_for_timeout(500)
        pg.screenshot(path=OUT + '8_fiche.png', full_page=True)
        print('   fiche rep buttons:', len(pg.query_selector_all('.rep')), '| crit:', len(pg.query_selector_all('.tasks li.crit')))
        # search situations
        pg.goto(BASE + '#revoir'); pg.wait_for_timeout(400)
        pg.click('.sit .qchip:has-text("Il paie en cash")'); pg.wait_for_timeout(400)
        print('   search cash ->', pg.inner_text('#results')[:200].replace('\n', ' / '))
        pg.screenshot(path=OUT + '9_search.png')
        # offline
        ctrl = pg.evaluate("navigator.serviceWorker && navigator.serviceWorker.controller ? 'controlled' : 'no'")
        print('   sw:', ctrl)
        pg.goto(BASE + '#livreur-m1'); pg.wait_for_timeout(1500)
        ctx.set_offline(True)
        pg.reload(); pg.wait_for_timeout(1200)
        print('   offline reload ->', label(pg))
        poster_ok = pg.evaluate("(() => { const i = new Image(); return new Promise(r => { i.onload = () => r(i.width); i.onerror = () => r(0); i.src = 'photos/livreur-depart-sac.jpg'; }); })()")
        print('   offline photo width:', poster_ok)
        ctx.set_offline(False)
        print('errors', errs)
        b.close()
finally:
    httpd.shutdown()
