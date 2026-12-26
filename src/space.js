import * as THREE from 'three';
import {rnd,ss,clamp,cloudTex,dotTex,track} from './util.js';
export function makeSpace(img){
  const scene=new THREE.Scene();scene.background=new THREE.Color('#02040c');
  const dot=dotTex();
  // Earth, turned so Noida (28.5N 77.3E) faces +z
  const lat=28.5*Math.PI/180,lon=77.3*Math.PI/180;
  const map=new THREE.Texture(img);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=16;map.needsUpdate=true;
  const earth=new THREE.Group();
  const mat=new THREE.ShaderMaterial({uniforms:{m:{value:map}},vertexShader:`varying vec2 u;varying vec3 n;varying vec3 w;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform sampler2D m;varying vec2 u;varying vec3 n;varying vec3 w;void main(){vec3 c=texture2D(m,u).rgb;float l=dot(c,vec3(.3,.5,.2));vec3 land=mix(vec3(.002,.006,.03),vec3(.03,.09,.36),smoothstep(.02,.1,l));vec3 lights=mix(vec3(.4,.6,1.),vec3(1.,.88,.68),smoothstep(.16,.6,l))*pow(smoothstep(.1,.5,l),1.15)*1.9;float f=pow(1.-max(dot(normalize(cameraPosition-w),n),0.),3.);gl_FragColor=vec4(land+lights+vec3(.04,.11,.42)*f,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});
  earth.add(new THREE.Mesh(new THREE.SphereGeometry(1,160,96),mat));
  // crisp city lights sampled from the photo, dense around India
  const W=2048,H=1024,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,W,H);const d=g.getImageData(0,0,W,H).data,pos=[],col=[];
  for(let y=200;y<720;y++)for(let x=900;x<2000;x++){const i=(y*W+x)*4,l=(d[i]+d[i+1]+d[i+2])/765;const lo=x/W*360-180,la=90-y/H*180,near=lo>62&&lo<98&&la>5&&la<40;if(l<(near?.125:.3))continue;let n=near?Math.min(3.5,(l-.115)*15):l*.6;for(;n>0;n--){if(rnd()>n)continue;const a=(la+(rnd()-.5)*.26)*Math.PI/180,o=(lo+(rnd()-.5)*.26)*Math.PI/180,r=1.0006;pos.push(r*Math.cos(a)*Math.cos(o),r*Math.sin(a),-r*Math.cos(a)*Math.sin(o));const b=.35+rnd()*.65,warm=rnd()<.35;col.push(b,(warm?.8:.9)*b,(warm?.5:1)*b)}}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));lg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  earth.add(new THREE.Points(lg,new THREE.PointsMaterial({size:.0056,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.85})));
  earth.rotation.set(lat,0,0);const inner=new THREE.Group();while(earth.children.length)inner.add(earth.children[0]);inner.rotation.y=-lon-Math.PI/2;earth.add(inner);scene.add(earth);
  // atmosphere
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.035,96,64),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`varying vec3 n;varying vec3 w;void main(){n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`varying vec3 n;varying vec3 w;void main(){float f=max(dot(normalize(w-cameraPosition),n),0.);gl_FragColor=vec4(vec3(.16,.36,1.)*pow(f*2.6,2.2)*.8,1.);}`})));
  // stars and a spiral galaxy far above
  const sp=[],sc=[];for(let i=0;i<5200;i++){const z=rnd()*2-1,a=rnd()*6.28,r=Math.sqrt(1-z*z),R=22;sp.push(r*Math.cos(a)*R,r*Math.sin(a)*R,z*R);const b=.2+Math.pow(rnd(),4)*.8;sc.push(b,b,b*1.08)}
  const stars=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({size:.085,map:dot,vertexColors:true,transparent:true,depthWrite:false}));stars.geometry.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));stars.geometry.setAttribute('color',new THREE.Float32BufferAttribute(sc,3));scene.add(stars);
  const gp=[],gc=[];for(let i=0;i<9000;i++){const r=Math.pow(rnd(),1.6)*3,a=r*2.3+(i%3)*2.094+(rnd()-.5)*.7,b=1-r/3.4;gp.push(Math.cos(a)*r,(rnd()-.5)*.28*b,Math.sin(a)*r);gc.push(b,b*.86,b*(.62+r*.12))}
  const gal=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({size:.034,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.34}));gal.geometry.setAttribute('position',new THREE.Float32BufferAttribute(gp,3));gal.geometry.setAttribute('color',new THREE.Float32BufferAttribute(gc,3));gal.position.set(1.2,15,-3.2);gal.rotation.set(1.1,0,.5);scene.add(gal);
  // clouds for the dive
  const ct=cloudTex(),clouds=[];for(let i=0;i<26;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:ct,color:'#8fa6dc',transparent:true,opacity:0,depthWrite:false,rotation:rnd()*6}));m.position.set((rnd()-.5)*.34,-.1+(rnd()-.5)*.26,1.012+rnd()*.075);m.scale.setScalar(.05+rnd()*.09);m.userData.o=.5+rnd()*.5;scene.add(m);clouds.push(m)}
  // title particles live in camera space
  const tg=new THREE.BufferGeometry(),tm=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{f:{value:0},o:{value:0},t:{value:0},s:{value:1},a:{value:1}},vertexShader:`attribute vec3 from;attribute float r;uniform float f,o,t,s;varying float v;void main(){float k=clamp((f-r*.35)/.65,0.,1.);k=k*k*(3.-2.*k);vec3 q=from;float an=(1.-k)*2.4;q.xy=mat2(cos(an),-sin(an),sin(an),cos(an))*q.xy;vec3 p=mix(q,position,k);p.y+=sin(t*1.4+r*40.)*.0016;p+=normalize(from)*o*(.25+r*1.3);p.y+=o*r*.5;v=(.45+.55*fract(r*17.))*(1.-smoothstep(.35,1.,o));gl_Position=projectionMatrix*vec4(p,1.);gl_PointSize=s*(1.1+fract(r*31.)*1.3)*(1.+(1.-k)*.8);}`,fragmentShader:`uniform float a;varying float v;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(mix(vec3(1.,.86,.62),vec3(1.),.6),v*a);}`});
  const title=new THREE.Points(tg,tm);title.frustumCulled=false;title.renderOrder=9;scene.add(title);
  function setTitle(el,cam,vw,vh,ratio){const r=el.getBoundingClientRect(),st=getComputedStyle(el),c=document.createElement('canvas');c.width=vw;c.height=vh;const x=c.getContext('2d',{willReadFrequently:true});x.font=`800 ${st.fontSize} Jakarta`;if('letterSpacing'in x)x.letterSpacing=st.letterSpacing;x.fillStyle='#fff';const m=x.measureText('YUVRAJ.');const lh=parseFloat(st.lineHeight)||r.height;const asc=m.fontBoundingBoxAscent,des=m.fontBoundingBoxDescent;const top=el.offsetTopStage;x.fillText('YUVRAJ.',r.left,top+(r.height-(asc+des))/2+asc);
    const px=x.getImageData(0,0,vw,vh).data,pts=[];for(let y=0;y<vh;y+=2)for(let q=0;q<vw;q+=2)if(px[(y*vw+q)*4+3]>120)pts.push([q,y]);const n=Math.min(vw<900?9000:26000,pts.length*3);const P=[],F=[],R=[],hh=Math.tan(cam.fov*Math.PI/360),hw=hh*cam.aspect,ytop=top+r.height*.45;
    for(let i=0;i<n;i++){let a=pts[Math.floor(rnd()*pts.length)];if(a[1]<ytop&&rnd()<.6)a=pts[Math.floor(rnd()*pts.length)];P.push(((a[0]+rnd()*2)/vw*2-1)*hw,(1-(a[1]+rnd()*2)/vh*2)*hh,-1);const rr=Math.pow(rnd(),.6)*1.1,an=rr*4+(i%2)*3.14+(rnd()-.5)*.8;F.push(Math.cos(an)*rr*hw,Math.sin(an)*rr*hh*1.1,-1+(rnd()-.5)*.6);R.push(rnd())}
    tg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));tg.setAttribute('from',new THREE.Float32BufferAttribute(F,3));tg.setAttribute('r',new THREE.Float32BufferAttribute(R,1));tm.uniforms.s.value=ratio}
  const keys=[{t:0,p:[0,-.15,1.45],l:[0,.34,.9]},{t:.35,p:[0,-.16,1.46],l:[0,.34,.91]},{t:1.15,p:[.04,-.75,1.5],l:[.04,.21,1.2]},{t:2.9,p:[-.05,-.8,1.54],l:[-.05,.16,1.25]},{t:4.6,p:[0,-.085,1.075],l:[0,.03,1]}];
  return{scene,up:[0,.7,.7],pose:(t,o)=>track(keys,t,o),setTitle,
    update(t,time,form){tm.uniforms.f.value=form;tm.uniforms.o.value=ss(.12,1,t);tm.uniforms.t.value=time;title.visible=t<1.05;gal.rotation.y=time*.03;const k=ss(3.3,4.4,t);for(const c of clouds)c.material.opacity=k*c.userData.o;}}
}
