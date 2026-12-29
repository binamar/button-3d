#!/usr/bin/env python3
"""توليد الموسيقى والمؤثرات برمجيًا (بدائل بدون حقوق). 16 kHz، 16-bit، mono، WAV.
الموسيقى حلقات متكاملة (تبدأ وتنتهي على نفس الصوت) مع طبقة توتر منفصلة."""
import os, wave, math
import numpy as np

SR = 16000
OUT_M = 'merchant-vn/music'
OUT_S = 'merchant-vn/sfx'
rng = np.random.default_rng(7)

def save(path, x, peak=0.8):
    x = np.asarray(x, dtype=np.float64)
    m = np.max(np.abs(x)) or 1.0
    x = np.tanh(x / m * 1.2) * peak            # ليّن
    pcm = (np.clip(x, -1, 1) * 32767).astype('<i2')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print('  ', path, round(len(x) / SR, 1), 's', os.path.getsize(path) // 1024, 'KB')

def t_of(n): return np.arange(n) / SR
def env_adsr(n, a, d, s, r):
    e = np.ones(n)
    na, nd, nr = int(a*SR), int(d*SR), int(r*SR)
    e[:na] = np.linspace(0, 1, na) if na else e[:na]
    if nd: e[na:na+nd] = np.linspace(1, s, nd)
    e[na+nd:] = s
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def lp(x, k=0.05):
    """مرشح تمرير منخفض بسيط (تقريب)."""
    y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)):
        acc += k * (x[i] - acc); y[i] = acc
    return y
def fast_lp(x, a=0.02):
    # نسخة متجهة تقريبية بمرشح أسّي عبر scipy-less cumsum-trick
    from numpy import convolve
    n = int(1 / a)
    kern = np.ones(n) / n
    return convolve(x, kern, mode='same')

def tone(f, n, shape='sine'):
    t = t_of(n)
    ph = 2*np.pi*f*t
    if shape == 'sine': return np.sin(ph)
    if shape == 'tri': return 2/np.pi*np.arcsin(np.sin(ph))
    if shape == 'saw': return 2*((f*t) % 1) - 1
    if shape == 'square': return np.sign(np.sin(ph))
    return np.sin(ph)

def loop_note(x, length_samples):
    x = x[:length_samples]
    if len(x) < length_samples:
        x = np.pad(x, (0, length_samples - len(x)))
    return x

def add_at(buf, x, pos):
    end = min(len(buf), pos + len(x))
    if pos < len(buf): buf[pos:end] += x[:end-pos]

