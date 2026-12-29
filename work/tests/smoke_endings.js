const fs=require('fs'), vm=require('vm');
const ls={}; 
const ctx={ console, localStorage:{getItem:k=>(k in ls?ls[k]:null), setItem:(k,v)=>{ls[k]=String(v)}, removeItem:k=>{delete ls[k]}}, setTimeout, clearTimeout };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('js/core.js','utf8'), ctx, {filename:'core.js'});
for (const f of fs.readdirSync('scenes').filter(f=>f.endsWith('.js')).sort())
  vm.runInContext(fs.readFileSync('scenes/'+f,'utf8'), ctx, {filename:f});

function play(pick, label){
  const events=[]; let ended=null; let missing=[];
  const runner = vm.runInContext('new Runner(function(e){ __ev(e); })', Object.assign(ctx,{__ev:(e)=>{ events.push(e); if(e.k==='error') missing.push(e.msg); }}));
  const scenes=ctx.SCENES;
  runner.startScene('scene00', false);
  let guard=0, sceneCount=0;
  while(guard++<5000){
    const last = events[events.length-1];
    if(!last) break;
    if(last.k==='ending'){ ended=last.n; break; }
    if(last.k==='error'){ break; }
    if(runner.waiting==='choice'){ const n=pickCount(runner); const i=pick(runner.sceneId, n, runner); runner.choose(i); continue; }
    if(runner.waiting==='advance'){ runner.advance(); continue; }
    if(runner.waiting==='wait'){ runner.resumeWait(); continue; }
    if(runner.waiting==='done'){
      const sc=scenes[runner.sceneId];
      if(sc.next){ sceneCount++; runner.startScene(sc.next, true); continue; }
      break;
    }
    break;
  }
  return {ended, missing, events:events.length, scenes:sceneCount, err: events.filter(e=>e.k==='error').map(e=>e.msg)};
}
function pickCount(r){ return r._choiceCtx.options.filter(o=>r.condOk(o.cond)).length; }


function run(name, sc09Index, sc03Index=0, clueCap=null){
  let r;
  const events=[]; let ended=null;
  const cap={events:[]};
  const runner = vm.runInContext('new Runner(function(e){ __ev(e); })', Object.assign(ctx,{__ev:(e)=>{ events.push(e); }}));
  let sceneCount=0, guard=0, lastScene=null, clueAtEnd=null, flagsAtEnd=null;
  runner.startScene('scene00', false);
  while(guard++<20000){
    const last=events[events.length-1];
    if(last && last.k==='ending'){ ended=last.n; break; }
    if(last && last.k==='error'){ break; }
    if(runner.waiting==='choice'){
      const opts=runner._choiceCtx.options.filter(o=>runner.condOk(o.cond));
      let i=0;
      if(clueCap!==null && runner.sceneId==='scene09') runner.s.clues=runner.s.clues.slice(0,clueCap);
      if(runner.sceneId==='scene03') i=sc03Index;
      else if(runner.sceneId==='scene09') i=sc09Index;
      if(i>=opts.length) i=opts.length-1;
      runner.choose(i); continue;
    }
    if(runner.waiting==='advance'){ runner.advance(); continue; }
    if(runner.waiting==='wait'){ runner.resumeWait(); continue; }
    if(runner.waiting==='done'){
      const sc=vm.runInContext('SCENES',ctx)[runner.sceneId];
      if(sc.next){ sceneCount++; lastScene=sc.next; runner.startScene(sc.next,true); continue; }
      break;
    }
    if(runner.waiting==='ending') break;
    break;
  }
  const errs=events.filter(e=>e.k==='error').map(e=>e.msg);
  const ok = ended!==null && errs.length===0;
  console.log((ok?'PASS':'FAIL'), name, '-> ending', ended, '| scenes walked', sceneCount, '| clues', runner.s.clues.length, '| errors', errs.join(';')||'none', '| sceneNow', runner.sceneId);
  return {ok, ended, clues:runner.s.clues.length};
}
const out=[];
out.push(run('end1 (King)', 0));
out.push(run('end2 (Idris)', 1));
out.push(run('end3 (gold)', 2));
out.push(run('end4 hidden (5 clues)', 3));
out.push(run('hidden option blocked with 3 clues (must NOT be end4)', 3, 0, 3));
out.push(run('camp trust branch then end1', 0, 1));
const blocked=out[4]; console.log('hidden blocked check:', blocked.ended!==4 ? 'PASS' : 'FAIL');
console.log('ALL OK:', out.every(o=>o.ok) && blocked.ended!==4);
