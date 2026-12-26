import * as THREE from 'three';
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const ss=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
export const lerp=(a,b,t)=>a+(b-a)*t;
let s=7;export const rnd=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
export function tex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
export const cloudTex=()=>tex(256,256,(g)=>{for(let i=0;i<46;i++){const a=rnd()*6.28,r=rnd()*62,x=128+Math.cos(a)*r*1.25,y=128+Math.sin(a)*r*.7,R=18+rnd()*40;const q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,'rgba(255,255,255,.16)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,256,256)}});
export const dotTex=()=>tex(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.25,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});
// pose list [{t,p,l,u?}] -> smooth camera pose
export function track(keys,t,out){let i=0;while(i<keys.length-2&&t>keys[i+1].t)i++;const a=keys[i],b=keys[i+1],k=ss(a.t,b.t,t);for(let j=0;j<3;j++){out.p[j]=lerp(a.p[j],b.p[j],k);out.l[j]=lerp(a.l[j],b.l[j],k)}return out}
