#!/usr/bin/env python3
"""Make test/index.html: the built game with three.js loaded locally and a window.__T test hook."""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
s = s.replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>', '<script src="three.min.js"></script>')
hook = ("window.__T = { anim: (sec) => { for (let k = 0; k < sec * 20; k++){ update(.05); for (const a of ANIM) a(.05); } }, G, "
        "setPos: (x, z, y, p, f) => { px = x; pz = z; yaw = y; pitch = p || 0; feetY = f !== undefined ? f : floorH(x, z); camY = feetY + 1.62; }, ev: s => eval(s) };\n")
i = s.index('\nloop();'); s = s[:i + 1] + hook + s[i + 1:]
os.makedirs(os.path.join(ROOT, 'test'), exist_ok=True)
open(os.path.join(ROOT, 'test', 'index.html'), 'w', encoding='utf-8').write(s)
import shutil; shutil.copy(os.path.join(ROOT, 'tools', 'three.min.js'), os.path.join(ROOT, 'test', 'three.min.js'))
print('wrote test/index.html')
