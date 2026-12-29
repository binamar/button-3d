const fs=require('fs'),path=require('path');
const SCENES={};
for(const f of fs.readdirSync('scenes').filter(f=>f.endsWith('.js'))) new Function('SCENES',fs.readFileSync(path.join('scenes',f),'utf8'))(SCENES);
const src=fs.readFileSync('js/core.js','utf8');
const body=src.match(/const CHARS = (\{[\s\S]*?\n\});/)[1];
const CHARS=new Function('return '+body)();
const need=new Set(), bgs=new Set();
for(const sc of Object.values(SCENES)){
  if(sc.bg) bgs.add(sc.bg);
  for(const c of sc.script){
    if(c.t==='bg'&&c.name) bgs.add(c.name);
    if(c.who && CHARS[c.who] && c.who!=='narrator'){
      const f=CHARS[c.who].folder, w=c.who;
      if(c.expr) need.add(`${f}/${w}_${c.expr}.png`);
      if(c.pose) need.add(`${f}/${w}_${c.pose}.png`);
    }
  }
}
const miss=[...need].filter(p=>!fs.existsSync(p));
const missB=[...bgs].filter(b=>!fs.existsSync('backgrounds/'+b+'.jpg'));
console.log('scene images referenced:',need.size,'| missing:',miss.length);
console.log(miss.join('\n')||'(none)');
console.log('backgrounds referenced:',bgs.size,'| missing:',missB.join(', ')||'none');
