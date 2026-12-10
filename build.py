#!/usr/bin/env python3
"""Build index.html from src/base.html + src/patches.py + src/parts/*.js.  Run:  python3 build.py"""
import os
ROOT = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(ROOT, 'src')
s=open(os.path.join(SRC, 'base.html'), encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert a in s, a[:80]
    s=s.replace(a,b,cnt)
a=s.index('// belvedere\n{'); b=s.index('// chimneys and their smoke'); s=s[:a]+s[b:]
rep("function forbidden(x, z){\n","function forbidden(x, z){\n  if (x > 58 && x < 104 && z > -46 && z < 18) return true; if (x > -470 && x < -130 && z > -470 && z < -118) return true; if (x > -215 && x < -86 && z > -96 && z < 30) return true;\n")
rep("const GATES_W = [[18, 28], [57, 63]]","const GATES_W = [[-9, -3], [18, 28], [57, 63]]")
rep("  ['The Militia Cantonment', null],","  ['The Mine and the Valley', null], ['The Pithead', 100, -6, yawTo(-1, 0)], ['The Great Chamber, under the House', 20, -6, yawTo(-1, 0), -14], ['The Coal Level', -66, -3, yawTo(-1, 0), -26], ['The Deep Cavern', -124, -3, yawTo(-1, 0), -40], ['The Ugra Valley', -175, -165, yawTo(-1, -1)], ['The Burned Farm (rebel hill)', -300, -362, yawTo(0, -1)],\n  ['The Militia Cantonment', null],")
rep("const MAPLABELS = [","const MAPLABELS = [['Pithead', 88, -38], ['Ugra River', -300, -318], ['Ford', -330, -290], ['Bridge', -228, -290], ['Burned farm', -300, -405], ['New quarter', 130, 198], ")
rep("  { name: 'The Fallow', r: [-30, 222, 135, 330], crop: 'resting this year, and being manured by the sledge-load all winter' },",
"  { name: 'The Fallow', r: [-30, 35, 236, 330], crop: 'resting this year, and being manured by the sledge-load all winter' },\n  { name: 'The Fallow', r: [35, 222, 238, 330], crop: 'resting this year, and being manured by the sledge-load all winter' },")
i=s.index("['The Fallow', 60, 140"); j=s.index("]",s.index("yawTo",i))+1; s=s[:j]+", ['The New Quarter', 112, 185, yawTo(1, 0)]"+s[j:]
exec(open(os.path.join(SRC, 'patches.py'), encoding='utf-8').read())
PARTS=['crowd','terrain','mine','glue5','house2','village5','army2','battle','outlaw','grounds','defenses','factions','fortress','ui8','outposts','map9','time','fate','warworks','campaign','work','combat','escort','captive','armoury','acts','street','drill','tactics','school','host','country','nature','estate','camps','towns','church2','family','prison','spies','guns','hospital','taverns','resist','conquest','raid','sapper','billet','terror','market','town','city','wilds','vice','dining','garden','garrison','hamlets','pokrov','dress','play','fieldarms','sa80','weather','weathering','waters','grade','thin','relief']
ins=''.join(open(os.path.join(SRC, 'parts', p + '.js'), encoding='utf-8').read()+'\n' for p in PARTS)
mk='/* ------------------------------------------------------------------ simulation */'
rep(mk, ins+mk)
exec(open(os.path.join(SRC, 'story.py'), encoding='utf-8').read())
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(s)
print('built index.html,', len(s), 'bytes')
