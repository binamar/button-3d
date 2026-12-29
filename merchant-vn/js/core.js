/* =========================================================
   التاجر — نواة المحرك (بدون واجهة): مفسّر المشاهد، الحالة، الحفظ
   ========================================================= */
'use strict';

/* ---- الأسماء (قابلة للتعديل) ---- */
const NAMES = {
  malik:  'مالك',
  rami:   'رامي',
  lina:   'لينا',
  sami:   'سامي',
  ghurab: 'غراك',
  monster1:'الوحش',
  monster2:'الوحش الجريح',
  monster3:'الوحش المشابه',
  king:   'الملك',
  idris:  'إدريس',
  haroun: 'المختار هارون',
  nurse:  'امرأة القرية',
  guard:  'حارس',
  narrator:''
};

/* ---- الشخصيات: مجلد الصور ولون الاسم ---- */
const CHARS = {
  malik:  {name:'malik',  folder:'characters', color:'#f0c877'},
  rami:   {name:'rami',   folder:'characters', color:'#9fd0ff'},
  lina:   {name:'lina',   folder:'characters', color:'#a8e6b0'},
  sami:   {name:'sami',   folder:'characters', color:'#d3a8ff'},
  ghurab: {name:'ghurab', folder:'monsters',   color:'#ff9a8a'},
  monster1:{name:'monster1',folder:'monsters',  color:'#c9a0a0'},
  monster2:{name:'monster2',folder:'monsters',  color:'#c9a0a0'},
  monster3:{name:'monster3',folder:'monsters',  color:'#c9a0a0'},
  king:   {name:'king',   folder:'characters', color:'#ffd76a'},
  idris:  {name:'idris',  folder:'characters', color:'#e8d3a0'},
  haroun: {name:'haroun', folder:'characters', color:'#b9c7d6'},
  nurse:  {name:'nurse',  folder:'characters', color:'#d8c7e8'},
  guard:  {name:'guard',  folder:'characters', color:'#c7d2dd'},
  narrator:{name:'',      folder:'characters', color:'#c9bda6'}
};

/* ---- الأدلة الخمسة ---- */
const CLUES = {
  walls:      {n:'الجدران',      d:'خدوش عميقة في الجدران تتجه للأسفل، كأن شيئًا ثقيلًا سُحب تحت الأرض.'},
  well:       {n:'البئر',        d:'رجل يدعى إدريس يعرض المساعدة بحماس زائد عن اللزوم.'},
  cellar_door:{n:'القبو',        d:'باب مقفل حديثًا بقفل غالي الثمن، لا يشبه أقفال القرية.'},
  king_seal:  {n:'ختم الملك',    d:'ختم الملك إدریس على قيود وعظام صغيرة ورسالة: «ماتوا أثناء النقل».'},
  idris_stone:{n:'حجر إدريس',    d:'حجر خلف دفتر إدريس: «دعوهم أنهم أحياء، وحين ينتهون من القرية سينسحبون إلى القصر».'}
};

/* ---- النهايات الأربع ---- */
const ENDINGS = {
  1:{title:'تاج مقابل سلام', bg:'ending',
     text:'سلّى مالك الملك لغراك. أخذه الوحوش معهم، وانتهت الهجمات، وبدأت حربٌ على العرش. عُرف الملك على حقيقته، وبقيت القرية تهدأ. لكن أوزان الذهب لا تُنسى.'},
  2:{title:'كبش الكاذب', bg:'ending',
     text:'سلّى مالك إدريس. قال غراك: «كبش الكاذب». أخذ الوحوش الرجل الذي دفعهم إلى القرية، وعاد صغارهم. بقي ختم الملك مدفونًا تحت الرماد.'},
  3:{title:'ذهب ورماد', bg:'ending',
     text:'عدّ مالك الذهب مرتين. دُفنت الحقيقة مع العظام، وسكّت القرية مقابل خبزٍ كثير. سقط غراك وهو يبتعد، ولم يعد أحد يسأل.'},
  4:{title:'انتظروا', bg:'ending',
     text:'أعلن مالك الأدلة أمام الحرس فانقلبوا على الملك. ردّد غراك كلمة روك: «انتظروا». لم يمت أحد، ووقف إدريس أمام الجميع، وتعلّم الوحوش اسم من قال انتظروا.'}
};

