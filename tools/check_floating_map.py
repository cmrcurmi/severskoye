#!/usr/bin/env python3
"""Look over the whole map for pieces that hang in the air. Needs test/index.html (run tools/make_test_page.py); set CHROME_PATH to use an installed Chrome.
Every mesh is split into its loose pieces. A piece passes if a chain of touching pieces joins it to the ground or to a floor (SURF)."""
import asyncio, sys
from playwright.async_api import async_playwright
from _browser import PAGE, launch_args
JS = r'''(()=>{ const v=new THREE.Vector3(), pcs=[]; scene.updateMatrixWorld(true); const skip=new Set([sky,GROUND,WORLD.mesh,FRREG.mesh,PLREG.mesh,WN.mesh,BFLD.mesh,...BFLD.hills]);
 const vis=o=>{ for(let p=o;p;p=p.parent){ if(p===camera) return false; if(!p.visible&&!p.userData.merged&&p!==o&&p.parent!==scene) return false; /* what is hidden only because it is far away is looked at too */ } return true; };
 scene.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||skip.has(o)||!vis(o)||!o.geometry.attributes.position) return; const p=o.geometry.attributes.position, ix=o.geometry.index, n=p.count; if(n>400000) return;
  const P=new Int32Array(n).map((_,i)=>i), f=i=>{while(P[i]!==i){P[i]=P[P[i]];i=P[i];}return i;}, key=new Map(), W=new Float32Array(n*3);
  for(let i=0;i<n;i++){ v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld); W[i*3]=v.x;W[i*3+1]=v.y;W[i*3+2]=v.z; const k=Math.round(v.x*250)+','+Math.round(v.y*250)+','+Math.round(v.z*250); if(key.has(k)) P[f(i)]=f(key.get(k)); else key.set(k,i); }
  const T=ix?ix.count:n, a=j=>ix?ix.getX(j):j; for(let j=0;j<T;j+=3){ P[f(a(j))]=f(a(j+1)); P[f(a(j+1))]=f(a(j+2)); }
  const C=new Map(); for(let i=0;i<n;i++){ const r=f(i); let c=C.get(r); if(!c) C.set(r,c={b:[1e9,-1e9,1e9,-1e9,1e9,-1e9],m:o}); const x=W[i*3],y=W[i*3+1],z=W[i*3+2],b=c.b; b[0]=Math.min(b[0],x);b[1]=Math.max(b[1],x);b[2]=Math.min(b[2],y);b[3]=Math.max(b[3],y);b[4]=Math.min(b[4],z);b[5]=Math.max(b[5],z); }
  pcs.push(...C.values()); });
 for(const c of pcs){ const b=c.b, mx=(b[0]+b[1])/2, mz=(b[4]+b[5])/2; let g=-1e9; for(const [x,z] of [[mx,mz],[b[0],b[4]],[b[1],b[5]],[b[0],b[5]],[b[1],b[4]]]) g=Math.max(g,floorH(x,z)); c.s=b[2]<=g+.07; }
 const S=3, H=new Map(), e=.15; pcs.forEach((c,i)=>{ c.i=i; const b=c.b; if(b[1]-b[0]>150||b[5]-b[4]>150){ c.big=true; return; } for(let x=Math.floor((b[0]-e)/S);x<=Math.floor((b[1]+e)/S);x++) for(let z=Math.floor((b[4]-e)/S);z<=Math.floor((b[5]+e)/S);z++){ const k=x*8192+z; let a=H.get(k); if(!a) H.set(k,a=[]); a.push(c); } });
 const hit=(a,b)=>a[0]<=b[1]+e&&a[1]>=b[0]-e&&a[2]<=b[3]+e&&a[3]>=b[2]-e&&a[4]<=b[5]+e&&a[5]>=b[4]-e, q=pcs.filter(c=>c.s&&!c.big);
 while(q.length){ const b=q.pop().b; for(let x=Math.floor((b[0]-e)/S);x<=Math.floor((b[1]+e)/S);x++) for(let z=Math.floor((b[4]-e)/S);z<=Math.floor((b[5]+e)/S);z++){ const a=H.get(x*8192+z); if(a) for(const d of a) if(!d.s&&hit(b,d.b)){ d.s=true; q.push(d); } } }
 const bad=pcs.filter(c=>!c.s&&!c.big), G={}; for(const c of bad){ const b=c.b, k=Math.round((b[0]+b[1])/12)*6+','+Math.round((b[4]+b[5])/12)*6; const g=G[k]=G[k]||{n:0,ex:[]}; g.n++; if(g.ex.length<3) g.ex.push(`y ${b[2].toFixed(2)}..${b[3].toFixed(2)} size ${(b[1]-b[0]).toFixed(2)}x${(b[5]-b[4]).toFixed(2)} #${c.m.material.color?c.m.material.color.getHexString():'?'}`); }
 return pcs.length+' pieces, '+bad.length+' unsupported\n'+Object.entries(G).sort((a,b)=>b[1].n-a[1].n).slice(0,160).map(([k,g])=>'('+k+') '+g.n+': '+g.ex.join(' | ')).join('\n'); })()'''
async def main():
    async with async_playwright() as p:
        opt = launch_args()
        if sys.platform == 'darwin': opt['args'] = ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist']
        b = await p.chromium.launch(**opt); pg = await b.new_page(viewport={'width': 800, 'height': 500}); await pg.goto(PAGE)
        await pg.wait_for_function("typeof window.__T === 'object'", timeout=120000); await pg.evaluate("document.getElementById('enter').click()")
        print(await pg.evaluate('s => __T.ev(s)', JS)); await b.close()
asyncio.run(main())
