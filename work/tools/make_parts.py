#!/usr/bin/env python3
"""تقسيم المخرجات إلى أجزاء ZIP (كل جزء < 50 MB) مع خريطة نصية و manifest.json لكل جزء."""
import os, zipfile, hashlib, json, datetime

ROOT = '/home/user/button-3d'
OUT = os.path.join(ROOT, 'backup_parts')
LIMIT = 50 * 1024 * 1024

PARTS = [
  ('part1_game_code', [('merchant-vn/index.html',), ('merchant-vn/css',), ('merchant-vn/js',),
                       ('merchant-vn/scenes',), ('merchant-vn/SOURCES.md',), ('STATUS.md',)],
   'كود اللعبة: الواجهة والتنسيق والمحرك والمشاهد الاثنتا عشرة، وملف الحالة.'),
  ('part2_art_audio', [('merchant-vn/characters',), ('merchant-vn/monsters',), ('merchant-vn/backgrounds',),
                       ('merchant-vn/music',), ('merchant-vn/sfx',)],
   'الأصول النهائية: الشخصيات والوحوش والخلفيات والموسيقى والمؤثرات (ملفات اللعبة الفعلية).'),
  ('part3_work_sources', [('work',)],
   'مصادر العمل: النص المستخرج من PDF، المراجع، الأوراق الخام، أدوات القص والتوليد، الاختبارات، وحالة العمل.'),
]

def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()

def expand(entries):
    files = []
    for (e,) in entries:
        p = os.path.join(ROOT, e)
        if os.path.isdir(p):
            for d, _, fs in os.walk(p):
                for f in fs:
                    files.append(os.path.relpath(os.path.join(d, f), ROOT))
        elif os.path.isfile(p):
            files.append(e)
        else:
            raise SystemExit('missing: ' + e)
    return sorted(files)

os.makedirs(OUT, exist_ok=True)
for old in os.listdir(OUT):
    os.remove(os.path.join(OUT, old))

import io
GAME_ZIP = os.path.join(OUT, '01_PLAY_merchant-vn.zip')
SRC_ZIP = os.path.join(OUT, '02_SOURCES_work.zip')

def build(zpath, label, desc, entries):
    files = expand(entries)
    rows = []; total = 0
    with zipfile.ZipFile(zpath, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for rel in files:
            src = os.path.join(ROOT, rel)
            z.write(src, rel)
            size = os.path.getsize(src); total += size
            rows.append({'path': rel, 'bytes': size, 'sha256': sha(src)})
    zsize = os.path.getsize(zpath)
    assert zsize < LIMIT, f'{label} exceeds 50MB: {zsize}'
    lines = [f'الملف: {os.path.basename(zpath)}', f'الوصف: {desc}', f'عدد الملفات: {len(rows)}',
             f'الحجم الأصلي: {total/1e6:.1f} MB — المضغوط: {zsize/1e6:.1f} MB', '',
             'خريطة الملفات (المسار | الحجم بالبايت | sha256 مختصر):']
    lines += [f"{r['path']} | {r['bytes']} | {r['sha256'][:16]}" for r in rows]
    with zipfile.ZipFile(zpath, 'a', zipfile.ZIP_DEFLATED) as z:
        z.writestr('FILE_MAP.txt', '\n'.join(lines) + '\n')
        z.writestr('FILE_MANIFEST.json', json.dumps({'file': os.path.basename(zpath), 'description': desc,
                   'files': len(rows), 'zip_bytes': zsize, 'entries': rows}, ensure_ascii=False, indent=1))
    print(f'{os.path.basename(zpath)}  {zsize/1e6:.1f} MB  files={len(rows)}')
    return zsize, len(rows)

# امسح كل ما قبل (الملفات القديمة ذات الأسماء المختلفة)
for old in os.listdir(OUT):
    os.remove(os.path.join(OUT, old))

g = build(GAME_ZIP, 'game', 'اللعبة كاملة جاهزة للتشغيل: index.html مع كل المشاهد والصور والموسيقى والمؤثرات. هذا الملف وحده يكفي للعب.',
          [('merchant-vn',)])
s_ = build(SRC_ZIP, 'sources', 'مصادر العمل فقط (ليست مطلوبة للعب): النص المستخرج من PDF، المراجع، الأوراق الخام، أدوات القص والتوليد، الاختبارات، وحالة العمل.',
          [('work',), ('STATUS.md',)])

START = """ابدأ من هنا — لعبة «التاجر»
==========================

ملفان فقط:

1) 01_PLAY_merchant-vn.zip   (≈ 26 MB)  ← هذا هو الملف الذي تحتاجه للعب.
2) 02_SOURCES_work.zip        (≈ 30 MB)  ← مصادر العمل (للمرجعية فقط، ليست للعب).

طريقة التنزيل والتشغيل:
- حمّل 01 فقط، ثم فكّ ضغطه. ستجد داخله مجلد merchant-vn.
- افتح merchant-vn/index.html في متصفح، أو ضعه في GameLoop كصفحة HTML محلية.
- حمّل 02 فقط إذا أردت مصادر الصور والنص وأدوات الإنتاج.

ما الذي يحويه كل ملف؟
- داخل كل ملف: FILE_MAP.txt (خريطة نصية بكل ملف وحجمه) و FILE_MANIFEST.json (التفاصيل بصيغة آلية).

ملاحظة صادقة: لم تُختبر اللعبة على جهاز أو متصفح حقيقي بعد؛ الاختبار تم في بيئة محاكاة DOM.
"""
open(os.path.join(OUT, '00_START_HERE.txt'), 'w', encoding='utf-8').write(START)
print('ok')
