const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('path');
const file = 'file:///home/user/button-3d/merchant-vn/index.html';
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdom: ' + (e.message || e) + ' @ ' + (e.detail && e.detail.stack ? e.detail.stack.split('\n').slice(0,3).join(' | ') : (e.stack||'').split('\n').slice(0,3).join(' | '))));
vc.on('error', e => errors.push('console.error: ' + String(e)));
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const http=require('http'), fs=require('fs');
  const root='/home/user/button-3d/merchant-vn';
  const srv=http.createServer((q,r)=>{ let p=decodeURIComponent(q.url.split('?')[0]); if(p==='/')p='/index.html'; const f=require('path').join(root,p); fs.readFile(f,(e,b)=>{ if(e){r.writeHead(404);r.end();return;} const t=f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.html')?'text/html':f.endsWith('.png')?'image/png':f.endsWith('.jpg')?'image/jpeg':f.endsWith('.wav')?'audio/wav':'application/octet-stream'; r.writeHead(200,{'Content-Type':t}); r.end(b); }); });
  await new Promise(r=>srv.listen(8765,'127.0.0.1',r));
  const dom = await JSDOM.fromURL('http://127.0.0.1:8765/index.html', { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window, d = w.document;
  // محاكاة الصوت والصور في jsdom
  w.HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
  w.HTMLMediaElement.prototype.pause = function () {};
  w.HTMLMediaElement.prototype.load = function () {};
  await sleep(600);
  const shown = id => { const e = d.getElementById(id); return e && !e.classList.contains('hidden') && w.getComputedStyle(e).display !== 'none'; };
  const check = (name, ok) => console.log((ok ? 'PASS ' : 'FAIL ') + name);

  check('boot: menu visible', shown('screen-menu'));
  check('boot: no errors so far', errors.length === 0);
  check('menu has continue/new buttons', !!d.getElementById('btn-new') && !!d.getElementById('btn-continue'));

  // ابدأ لعبة جديدة
  d.getElementById('btn-new').dispatchEvent(new w.Event('click', { bubbles: true }));
  await sleep(400);
  check('new game: game screen shown', shown('screen-game'));

  // تقدم حتى النهاية: انقر المسرح، واختر أول خيار متاح
  const stage = d.getElementById('screen-game');
  let ending = false, choicesSeen = 0, guard = 0;
  const prog=[];
  while (!ending && guard++ < 1500) {
    if (shown('screen-ending')) { ending = true; break; }
    const ch = d.getElementById('choices');
    if (ch && !ch.classList.contains('hidden') && ch.querySelectorAll('.choice-btn').length) {
      choicesSeen++;
      const btns = ch.querySelectorAll('.choice-btn');
      const b = btns[0];
      b.dispatchEvent(new w.Event('click', { bubbles: true }));
      await sleep(30);
      continue;
    }
    stage.dispatchEvent(new w.Event('pointerdown', { bubbles: true }));
    await sleep(25);
    try { const sid=w.eval('UI.runner.sceneId+"|"+UI.runner.waiting+"|"+UI.runner.pc'); if(prog[prog.length-1]!==sid) prog.push(sid); } catch(e){ prog.push('err:'+e.message); }
  }
  console.log('progress:', prog.slice(-12).join(' -> '));
  check('playthrough: choices were offered (' + choicesSeen + ')', choicesSeen >= 3);
  check('playthrough: reached ending screen', ending);
  check('ending screen shows title', !!d.querySelector('#screen-ending') && d.querySelector('#screen-ending').textContent.trim().length > 0);

  // زر القائمة من النهاية
  d.getElementById('btn-ending-menu').dispatchEvent(new w.Event('click', { bubbles: true }));
  await sleep(300);
  check('after ending: back to menu', shown('screen-menu'));

  // الحفظ في الخانة 1 من داخل اللعب
  d.getElementById('btn-new').dispatchEvent(new w.Event('click', { bubbles: true }));
  await sleep(400);
  for (let i = 0; i < 6; i++) { stage.dispatchEvent(new w.Event('pointerdown', { bubbles: true })); await sleep(25); }
  d.getElementById('btn-save').dispatchEvent(new w.Event('click', { bubbles: true }));
  await sleep(200);
  check('save overlay opens', !d.getElementById('overlay').classList.contains('hidden'));
  const saveBtn = [...d.querySelectorAll('#overlay button')].find(b => b.textContent.includes('حفظ') && !b.textContent.includes('تحميل'));
  check('save slot button exists', !!saveBtn);
  if (saveBtn) { saveBtn.dispatchEvent(new w.Event('click', { bubbles: true })); await sleep(150); }
  const stored = w.localStorage.getItem('mv_save_1');
  check('save slot 1 written to localStorage', !!stored);
  if (stored) { const o = JSON.parse(stored); check('saved data has scene + state', !!o.sceneId && !!o.s); }

  // الشعار السري: 10 ضغطات
  d.getElementById('btn-close-overlay') && 0;
  const closeBtn = d.getElementById('overlay-close'); if (closeBtn) closeBtn.dispatchEvent(new w.Event('click', { bubbles: true }));
  await sleep(100);
  // العودة للقائمة ثم الضغط على الشعار
  d.getElementById('btn-menu').dispatchEvent(new w.Event('click', { bubbles: true }));
  await sleep(300);
  check('menu after in-game menu button', shown('screen-menu'));
  const logo = d.getElementById('logo');
  for (let i = 0; i < 10; i++) { logo.dispatchEvent(new w.Event('pointerdown', { bubbles: true })); await sleep(40); }
  await sleep(300);
  const meta = w.localStorage.getItem('mv_meta');
  check('logo 10 taps: secret unlock recorded', !!meta && /logo/.test(meta));

  // الإعدادات والمعرض والسجل تُفتح دون أخطاء
  d.getElementById('btn-settings').dispatchEvent(new w.Event('click', { bubbles: true })); await sleep(150);
  check('settings opens', !d.getElementById('overlay').classList.contains('hidden'));
  d.getElementById('overlay-close').dispatchEvent(new w.Event('click', { bubbles: true })); await sleep(100);
  d.getElementById('btn-gallery').dispatchEvent(new w.Event('click', { bubbles: true })); await sleep(150);
  check('gallery opens', !d.getElementById('overlay').classList.contains('hidden'));
  d.getElementById('overlay-close').dispatchEvent(new w.Event('click', { bubbles: true })); await sleep(100);

  // إيقاف عند إخفاء الصفحة
  d.getElementById('btn-new').dispatchEvent(new w.Event('click', { bubbles: true })); await sleep(300);
  Object.defineProperty(d, 'hidden', { configurable: true, get: () => true });
  Object.defineProperty(d, 'visibilityState', { configurable: true, get: () => 'hidden' });
  d.dispatchEvent(new w.Event('visibilitychange'));
  await sleep(100);
  check('hidden page: game flagged paused', !!(w.document.body.classList.contains('paused') || w.document.documentElement.classList.contains('paused') || (w.UI && w.UI.paused)));

  console.log('errors:', errors.length ? errors.slice(0, 8).join('\n  ') : 'none');
  srv.close(); process.exit(0);
})().catch(e => { console.error('TEST CRASH', e); process.exit(1); });