# ---------- الموسيقى ----------
NOTE = {'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def hz(name, octave=4):
    k = NOTE[name]
    return 440.0 * 2 ** ((k - 9) / 12 + (octave - 4))

def pad(chord, dur, vol=0.2, octave=3):
    n = int(dur*SR); out = np.zeros(n)
    for note in chord:
        f = hz(note, octave)
        out += tone(f, n, 'tri') * 0.6 + tone(f*1.004, n, 'sine') * 0.4
    return out * env_adsr(n, 0.8, 0.4, 0.85, 0.8) * vol

def pluck(f, dur, vol=0.25):
    n = int(dur*SR)
    return tone(f, n, 'tri') * np.exp(-t_of(n)*5) * vol

def drum(n_ms=120, f0=90, vol=0.6):
    n = int(SR*n_ms/1000); t = t_of(n)
    return np.sin(2*np.pi*(f0*np.exp(-t*25)+40)*t) * np.exp(-t*18) * vol

def noise_burst(ms, vol=0.3, k=0.3):
    n = int(SR*ms/1000)
    x = rng.standard_normal(n)
    return lp(x, k) * np.exp(-t_of(n)*12) * vol

def make_loop(seconds, layers):
    n = int(seconds*SR); buf = np.zeros(n)
    for lay in layers: buf += loop_note(lay, n)
    # حواف ناعمة للحلقة
    f = int(0.25*SR)
    buf[:f] *= np.linspace(0, 1, f); buf[-f:] *= np.linspace(1, 0, f)
    return buf

PROG_CALM = [['A','C','E'], ['F','A','C'], ['C','E','G'], ['G','B','D']]
PROG_CAMP = [['D','F','A'], ['A#','D','F'], ['C','E','G'], ['A','C#','E']]
PROG_SAD  = [['A','C','E'], ['G','B','D'], ['F','A','C'], ['E','G#','B']]

def chord_track(prog, bar, octave=3, vol=0.18):
    n = int(bar*SR)*len(prog); out = np.zeros(n)
    for i, c in enumerate(prog):
        out[i*int(bar*SR):(i+1)*int(bar*SR)] = pad(c, bar, vol, octave)[:int(bar*SR)]
    return out

def arp(prog, step, octave=5, vol=0.12, pattern=(0,1,2,1)):
    n = int(step*SR)*len(prog)*4; out = np.zeros(n)
    k = 0
    for c in prog:
        for _ in range(4):
            note = c[pattern[k % len(pattern)] % len(c)]
            out[k*int(step*SR):(k+1)*int(step*SR)] = pluck(hz(note, octave), step, vol)[:int(step*SR)]
            k += 1
    return out

def music_set():
    print('music:')
    # menu: هادئ، ارتفاع خفيف
    L = 4*6
    base = chord_track(PROG_CALM, 6, 3, 0.16)
    ar = arp(PROG_CALM, 0.75, 5, 0.07)
    m = make_loop(len(base)/SR, [base, ar])
    save(f'{OUT_M}/menu.wav', m)
    tension_layer('menu', len(m))

    # village_calm
    base = chord_track(PROG_CALM, 5, 3, 0.15)
    ar = arp(PROG_CALM, 0.625, 5, 0.05, (0,2,1,2))
    save(f'{OUT_M}/village_calm.wav', make_loop(len(base)/SR, [base, ar]))
    tension_layer('village_calm', len(base))

    # camp_soft (حزين دافئ)
    base = chord_track(PROG_CAMP, 5, 3, 0.14)
    ar = arp(PROG_CAMP, 1.0, 5, 0.05, (0,1,2,1))
    save(f'{OUT_M}/camp_soft.wav', make_loop(len(base)/SR, [base, ar]))
    tension_layer('camp_soft', len(base))

    # moral_theme (حزين، يتقدم)
    base = chord_track(PROG_SAD, 6, 3, 0.16)
    lead = []
    for i, nm in enumerate(['E','A','G','F','E','D','C','B']):
        lead.append(pluck(hz(nm, 5), 0.9, 0.08))
    lead = np.concatenate(lead)
    save(f'{OUT_M}/moral_theme.wav', make_loop(len(base)/SR, [base, np.pad(lead, (0, max(0, len(base)-len(lead))))[:len(base)]]))
    tension_layer('moral_theme', len(base))

    # attack (إيقاع سريع متوتر)
    bpm_step = 0.25
    n = int(bpm_step*SR)*16
    k = np.zeros(n)
    for i in range(16):
        if i % 4 == 0: add_at(k, drum(140, 80, 0.7), i*int(bpm_step*SR))
        if i % 4 == 2: add_at(k, noise_burst(60, 0.25, 0.5), i*int(bpm_step*SR))
    bass = []
    for nm in ['A','A','F','G']:
        bass.append(tone(hz(nm, 2), int(bpm_step*4*SR), 'saw')*np.exp(-t_of(int(bpm_step*4*SR))*3)*0.25)
    bass = np.concatenate(bass)[:n]
    save(f'{OUT_M}/attack.wav', make_loop(n/SR, [k, bass, arp(['A C E'.split(), ['F','A','C']], 0.125, 4, 0.05)[:n]]))
    attack_tension(n)

    # ending (ختامي، بيانو بسيط)
    base = chord_track(PROG_CALM, 6, 3, 0.14)
    mel = []
    for nm, dur in [('E',1.5),('D',1.5),('C',1.5),('A',1.5),('G',1.5),('A',1.5),('B',3.0),('C',3.0)]:
        mel.append(pluck(hz(nm, 5), dur, 0.09))
    mel = np.concatenate(mel)
    save(f'{OUT_M}/ending.wav', make_loop(len(base)/SR, [base, np.pad(mel, (0, max(0, len(base)-len(mel))))[:len(base)]]))
    tension_layer('ending', len(base))

def tension_layer(name, n):
    """طبقة توتر: نغمة مشدودة منخفضة + نبض بطيء (تُشغّل عند الحاجة)."""
    n = int(n)
    drone = tone(hz('F#', 2), n, 'tri') * 0.10
    pulse = (np.sin(2*np.pi*0.9*t_of(n))**8) * tone(hz('C', 3), n, 'sine') * 0.10
    save(f'{OUT_M}/{name}_tension.wav', make_loop(n/SR, [drone, pulse]))

def attack_tension(n):
    x = tone(hz('A#', 3), int(n), 'sine') * 0.10 * (np.sin(2*np.pi*4*t_of(int(n)))**2)
    save(f'{OUT_M}/attack_tension.wav', make_loop(n/SR, [x]))

# ---------- المؤثرات ----------
def sfx_set():
    print('sfx:')
    # heartbeat: lub-dub
    n = int(1.4*SR); h = np.zeros(n)
    add_at(h, drum(160, 60, 0.9), 0); add_at(h, drum(120, 55, 0.6), int(0.28*SR))
    save(f'{OUT_S}/heartbeat.wav', h)

    # monster_roar: صوت منخفض ينحدر مع ضجيج
    n = int(2.2*SR); t = t_of(n)
    f = 110*np.exp(-t*0.8)+40
    ph = 2*np.pi*np.cumsum(f)/SR
    roar = (np.sign(np.sin(ph)) * 0.5 + np.sin(ph) * 0.5) * (0.5 + 0.5*np.sin(2*np.pi*6*t))
    roar += lp(rng.standard_normal(n), 0.1) * 0.8
    roar *= env_adsr(n, 0.05, 0.3, 0.6, 1.0)
    save(f'{OUT_S}/monster_roar.wav', roar)

    # rumble: ضوضاء منخفضة متضخّمة
    n = int(2.4*SR)
    r = lp(rng.standard_normal(n), 0.01) * 4 * env_adsr(n, 0.2, 0.5, 0.5, 1.2)
    save(f'{OUT_S}/rumble.wav', r)

    # magic: صعود متلألئ
    n = int(1.8*SR); t = t_of(n)
    f = 300*np.exp(t*1.4)
    sweep = np.sin(2*np.pi*np.cumsum(f)/SR) * 0.4
    shimmer = np.sin(2*np.pi*(f*2.01)*t/1) * 0.1 * np.sin(2*np.pi*12*t)
    save(f'{OUT_S}/magic.wav', (sweep+shimmer) * env_adsr(n, 0.1, 0.4, 0.5, 0.8))

    # horn: بوق دافئ
    n = int(1.6*SR); t = t_of(n)
    horn = (tone(220, n, 'saw')*0.6 + tone(221.5, n, 'square')*0.3) * lp(np.ones(n), 0.2)
    horn = lp(horn, 0.15) * env_adsr(n, 0.2, 0.2, 0.9, 0.5)
    save(f'{OUT_S}/horn.wav', horn)

    # coin: رنين نقود
    n = int(0.9*SR)
    c = np.zeros(n)
    add_at(c, tone(1800, int(0.3*SR), 'sine')*np.exp(-t_of(int(0.3*SR))*14), 0)
    add_at(c, tone(2400, int(0.5*SR), 'sine')*np.exp(-t_of(int(0.5*SR))*10)*0.8, int(0.1*SR))
    save(f'{OUT_S}/coin.wav', c)

    # clue: جرس خافت
    n = int(0.8*SR)
    save(f'{OUT_S}/clue.wav', (tone(660, n, 'sine')*0.5 + tone(990, n, 'sine')*0.25) * np.exp(-t_of(n)*5))

    # secret: ثلاث نغمات صاعدة
    n = int(1.6*SR); s = np.zeros(n)
    for i, nm in enumerate(['A','C#','E']):
        add_at(s, pluck(hz(nm, 6), 0.8, 0.35), int(i*0.2*SR))
    save(f'{OUT_S}/secret.wav', s)

    # click: نقرة قصيرة
    n = int(0.05*SR)
    save(f'{OUT_S}/click.wav', rng.standard_normal(n) * np.exp(-t_of(n)*150) * 0.6)

    # blip: نغمة قصيرة (تُشغّل مع الحروف)
    n = int(0.06*SR)
    save(f'{OUT_S}/blip.wav', tone(880, n, 'square') * np.exp(-t_of(n)*40) * 0.25)

    # ambient: رياح بعيدة (حلقة)
    n = int(12*SR)
    w = lp(rng.standard_normal(n), 0.004)
    w = w * (0.6 + 0.4*np.sin(2*np.pi*t_of(n)/12))
    save(f'{OUT_S}/wind_far.wav', make_loop(n/SR, [w*0.5]))

    # ambient: طقطقة نار (حلقة)
    n = int(10*SR); fire = lp(rng.standard_normal(n), 0.15) * 0.08
    for _ in range(260):
        p = int(rng.integers(0, n-400)); add_at(fire, noise_burst(12, rng.uniform(0.15, 0.4), 0.6), p)
    save(f'{OUT_S}/fire_crackle.wav', make_loop(n/SR, [fire]))

    # ambient: طيور الفجر (حلقة)
    n = int(12*SR); b = np.zeros(n)
    for _ in range(18):
        p = int(rng.integers(0, n-SR//2)); f0 = rng.uniform(2200, 3400); L = rng.uniform(0.08, 0.18)
        m = int(L*SR); tt = t_of(m)
        chirp = np.sin(2*np.pi*(f0 + 900*np.sin(np.pi*tt/L*3))*tt) * np.sin(np.pi*tt/L) * 0.12
        add_at(b, chirp, p)
    save(f'{OUT_S}/birds_dawn.wav', make_loop(n/SR, [b]))

    # ambient: قطرات ماء (حلقة)
    n = int(10*SR); d = np.zeros(n)
    for _ in range(14):
        p = int(rng.integers(0, n-SR)); f0 = rng.uniform(1100, 1800); m = int(0.35*SR); tt = t_of(m)
        drop = np.sin(2*np.pi*(f0 - 500*tt)*tt) * np.exp(-tt*16) * 0.35
        add_at(d, drop, p)
    save(f'{OUT_S}/water_drops.wav', make_loop(n/SR, [d]))

if __name__ == '__main__':
    music_set()
    sfx_set()
    print('done')
