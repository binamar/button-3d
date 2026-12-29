const fs=require('fs'), vm=require('vm');
const ls={};
const ctx={console, localStorage:{getItem:k=>(k in ls?ls[k]:null), setItem:(k,v)=>{ls[k]=String(v)}, removeItem:k=>{delete ls[k]}}, setTimeout, clearTimeout};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('js/core.js','utf8'), ctx);
for (const f of fs.readdirSync('scenes').filter(f=>f.endsWith('.js')).sort()) vm.runInContext(fs.readFileSync('scenes/'+f,'utf8'), ctx);
const SC=vm.runInContext('SCENES',ctx);
const mk=(evs)=>vm.runInContext('new Runner(function(e){ __ev(e); })', Object.assign(ctx,{__ev:(e)=>evs.push(e)}));
// 1) تشغيل حتى أول اختيار في مشهد 2، ثم حفظ
let ev=[]; let r=mk(ev); r.startScene('scene00',false);
const drive=(r,ev,stopAt)=>{ let g=0; while(g++<5000){ if(stopAt && stopAt(r)) return;
  if(r.waiting==='choice'){ r.choose(0); continue;} if(r.waiting==='advance'){ r.advance(); continue;}
  if(r.waiting==='wait'){ r.resumeWait(); continue;} if(r.waiting==='done'){ const sc=SC[r.sceneId]; if(sc.next){ r.startScene(sc.next,true); continue;} return;} return; } };
drive(r,ev,(r)=>r.waiting==='choice' && r.sceneId==='scene02');
console.log('at choice:', r.sceneId, r.waiting);
const data=JSON.parse(JSON.stringify(vm.runInContext('(function(r){return Store.saveData(r,1,"t")})',ctx)(r)));
ctx.Store=vm.runInContext('Store',ctx);
vm.runInContext('Store.save(1, '+JSON.stringify(data)+')',ctx);
const back=vm.runInContext('Store.load(1)',ctx);
console.log('saved slot keys:', Object.keys(back).join(','), '| pc:', back.pc, '| scene:', back.sceneId);
// 2) تحميل في مشغّل جديد ومتابعة حتى النهاية
let ev2=[]; let r2=mk(ev2);
r2.s=back.s; r2.stage=back.stage; r2.sceneId=back.sceneId; r2.scene=SC[back.sceneId]; r2.pc=back.pc; r2.waiting=null;
r2.pump();
const first=ev2[0];
console.log('after load first event:', first && first.k, first && first.k==='choice' ? '(choice re-shown)' : '(NO choice shown -> BUG)');
drive(r2,ev2,null);
const endEv=ev2.filter(e=>e.k==='ending'); console.log('reached ending after reload:', endEv.length? endEv[0].n : 'NONE');
