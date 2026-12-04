#!/usr/bin/env python3
"""Look for pieces that hang in the air at the forts. Needs test/index.html (run tools/make_test_page.py) and, optionally, CHROME_PATH.
Every merged mesh is split into its loose pieces; a piece is reported if no chain of touching pieces joins it to the ground."""
import asyncio, os
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = r'''(()=>{ const out=[], v=new THREE.Vector3();
const sites=[...DEF.redoubts.map(r=>[r.name,r.x,r.z,24]),['Wolf',WN.x,WN.z,52],['French',FRC.x,FRC.z,50],['Poles',PLC.x,PLC.z,66],['Headquarters',WW.CX,-208,46]];
for(const [name,X,Z,R0] of sites){ const pcs=[];
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||!o.geometry||!o.geometry.attributes.position||o.material===M.snow) return; if(o.parent!==scene&&o.parent.parent!==scene&&!o.parent.parent) return;
  const p=o.geometry.attributes.position, ix=o.geometry.index, n=p.count; if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere(); const bs=o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld); if(Math.hypot(bs.center.x-X,bs.center.z-Z)>bs.radius+R0) return;
  const P=new Int32Array(n).map((_,i)=>i), f=i=>{while(P[i]!==i){P[i]=P[P[i]];i=P[i];}return i;}, key=new Map(), W=new Float32Array(n*3);
  for(let i=0;i<n;i++){ v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld); W[i*3]=v.x;W[i*3+1]=v.y;W[i*3+2]=v.z; const k=Math.round(v.x*500)+','+Math.round(v.y*500)+','+Math.round(v.z*500); if(key.has(k)) P[f(i)]=f(key.get(k)); else key.set(k,i); }
  const T=ix?ix.count:n, a=j=>ix?ix.getX(j):j; for(let j=0;j<T;j+=3){ P[f(a(j))]=f(a(j+1)); P[f(a(j+1))]=f(a(j+2)); }
  const C=new Map(); for(let i=0;i<n;i++){ const r=f(i); let c=C.get(r); if(!c) C.set(r,c={b:[1e9,-1e9,1e9,-1e9,1e9,-1e9],g:false,m:o}); const x=W[i*3],y=W[i*3+1],z=W[i*3+2],b=c.b; b[0]=Math.min(b[0],x);b[1]=Math.max(b[1],x);b[2]=Math.min(b[2],y);b[3]=Math.max(b[3],y);b[4]=Math.min(b[4],z);b[5]=Math.max(b[5],z); if(y<=floorH(x,z)+.05) c.g=true; }
  for(const c of C.values()){ const b=c.b; if(Math.hypot((b[0]+b[1])/2-X,(b[4]+b[5])/2-Z)<R0) pcs.push(c); } });
 const q=pcs.filter(c=>c.g); q.forEach(c=>c.s=true); const e=.03; const hit=(a,b)=>a[0]<=b[1]+e&&a[1]>=b[0]-e&&a[2]<=b[3]+e&&a[3]>=b[2]-e&&a[4]<=b[5]+e&&a[5]>=b[4]-e;
 while(q.length){ const c=q.pop(); for(const d of pcs) if(!d.s&&hit(c.b,d.b)){ d.s=true; q.push(d); } }
 const bad=pcs.filter(c=>!c.s); out.push(name+': '+pcs.length+' pieces, '+bad.length+' hanging');
 for(const c of bad.slice(0,14)) { const b=c.b,x=(b[0]+b[1])/2,z=(b[4]+b[5])/2; out.push('   at '+(x-X).toFixed(1)+','+(z-Z).toFixed(1)+'  size '+[b[1]-b[0],b[3]-b[2],b[5]-b[4]].map(k=>k.toFixed(2))+'  '+(b[2]-floorH(x,z)).toFixed(2)+' m up, colour '+(c.m.material.color?c.m.material.color.getHexString():'?')); } }
/* men and barrels, against the drawn walls */
const rc=new THREE.Raycaster(), down=new THREE.Vector3(0,-1,0), gap=(x,y,z,ms)=>{ rc.set(new THREE.Vector3(x,y+.6,z),down); const h=rc.intersectObjects(ms,false)[0]; return h?+(y-h.point.y).toFixed(3):null; };
const earth=[]; scene.traverse(o=>{ if(o.isMesh&&!o.isInstancedMesh&&!FRC.segs.some(s=>s.mesh===o)&&(o.material===EARTHM||(o.material.map===EARTHM.map&&o.material.color.equals(EARTHM.color)))) earth.push(o); }); const worst=(l)=>{ const g=l.filter(x=>x!==null); return l.length+' checked, '+(l.length-g.length)+' with nothing beneath, worst gap '+Math.max(...g.map(Math.abs)).toFixed(3)+' m'; };
out.push('sentries on redoubt walls: '+worst(POST.men.filter(m=>m.kind==='wall').map(m=>gap(m.q.x,m.q.y,m.q.z,earth))));
const fw=FRC.segs.filter(s=>!s.gate).map(s=>s.mesh); out.push('French on the rampart: '+worst(GARR.french.men.filter(m=>m.kind==='wall'&&!(Math.abs(Math.atan2(Math.sin(Math.atan2(m.z-FRC.z,m.x-FRC.x)-FRC.gateA),Math.cos(Math.atan2(m.z-FRC.z,m.x-FRC.x)-FRC.gateA)))<.26)).map(m=>gap(m.x,m.y,m.z,fw))));
out.push('outlaws on the walkway: '+worst(WN.men.filter(m=>m.kind==='wall').map(m=>gap(m.x,m.y,m.z,WN.segs.map(s=>s.walk)))));
return out.join('\n'); })()'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME_PATH'), args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'])
        g = await b.new_page(); g.on('pageerror', lambda e: print('ERR', e))
        await g.goto('file://' + ROOT + '/test/index.html'); await g.wait_for_function("typeof window.__T==='object'", timeout=90000)
        print(await g.evaluate('c=>__T.ev(c)', JS)); await b.close()
asyncio.run(main())
