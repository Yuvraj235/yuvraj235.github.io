import * as THREE from 'three';
import {rnd,ss,lerp,cloudTex,dotTex,track,tex} from './util.js';
export function makeCity(){
  const scene=new THREE.Scene(),U={n:{value:0},fog:{value:new THREE.Color()},time:{value:0}};
  const sky=new THREE.Mesh(new THREE.SphereGeometry(400,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:U,vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float n;varying vec3 d;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}void main(){float y=clamp(d.y*1.6+.05,0.,1.);vec3 day=mix(vec3(.85,.36,.13),vec3(.07,.12,.32),pow(y,.55));vec3 nt=mix(vec3(.08,.085,.2),vec3(.004,.008,.04),pow(y,.5));vec3 c=mix(day,nt,n);float s=length(d-normalize(vec3(-.5,.12,-1.)));c+=vec3(1.,.7,.35)*smoothstep(.09,.05,s)*(1.-n)*1.3+vec3(1.,.5,.2)*exp(-s*3.5)*(1.-n)*.7;vec3 q=floor(d*190.);c+=step(.9975,h(q))*n*y*.8;gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));scene.add(sky);
  const M=[],add=(x,y,z,w,h,d)=>M.push([x,y,z,w,h,d]);
  for(let i=-15;i<=15;i++)for(let j=-19;j<=6;j++){const x=i*13+(rnd()-.5)*2,z=j*13+(rnd()-.5)*2;if(i===0&&j>=0)continue;const far=Math.min(1,Math.hypot(i,j)/14);let h=9+rnd()*13+far*rnd()*26+(rnd()<.1?16:0);if(Math.abs(i)<=1&&j>=0)h=8+rnd()*7;if(i===0&&j===-1){h=19}const w=8.2+rnd()*2.4,d=8.2+rnd()*2.4;if(i===0&&j===-1){add(0,h/2,-6,12,h,11.9);continue}add(x,h/2,z,w,h,d);if(rnd()<.7)add(x+(rnd()-.5)*3,h+.9,z+(rnd()-.5)*3,2.4+rnd()*2,1.8,2.4+rnd()*2);if(rnd()<.5)add(x+(rnd()-.5)*5,h+2.2,z+(rnd()-.5)*5,.14,4.4,.14)}
  const bm=new THREE.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 w;varying vec3 nn;flat varying float id;void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);w=p.xyz;nn=normal;id=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*43758.5);gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform float n;uniform vec3 fog;varying vec3 w;varying vec3 nn;flat varying float id;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  void main(){vec3 base=mix(vec3(.62,.5,.4),vec3(.5,.52,.56),id);base*=.75+.35*h(floor(w.xy*.35)+floor(w.z*.35));vec3 sun=normalize(vec3(-.5,.42,.35));float dl=max(dot(nn,sun),0.);vec3 day=base*(vec3(.07,.085,.17)+vec3(.95,.44,.16)*dl);vec3 nt=base*(vec3(.034,.046,.13)+vec3(.05,.07,.17)*max(nn.y,0.)+vec3(1.,.5,.15)*.55*exp(-w.y*.3));vec3 c=mix(day,nt,n);
  if(abs(nn.y)<.5){vec2 q=vec2(abs(nn.x)>.5?w.z:w.x,w.y)/vec2(2.1,3.1)+id*7.;vec2 f=fract(q),i=floor(q);float win=step(.24,f.x)*step(f.x,.76)*step(.3,f.y)*step(f.y,.78);float bal=step(f.y,.1);c*=1.-bal*.28;float r=h(i+id*91.);float mull=step(.03,abs(f.x-.5));vec3 dark=mix(vec3(.06,.08,.14),vec3(.012,.018,.05),n);vec3 lit=mix(vec3(1.,.6,.22),vec3(.7,.82,1.),step(.86,h(i+3.)))*(.5+.7*h(i+9.));vec3 g=mix(dark,lit,step(.84,r)*n*mull);c=mix(c,g,win*step(1.,w.y));}
  float ds=length(cameraPosition-w);c=mix(c,fog,1.-exp(-ds*ds*.000055));gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});
  const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),bm,M.length),o=new THREE.Object3D();M.forEach((m,i)=>{o.position.set(m[0],m[1],m[2]);o.scale.set(m[3],m[4],m[5]);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;scene.add(im);
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(700,700),new THREE.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`uniform float n;uniform vec3 fog;varying vec3 w;void main(){vec2 q=abs(fract(w.xz/13.)-.5);float lamp=exp(-pow(length((fract(w.xz/vec2(13.,9.))-.5)*vec2(13.,9.)-vec2(6.,0.)),2.)*.05);vec3 c=mix(vec3(.09,.06,.06),vec3(.03,.025,.04)+vec3(1.,.52,.16)*(.16+lamp*.9),n);float ds=length(cameraPosition-w);c=mix(c,fog,1.-exp(-ds*ds*.000055));gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));gr.rotation.x=-Math.PI/2;scene.add(gr);
  // the one lit window
  const wt=tex(512,384,(g,w,h)=>{const q=g.createRadialGradient(w*.3,h*.35,10,w*.4,h*.5,w*.7);q.addColorStop(0,'#ffe3a6');q.addColorStop(1,'#d9832b');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='rgba(70,32,8,.75)';g.fillRect(60,280,330,14);g.fillRect(300,205,84,76);g.fillRect(130,190,7,92);g.beginPath();g.moveTo(100,205);g.lineTo(170,205);g.lineTo(150,160);g.lineTo(120,160);g.fill();g.fillStyle='#1b130f';for(const x of[0,w/2-9,w-18])g.fillRect(x,0,18,h);g.fillRect(0,0,w,16);g.fillRect(0,h-16,w,16)});
  const win=new THREE.Mesh(new THREE.PlaneGeometry(3,2.25),new THREE.MeshBasicMaterial({map:wt,toneMapped:false}));win.position.set(0,12.4,.06);scene.add(win);
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex(),color:'#ff9d3c',transparent:true,opacity:.4,blending:THREE.AdditiveBlending,depthWrite:false}));halo.position.set(0,12.4,.7);halo.scale.setScalar(9);scene.add(halo);
  const ct=cloudTex(),cl=[];for(let i=0;i<16;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:ct,transparent:true,depthWrite:false,rotation:rnd()*6}));m.position.set((rnd()-.5)*120,56+rnd()*26,20+rnd()*70);m.scale.setScalar(40+rnd()*40);scene.add(m);cl.push(m)}
  const day=new THREE.Color('#8a4a34').multiplyScalar(.8),nt=new THREE.Color('#0a0e28');
  const keys=[{t:4.6,p:[14,92,104],l:[0,20,0]},{t:5.5,p:[24,48,74],l:[0,12,-8]},{t:6.5,p:[10,25,44],l:[-2,14,-14]},{t:7.6,p:[-3,16,24],l:[0,12.5,0]},{t:8.6,p:[0,12.4,1.7],l:[0,12.4,0]}];
  return{scene,up:[0,1,0],pose:(t,o)=>track(keys,t,o),update(t,time){const n=ss(6.1,7.3,t);U.n.value=n;U.fog.value.copy(day).lerp(nt,n);halo.material.opacity=.42*n;win.material.color.setScalar(lerp(.35,1.05,n));for(const c of cl){c.material.opacity=(1-ss(5,5.8,t))*.9;c.material.color.set('#c98d78')}}}
}
