const { JSDOM, VirtualConsole } = require('jsdom');
const http=require('http'), fs=require('fs'), path=require('path');
const root='/home/user/button-3d/merchant-vn';
const srv=http.createServer((q,r)=>{ let p=decodeURIComponent(q.url.split('?')[0]); if(p==='/')p='/index.html';
  const f=path.join(root,p); fs.readFile(f,(e,b)=>{ if(e){r.writeHead(404);r.end();return;}
    const t=f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.html')?'text/html':'application/octet-stream';
    r.writeHead(200,{'Content-Type':t}); r.end(b); }); });
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  srv.listen(8766,'127.0.0.1');
  const errors=[]; const vc=new VirtualConsole(); vc.on('jsdomError',e=>errors.push(String(e.message||e)));
  const dom=await JSDOM.fromURL('http://127.0.0.1:8766/index.html',{runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,virtualConsole:vc});
  const w=dom.window,d=w.document;
  w.HTMLMediaElement.prototype.play=function(){return Promise.resolve();};
  w.HTMLMediaElement.prototype.pause=function(){}; w.HTMLMediaElement.prototype.load=function(){};
  await sleep(500);
  const click=el=>el.dispatchEvent(new w.Event('click',{bubbles:true}));
  const shown=id=>{const e=d.getElementById(id);return e&&!e.classList.contains('hidden');};
  const stage=d.getElementById('screen-game');
  const tap=async(n)=>{ for(let i=0;i<n;i++){ stage.dispatchEvent(new w.Event('pointerdown',{bubbles:true})); await sleep(60);} };
  // Continue with no autosave: continue button should be disabled
  console.log((d.getElementById('btn-continue').disabled?'PASS':'FAIL'),'continue disabled when no autosave');
  click(d.getElementById('btn-new')); await sleep(300);
  await tap(6); await sleep(1500); await tap(4); await sleep(400);
  const pcBefore=w.eval('UI.runner.pc'), sidBefore=w.eval('UI.runner.sceneId');
  console.log('state before back:', sidBefore, 'pc', pcBefore, 'waiting', w.eval('UI.runner.waiting'), 'history', w.eval('UI.runner.history.length'));
  // Back: rewind one step
  click(d.getElementById('btn-back')); await sleep(200);
  const pcAfter=w.eval('UI.runner.pc');
  console.log((pcAfter<pcBefore?'PASS':'FAIL')+' back rewinds ('+pcBefore+' -> '+pcAfter+')');
  // Wait for autosave (8s interval), then menu, then continue
  await sleep(8600);
  const auto=w.localStorage.getItem('mv_save_auto');
  console.log((auto?'PASS':'FAIL')+' autosave written');
  click(d.getElementById('btn-menu')); await sleep(300);
  console.log((d.getElementById('btn-continue').disabled?'FAIL':'PASS')+' continue enabled after autosave');
  click(d.getElementById('btn-continue')); await sleep(600);
  const sidC=w.eval('UI.runner.sceneId');
  console.log((shown('screen-game')&&sidC===sidBefore?'PASS':'FAIL')+' continue returns to same scene ('+sidC+')');
  console.log('errors:', errors.length?errors.join(' ; '):'none');
  srv.close(); process.exit(0);
})().catch(e=>{console.error('CRASH',e);process.exit(1);});
