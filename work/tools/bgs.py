#!/usr/bin/env python3
"""تجهيز الخلفيات: ضغط + اشتقاق نسخ الليل بالكود (كما في السكريبت)."""
import os, sys
from PIL import Image, ImageEnhance

SRC='work/bg'
DST='merchant-vn/backgrounds'
os.makedirs(DST, exist_ok=True)
W,H=1280,720

def prep(name, q=82):
    p=os.path.join(SRC,name+'.jpg')
    if not os.path.exists(p): return False
    im=Image.open(p).convert('RGB')
    # قص مركزي إلى 16:9 ثم تصغير
    tw,th=im.size
    target=W/H
    cur=tw/th
    if cur>target:
        nw=int(th*target); x=(tw-nw)//2; im=im.crop((x,0,x+nw,th))
    else:
        nh=int(tw/target); y=(th-nh)//2; im=im.crop((0,y,tw,y+nh))
    im=im.resize((W,H), Image.LANCZOS)
    out=os.path.join(DST,name+'.jpg')
    im.save(out,'JPEG',quality=q,optimize=True,progressive=True)
    print('  ',name, im.size, os.path.getsize(out)//1024,'KB')
    return True

def night(src, out_name):
    p=os.path.join(DST,src+'.jpg')
    im=Image.open(p).convert('RGB')
    im=ImageEnhance.Brightness(im).enhance(0.42)
    im=ImageEnhance.Color(im).enhance(0.62)
    # انحراف أزرق خفيف
    r,g,b=im.split()
    r=r.point(lambda v:int(v*0.86)); b=b.point(lambda v:min(255,int(v*1.16)))
    im=Image.merge('RGB',(r,g,b))
    out=os.path.join(DST,out_name+'.jpg')
    im.save(out,'JPEG',quality=82,optimize=True,progressive=True)
    print('  ',out_name, im.size, os.path.getsize(out)//1024,'KB')

if __name__=='__main__':
    names=['menu','village_gate','west_ruins','camp_night','square','burning_alley',
           'forest_edge','cellar','idris_house','ending']
    for n in names: prep(n)
    print('night variants:')
    night('village_gate','village_gate_night')
    night('square','square_night')
