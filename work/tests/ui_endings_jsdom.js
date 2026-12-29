const { JSDOM, VirtualConsole } = require('jsdom');
const http=require('http'), fs=require('fs'), path=require('path');
const root='/home/user/button-3d/merchant-vn';
const srv=http.createServer((q,r)=>{ let p=decodeURIComponent(q.url.split('?')[0]); if(p==='/')p='/index.html';
  const f=path.join(root,p); fs.readFile(f,(e,b)=>{ if(e){r.writeHead(404);r.end();return;}
    const t=f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.html')?'text/html':'application/octet-stream';
    r.writeHead(200,{'Content-Type':t}); r.end(b); }); });
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const EXPECT={0:'تاج مقابل سلام',1:'كبش الكاذب',2:'ذهب ورماد',3:'انتظروا'};

async function runOne(pick){
  const errors=[]; const vc=new VirtualConsole(); vc.on('jsdomError',e=>errors.push(String(e.message||e)));
  const dom=await JSDOM.fromURL('http://127.0.0.1:8765/index.html',{runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,virtualConsole:vc});
  const w=dom.window,d=w.document;
  w.HTMLMediaElement.prototype.play=function(){return Promise.resolve();};
  w.HTMLMediaElement.prototype.pause=function(){}; w.HTMLMediaElement.prototype.load=function(){};
  await sleep(500);
  const click=el=>el.dispatchEvent(new w.Event('click',{bubbles:true}));
  click(d.getElementById('btn-new')); await sleep(300);
  const stage=d.getElementById('screen-game'); let g=0;
  const shown=id=>{const e=d.getElementById(id);return e&&!e.classList.contains('hidden');};
  while(!shown('screen-ending') && g++<2000){
    const ch=d.getElementById('choices');
    if(ch && !ch.classList.contains('hidden') && ch.querySelectorAll('.choice-btn').length){
      const btns=[...ch.querySelectorAll('.choice-btn')];
      const sid=w.eval('UI.runner.sceneId');
      let i=0; if(sid==='scene09') i=Math.min(pick,btns.length-1);
      click(btns[i]); await sleep(30); continue; }
    stage.dispatchEvent(new w.Event('pointerdown',{bubbles:true})); await sleep(20);
  }
  const title=d.getElementById('ending-title').textContent.trim();
  const clues=w.eval('UI.runner.s.clues.length');
  const hasCounter = /المكتشفة|\/4/.test(d.getElementById('ending-stats').textContent);
  dom.window.close();
  return {title, clues, hasCounter, errors};
}

(async()=>{
  srv.listen(8765,'127.0.0.1');
  await sleep(100);
  let allOk=true;
  // اختيار المشهد 9: 0=الملك، 1=إدريس، 2=الذهب، 3=الخيار المخفي (يتطلب 5 أدلة)
  for(const pick of [0,1,2,3]){
    const r=await runOne(pick);
    const ok = r.title===EXPECT[pick] && r.errors.length===0 && !r.hasCounter;
    allOk = allOk && ok;
    console.log((ok?'PASS':'FAIL'),'choice',pick,'-> title:',r.title,'| clues:',r.clues,'| counter shown:',r.hasCounter,'| errors:',r.errors.length? r.errors.join(' ; '):'none');
  }
  console.log('ALL ENDINGS OK:', allOk);
  srv.close(); process.exit(0);
})().catch(e=>{console.error('CRASH',e);process.exit(1);});