/* ---- الأسرار الثلاثة ---- */
const SECRETS = {
  logo:  {n:'عشر ضغطات على الشعار', d:'من يطرق الشعار عشر مرات يوقظ ما ينام.'},
  sun:   {n:'الشمس في الخلفية',     d:'الشمس تراقب من يفتح اللعبة نهارًا.'},
  letter:{n:'رسالة في الإعدادات',  d:'مالك يترك رسالة لمن يقرأ الإعدادات ببطء.'}
};

/* ---- سجل المشاهد ---- */
const SCENES = {};

/* ---- حالة جديدة ---- */
function freshState(){
  return {
    flags:{}, clues:[], log:[], decisions:0,
    endings:{}, secrets:{}, gallery:{},
    playTime:0
  };
}

/* ---- محرّك المشي ---- */
class Runner {
  constructor(emit){
    this.emit = emit || function(){};
    this.sceneId = null;
    this.scene = null;
    this.pc = 0;
    this.s = freshState();
    this.waiting = null;          // 'advance' | 'choice' | 'wait' | 'ending' | 'done'
    this.history = [];
    this.stage = this.freshStage();
    this.skipMode = false;
  }
  freshStage(){
    return {bg:null, filter:null, sprites:{}, music:null, tension:0, ambient:null};
  }
  /* ---------- إدارة المشهد ---------- */
  startScene(id, keepState){
    const sc = SCENES[id];
    if(!sc){ this.emit({k:'error', msg:'مشهد مفقود: '+id}); return false; }
    this.sceneId = id;
    this.scene = sc;
    this.pc = 0;
    this.waiting = null;
    if(!keepState){ this.s = freshState(); }
    this.history = [];
    this.stage = this.freshStage();
    if(sc.title){ this.s.sceneTitle = sc.title; }
    this.emit({k:'sceneStart', id:id, title:sc.title||'', bg:sc.bg||null,
               filter:sc.filter||null, music:sc.music||null, ambient:sc.ambient||null});
    if(sc.filter){ this.stage.filter = sc.filter; }
    if(sc.music){ this.stage.music = sc.music; }
    if(sc.ambient){ this.stage.ambient = sc.ambient; }
    this.pump();
    return true;
  }
  labelIndex(name){
    const sc = this.scene.script;
    for(let i=0;i<sc.length;i++){ if(sc[i].t==='label' && sc[i].id===name) return i; }
    return -1;
  }
  condOk(c){
    if(!c) return true;
    if(c.clues!=null) return this.s.clues.length >= c.clues;
    if(c.flag){
      const v = this.s.flags[c.flag];
      if(c.value!==undefined) return String(v)===String(c.value);
      return !!v;
    }
    if(c.not) return !this.condOk(c.not);
    if(c.and) return c.and.every(x=>this.condOk(x));
    return true;
  }
  /* ---------- لقطة ---------- */
  snapshot(){
    return JSON.parse(JSON.stringify({
      sceneId:this.sceneId, pc:this.pc, s:this.s, stage:this.stage,
      waiting:this.waiting
    }));
  }
  restore(snap){
    const o = JSON.parse(JSON.stringify(snap));
    this.sceneId=o.sceneId; this.scene=SCENES[o.sceneId]; this.pc=o.pc;
    this.s=o.s; this.stage=o.stage; this.waiting=null;
    this.emit({k:'rebuildStage', stage:this.stage});
    this.emit({k:'sceneStart', id:this.sceneId, title:this.s.sceneTitle||'',
               bg:this.stage.bg, filter:this.stage.filter, music:this.stage.music, ambient:this.stage.ambient});
    this.pump();
  }
  pushHistory(){
    this.history.push(this.snapshot());
    if(this.history.length>240) this.history.shift();
  }
  rewind(){
    if(!this.history.length) return false;
    const snap = this.history.pop();
    // لا نعيد اللقطة نفسها (آخر لقطة = الحالة الحالية)
    const target = this.history.length ? this.history[this.history.length-1] : snap;
    const o = JSON.parse(JSON.stringify(target));
    this.sceneId=o.sceneId; this.scene=SCENES[o.sceneId]; this.pc=o.pc;
    this.s=o.s; this.stage=o.stage; this.waiting=null; this.history.pop();
    this.emit({k:'rebuildStage', stage:this.stage});
    this.pump();
    return true;
  }
  /* ---------- التنفيذ ---------- */
  pump(){
    let guard = 0;
    while(guard++ < 4000){
      if(this.pc >= this.scene.script.length){
        this.waiting='done';
        this.emit({k:'sceneEnd', id:this.sceneId});
        return;
      }
      const c = this.scene.script[this.pc];
      const t = c.t;

      if(t==='label'){ this.pc++; continue; }

      if(t==='say' || t==='narr'){
        this.pushHistory();
        if(t==='say'){
          this.applySprite(c);
          this.s.log.push({w:c.who, x:c.text});
          this.emit({k:'say', who:c.who, text:c.text, expr:c.expr||null,
                     name:(CHARS[c.who]?CHARS[c.who].name:'')});
        }else{
          this.s.log.push({w:'', x:c.text});
          this.emit({k:'narr', text:c.text});
        }
        if(this.s.log.length>400) this.s.log.shift();
        this.pc++;
        this.waiting='advance';
        return;
      }

      if(t==='choice'){
        this.pushHistory();
        const opts = (c.options||[]).filter(o=>this.condOk(o.cond));
        this.emit({k:'choice', options:opts.map(o=>({
          text:o.text, tag:o.tag||'', hidden:!!o.hidden
        }))});
        this._choiceCtx = c;
        this.pc++;
        this.waiting='choice';
        return;
      }

      if(t==='wait'){
        this.pushHistory();
        this.pc++;
        this.emit({k:'wait', ms:c.ms||800});
        this.waiting='wait';
        return;
      }

      if(t==='bg'){ this.stage.bg=c.name; if(c.filter!==undefined) this.stage.filter=c.filter||null;
        this.emit({k:'bg', name:c.name, filter:c.filter||null}); this.pc++; continue; }
      if(t==='clear'){ this.stage.sprites={}; this.emit({k:'clear'}); this.pc++; continue; }
      if(t==='show'){ this.applySprite(c); this.emit({k:'show', who:c.who, pose:c.pose||null,
          at:c.at||'center', size:c.size||null, expr:c.expr||null, dim:!!c.dim}); this.pc++; continue; }
      if(t==='hide'){ if(this.stage.sprites[c.who]) this.stage.sprites[c.who].visible=false;
        this.emit({k:'hide', who:c.who}); this.pc++; continue; }
      if(t==='music'){ this.stage.music=c.name; this.stage.tension=c.tension||0;
        this.emit({k:'music', name:c.name, tension:c.tension||0}); this.pc++; continue; }
      if(t==='tension'){ this.stage.tension=c.level||0; this.emit({k:'tension', level:c.level||0}); this.pc++; continue; }
      if(t==='musicStop'){ this.stage.music=null; this.emit({k:'musicStop'}); this.pc++; continue; }
      if(t==='ambient'){ this.stage.ambient=c.name; this.emit({k:'ambient', name:c.name}); this.pc++; continue; }
      if(t==='ambientStop'){ this.stage.ambient=null; this.emit({k:'ambientStop'}); this.pc++; continue; }
      if(t==='sfx'){ this.emit({k:'sfx', name:c.name}); this.pc++; continue; }
      if(t==='fx'){ this.emit({k:'fx', name:c.name, opt:c.opt||{}}); this.pc++; continue; }
      if(t==='title'){ this.s.sceneTitle=c.text; this.emit({k:'title', text:c.text}); this.pc++; continue; }
      if(t==='set'){ if(c.flag) this.s.flags[c.flag]=c.value!==undefined?c.value:true;
        if(c.clue) this.addClue(c.clue); this.pc++; continue; }
      if(t==='clue'){ this.addClue(c.id); this.pc++; continue; }
      if(t==='secret'){ this.unlockSecret(c.id); this.pc++; continue; }
      if(t==='unlockEnding'){ this.s.endings[c.n]=true; this.emit({k:'endingUnlocked', n:c.n}); this.pc++; continue; }
      if(t==='goto'){ const i=this.labelIndex(c.to); this.pc = i>=0?i:this.pc+1; continue; }
      if(t==='if'){ if(this.condOk(c.cond)){ const i=this.labelIndex(c.goto); this.pc=i>=0?i:this.pc+1; } else this.pc++; continue; }
      if(t==='scene'){ this.emit({k:'scene', id:c.id}); this.startScene(c.id, true); return; }
      if(t==='ending'){ this.s.endings[c.n]=true; this.waiting='ending';
        this.emit({k:'ending', n:c.n}); return; }
      if(t==='call'){ if(typeof c.fn==='function'){ c.fn(this.s, this); } this.pc++; continue; }
      if(t==='noop'){ this.pc++; continue; }

      // أمر غير معروف: نتخطاه
      this.pc++;
    }
    this.waiting='done';
    this.emit({k:'sceneEnd', id:this.sceneId});
  }
  applySprite(c){
    const sp = this.stage.sprites[c.who] || {who:c.who, visible:false};
    if(c.pose) sp.pose=c.pose;
    if(c.at) sp.at=c.at;
    if(c.size) sp.size=c.size;
    if(c.expr) sp.expr=c.expr;
    if(c.dim!==undefined) sp.dim=!!c.dim;
    sp.visible=true;
    this.stage.sprites[c.who]=sp;
  }
  addClue(id){
    if(!CLUES[id]) return;
    if(this.s.clues.indexOf(id)>=0) return;
    this.s.clues.push(id);
    this.emit({k:'clue', id:id, n:CLUES[id].n, d:CLUES[id].d, count:this.s.clues.length});
  }
  unlockSecret(id){
    if(this.s.secrets[id]) return;
    this.s.secrets[id]=true;
    this.emit({k:'secret', id:id, n:SECRETS[id]?SECRETS[id].n:id});
  }
  /* ---------- إدخال المستخدم ---------- */
  advance(){
    if(this.waiting==='advance'){
      this.waiting=null;
      this.pump();
      return true;
    }
    if(this.waiting==='wait'){ this.waiting=null; this.pc++; this.pump(); return true; }
    return false;
  }
  resumeWait(){ if(this.waiting==='wait'){ this.waiting=null; this.pc++; this.pump(); return true; } return false; }
  choose(i){
    if(this.waiting!=='choice') return false;
    const ctx = this._choiceCtx;
    const opts = (ctx.options||[]).filter(o=>this.condOk(o.cond));
    const o = opts[i];
    if(!o) return false;
    this.s.decisions++;
    if(o.set){ for(const k in o.set){ this.s.flags[k]=o.set[k]; } }
    if(o.clue){ this.addClue(o.clue); }
    if(o.secret){ this.unlockSecret(o.secret); }
    this.waiting=null;
    if(o.goto){ const li=this.labelIndex(o.goto); this.pc = li>=0?li:this.pc; }
    this.pump();
    return true;
  }
}

