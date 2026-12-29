#!/usr/bin/env python3
"""Cut generated art: white-key transparency + grid slicing for character sheets."""
import sys, os, math
from PIL import Image, ImageFilter
import numpy as np

def white_key(img, tol=18, white=246):
    a = np.asarray(img.convert('RGB')).astype(np.int16)
    mx = a.max(2); mn = a.min(2)
    bg = (mx >= white) & ((mx - mn) <= tol)
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    # soften edges: blur alpha then re-threshold gently
    al = Image.fromarray(alpha, 'L').filter(ImageFilter.GaussianBlur(0.7))
    al = np.asarray(al).astype(np.float32)
    al = np.clip((al - 40) * (255.0/175.0), 0, 255).astype(np.uint8)
    # defringe: push foreground colour 2px into background to kill white halo
    rgb = np.asarray(img.convert('RGB')).astype(np.uint8).copy()
    fg = al > 128
    for _ in range(3):
        grown = fg.copy()
        for dy in (-1,0,1):
            for dx in (-1,0,1):
                grown |= np.roll(np.roll(fg, dy, 0), dx, 1)
        ring = grown & ~fg
        # average of fg neighbours
        acc = np.zeros_like(rgb, dtype=np.float32); cnt = np.zeros(fg.shape, np.float32)
        for dy in (-1,0,1):
            for dx in (-1,0,1):
                sh = np.roll(np.roll(fg, dy, 0), dx, 1)
                acc += np.roll(np.roll(rgb.astype(np.float32), dy, 0), dx, 1) * sh[...,None]
                cnt += sh
        with np.errstate(invalid='ignore', divide='ignore'):
            avg = np.where(cnt[...,None] > 0, acc/np.maximum(cnt[...,None],1), rgb.astype(np.float32))
        rgb[ring] = avg[ring].astype(np.uint8)
        fg = grown
    out = np.dstack([rgb, al])
    return Image.fromarray(out, 'RGBA')

def content_bbox(im, pad=6, min_alpha=20):
    a = np.asarray(im)[:,:,3]
    ys, xs = np.where(a > min_alpha)
    if len(xs) == 0: return None
    x0,x1,y0,y1 = xs.min(), xs.max(), ys.min(), ys.max()
    x0=max(0,x0-pad); y0=max(0,y0-pad); x1=min(im.width-1,x1+pad); y1=min(im.height-1,y1+pad)
    return (x0,y0,x1+1,y1+1)

def split_strips(im, axis):
    a = np.asarray(im)[:,:,3]
    proj = (a > 20).sum(axis=0) if axis==0 else (a > 20).sum(axis=1)
    # axis 0 = split by columns (vertical strips); axis 1 = split by rows
    on = proj > max(2, int(0.004*len(proj)))
    segs=[]; s=None
    for i,v in enumerate(on):
        if v and s is None: s=i
        elif not v and s is not None:
            if i-s > 8: segs.append((s,i))
            s=None
    if s is not None: segs.append((s,len(on)))
    return segs

def slice_grid(im, cols=None, rows=None, min_frac=0.02):
    """خلايا الشبكة بترتيب القراءة (صفًا ثم عمودًا)."""
    cells=[]
    if cols and rows:
        W,H = im.width/cols, im.height/rows
        for r in range(rows):
            for c in range(cols):
                cell = im.crop((int(c*W), int(r*H), int((c+1)*W), int((r+1)*H)))
                bb = content_bbox(cell)
                if bb: cells.append(cell.crop(bb))
        return cells
    vsegs = split_strips(im, 0)   # نطاقات الأعمدة (x)
    hsegs = split_strips(im, 1)   # نطاقات الصفوف (y)
    if len(vsegs)>=2 and len(hsegs)>=2:
        for (y0,y1) in hsegs:
            for (x0,x1) in vsegs:
                cell = im.crop((x0,y0,x1,y1))
                bb = content_bbox(cell)
                if bb: cells.append(cell.crop(bb))
    elif len(vsegs)>=2:
        for (x0,x1) in vsegs:
            strip = im.crop((x0,0,x1,im.height))
            bb = content_bbox(strip)
            if bb: cells.append(strip.crop(bb))
    elif len(hsegs)>=2:
        for (y0,y1) in hsegs:
            cell = im.crop((0,y0,im.width,y1))
            bb = content_bbox(cell)
            if bb: cells.append(cell.crop(bb))
    else:
        bb = content_bbox(im)
        if bb: cells.append(im.crop(bb))
    return cells

def quantize(im, colors=255, max_side=None):
    if max_side:
        s = max_side / max(im.size)
        if s < 1: im = im.resize((max(1,int(im.width*s)), max(1,int(im.height*s))), Image.LANCZOS)
    p = im.convert('RGBA').quantize(colors=colors, method=Image.FASTOCTREE, dither=Image.FLOYDSTEINBERG)
    return p.convert('RGBA')

if __name__ == '__main__':
    mode = sys.argv[1]; src = sys.argv[2]; outdir = sys.argv[3]; prefix = sys.argv[4]
    names = sys.argv[5].split(',') if len(sys.argv) > 5 else None
    cols = int(sys.argv[6]) if len(sys.argv) > 6 else None
    rows = int(sys.argv[7]) if len(sys.argv) > 7 else None
    im = white_key(Image.open(src))
    cells = slice_grid(im, cols, rows)
    os.makedirs(outdir, exist_ok=True)
    res=[]
    for i, c in enumerate(cells):
        bb = content_bbox(c)
        c = c.crop(bb) if bb else c
        c = quantize(c, 255, 900)
        nm = (names[i] if names and i < len(names) else f'{prefix}_{i+1:02d}') + '.png'
        p = os.path.join(outdir, nm)
        c.save(p)
        a = np.asarray(c)[:,:,3]
        res.append((nm, c.size, int((a>20).sum()), float((a>20).mean())))
    print(mode, src, '->', len(cells), 'cells')
    for r in res: print('   ', r)