/* ---- حفظ وتخزين ---- */
const Store = {
  key:(s)=>'mv_save_'+s,
  meta:{
    endings:{}, secrets:{}, gallery:{}, plays:0, settings:null
  },
  loadMeta(){
    try{
      const raw = localStorage.getItem('mv_meta');
      if(raw){ this.meta = Object.assign(this.meta, JSON.parse(raw)); }
    }catch(e){}
    return this.meta;
  },
  saveMeta(){
    try{ localStorage.setItem('mv_meta', JSON.stringify(this.meta)); }catch(e){}
  },
  save(slot, data){
    try{ localStorage.setItem(this.key(slot), JSON.stringify(data)); }catch(e){}
  },
  load(slot){
    try{
      const raw = localStorage.getItem(this.key(slot));
      return raw?JSON.parse(raw):null;
    }catch(e){ return null; }
  },
  clear(slot){ try{ localStorage.removeItem(this.key(slot)); }catch(e){} },
  slots(){
    const out=[];
    for(let i=1;i<=3;i++){
      const d=this.load(i);
      out.push(d?{slot:i, title:d.title||'', scene:d.sceneId||'', at:d.at||0,
                  clues:(d.s&&d.s.clues)?d.s.clues.length:0,
                  text:(d.s&&d.s.sceneTitle)||''}:{slot:i});
    }
    return out;
  },
  saveData(runner, slot, title){
    return {
      v:1, at:Date.now(), sceneId:runner.sceneId,
      // عند الحفظ أثناء اختيار: نحفظ مؤشر تعليمة الاختيار نفسها ليُعاد عرضه عند التحميل
      pc: runner.waiting==='choice' ? Math.max(0, runner.pc-1) : runner.pc,
      title:title||runner.s.sceneTitle||'', s:runner.s, stage:runner.stage
    };
  }
};

/* ---- إعدادات افتراضية ---- */
const DEFAULT_SETTINGS = {
  music:true, musicVol:0.7, sfx:true, sfxVol:0.8,
  textSpeed:1.0, fxSpeed:1.0, motion:true, visualText:true,
  auto:false, fontSize:1.0
};
