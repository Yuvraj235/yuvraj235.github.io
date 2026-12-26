import * as THREE from 'three';
import {clamp,ss} from './util.js';
import {makeSpace} from './space.js';import {makeCity} from './city.js';import {makeRoom} from './room.js';
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const STOPS={experience:['Experience','Four countries, one desk. Follow the lines on the globe.','See where I\'ve worked'],flagship:['Projects','Six AI agents review one case together. 99.53% test accuracy.','Open the project'],healthcare:['Healthcare','Helping doctors see disease earlier, with AI that shows its reasoning.','What I\'ve built'],law:['Law','Ask about Indian criminal law, get an answer from the actual text.','Meet Lex-Indic-Legal'],industry:['Manufacturing','Metal defects caught in under 50 milliseconds.','See the numbers'],defense:['Defense','AI that makes drones more accurate. Published with IEEE.','About the paper'],voice:['Business','Social content made end to end, with Syrian Arabic voiceovers.','What I built'],research:['Research','Two IEEE papers, a registered design and three awards.','Open the research'],skills:['Skills','What I know about AI, one book at a time.','Browse the shelf'],contact:['Let\'s talk','The line is open for remote AI roles, anywhere in the world.','Get in touch']};
// ---- panels, copy, card, clock (work without 3D)
const panel=$('#panel'),pbody=$('#pbody');
function openPanel(id){const a=$(`#panels [data-id="${id}"]`);if(!a)return;pbody.innerHTML=a.innerHTML;$('h2',pbody).id='ptitle';panel.showModal();panel.scrollTop=0}
$('.x').onclick=()=>panel.close();panel.addEventListener('click',e=>{if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)panel.close()});
document.addEventListener('click',e=>{const p=e.target.closest('[data-panel]');if(p)openPanel(p.dataset.panel);if(e.target.closest('[data-copy]')){const m=$('[data-copied]',pbody),bad=()=>m.textContent='Copying is blocked here. Select the address instead.';try{navigator.clipboard.writeText('ps9359490@gmail.com').then(()=>m.textContent='Email copied',bad)}catch{bad()}}});
$('#card').onclick=e=>e.currentTarget.classList.toggle('flip');
const tick=()=>$('#time').textContent=new Date().toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'});tick();setInterval(tick,2e4);$('#yr').textContent=new Date().getFullYear();
// ---- sound: a soft generated pad, off until asked for
let ac,gain;$('#sound').onclick=e=>{const b=e.currentTarget,on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Turn sound off':'Turn sound on');if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();gain=ac.createGain();gain.gain.value=0;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=620;f.connect(gain);gain.connect(ac.destination);[110,164.8,220,277.2,329.6].forEach((h,i)=>{const o=ac.createOscillator(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();o.type=i%2?'sine':'triangle';o.frequency.value=h;o.detune.value=i*3-6;g.gain.value=.13;l.frequency.value=.05+i*.027;lg.gain.value=.08;l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(f);o.start();l.start()})}ac.resume();gain.gain.setTargetAtTime(on?.2:0,ac.currentTime,.6)};

const loader=$('#loader'),num=$('b',loader),ring=$('.p',loader);const prog=v=>{num.textContent=String(Math.round(v)).padStart(3,'0');ring.style.strokeDasharray=`${v} 100`};
function noGL(){document.documentElement.classList.add('nogl');$$('[data-go]').forEach(b=>b.addEventListener('click',()=>{if(STOPS[b.dataset.go])openPanel(b.dataset.go)}))}
(async()=>{
  const canvas=$('#gl');let R;
  try{R=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch{return noGL()}
  if(!R.getContext())return noGL();
  const small=Math.min(innerWidth,innerHeight)<700;
  const ORDER=Object.keys(STOPS),END=10.35+ORDER.length,journey=$('#journey'),stage=$('#stage');journey.style.height=`${(END+1)*88}vh`;
  R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  prog(5);const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src='assets/earth-night.jpg'}).catch(()=>{const c=document.createElement('canvas');c.width=2;c.height=1;return c});prog(35);
  await document.fonts.load('800 100px Jakarta','YUVRAJ.').catch(()=>{});const nap=()=>new Promise(r=>setTimeout(r,16));
  const space=makeSpace(img);prog(60);await nap();const city=makeCity();prog(78);await nap();const room=makeRoom(R,small,img);prog(92);await nap();
  const cam=new THREE.PerspectiveCamera(45,1,.01,900),title=$('#title');let vw,vh,ratio=Math.min(devicePixelRatio||1,small?1.5:1.75);
  function size(force){const w=stage.clientWidth,h=stage.clientHeight;if(!force&&w===vw&&Math.abs(h-vh)<2)return;const nw=w!==vw;vw=w;vh=h;R.setPixelRatio(ratio);R.setSize(w,h,false);cam.aspect=w/h;const need=2*Math.atan(Math.tan(.42)/cam.aspect)*180/Math.PI;cam.fov=clamp(Math.max(45,need),45,70);cam.updateProjectionMatrix();const s=stage.getBoundingClientRect().top;title.offsetTopStage=title.getBoundingClientRect().top-s;if(nw||force)space.setTitle(title,cam,w,h,ratio)}
  size(true);addEventListener('resize',()=>size());
  for(const s of[space,city,room])R.compile(s.scene,cam);prog(100);await nap();
  // hotspots
  const spots=$('#spots'),sp=ORDER.map(k=>{const b=document.createElement('button');b.className='spot';b.innerHTML=`<span>${STOPS[k][0]}</span>`;b.onclick=()=>go(k);spots.append(b);return[b,new THREE.Vector3(...room.stops[k].s)]});
  // timeline
  const AT={name:0,room:9.4};ORDER.forEach((k,i)=>AT[k]=10.55+i);
  const raw=()=>{const r=journey.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))*END};
  const beats={name:[-1,-.5,.15,.6],why:[.95,1.25,2.75,3.1],dive:[3.15,3.5,4.1,4.45],from:[4.95,5.2,5.6,5.85],day:[5.95,6.15,6.6,6.85],night:[7,7.2,7.8,8.1],room:[8.95,9.15,9.65,9.9]};
  const els=$$('[data-beat]').map(e=>[e,beats[e.dataset.beat]]),lis=$$('#fields li'),line=$('#stars polyline'),veil=$('#veil'),stop=$('#stop'),sh=$('h2',stop),spara=$('p',stop),sbtn=$('#open'),navs=$$('nav [data-go]'),cord=$('#cord'),skip=$('#skiproom'),hint=$('#hint');
  const show=(e,o)=>{e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden'};
  let T=raw(),cur=null,form=reduce||T>.5?1:0,flash=0,curStop='',pend=null;const pose={p:[0,0,0],l:[0,0,0]},P=new THREE.Vector3(),L=new THREE.Vector3(),q=new THREE.Vector3(),mouse=[0,0],mm=[0,0];
  function go(k){if(panel.open)panel.close();const t=AT[k]??0,r=journey.getBoundingClientRect(),y=scrollY+r.top+t/END*(r.height-innerHeight),far=!(T>8.7&&t>8.7);if(far&&Math.abs(T-t)>1.2){pend=()=>{scrollTo({top:y,behavior:'instant'});T=t;cur=null}}else{const past=r.bottom<innerHeight;scrollTo({top:y,behavior:'instant'});if(past){T=t}else jump=t}}
  let jump=null;
  document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){e.preventDefault();go(b.dataset.go)}});
  sbtn.onclick=()=>openPanel(curStop);cord.onclick=()=>{cord.classList.add('pull');setTimeout(()=>cord.classList.remove('pull'),160);room.toggle()};
  addEventListener('pointermove',e=>{mouse[0]=e.clientX/innerWidth*2-1;mouse[1]=e.clientY/innerHeight*2-1},{passive:true});
  let last=performance.now(),time=0,slow=0,frames=0;
  function frame(now){
    const dt=Math.min(.1,(now-last)/1000);last=now;time+=reduce?0:dt;size();
    const g=raw(),kk=reduce?1:1-Math.exp(-dt*6);
    if(jump!==null){T=jump;jump=null}else T+=(g-T)*kk; if(Math.abs(g-T)<.0004)T=g;
    if(pend){flash=Math.min(1,flash+dt*5);if(flash>=1){pend();pend=null}}else flash=Math.max(0,flash-dt*2.2);
    const S=T<4.6?space:T<8.6?city:room,cut=cur!==S;cur=S;S.pose(T,pose);
    // direct jumps inside the room glide in camera space
    const c=reduce||cut?1:1-Math.exp(-dt*(S===room?4.2:14));P.lerp(q.set(...pose.p),c);L.lerp(q.set(...pose.l),c);
    if(form<1&&started)form=Math.min(1,form+dt/2.4);
    mm[0]+=(mouse[0]-mm[0])*.05;mm[1]+=(mouse[1]-mm[1])*.05;const amp=reduce?0:(S===space?.02:S===city?.5*(1-ss(7.6,8.4,T)):.045);
    cam.position.set(P.x+mm[0]*amp,P.y-mm[1]*amp*.6,P.z);cam.up.set(...S.up);cam.lookAt(L);
    const vis=journey.getBoundingClientRect().bottom>0;
    if(vis){S.update(T,time,S===space?form:dt);R.render(S.scene,cam)}
    // veil between worlds
    const v1=ss(4.25,4.58,T)*(1-ss(4.62,5.05,T)),v2=ss(8.25,8.58,T)*(1-ss(8.62,9.05,T));veil.style.background=flash>0?'#050816':v2>0?'#f0a54a':'#8094c6';veil.style.opacity=Math.max(v1,v2,flash);
    // words
    title.style.opacity=ss(.8,1,form)*(1-ss(.1,.42,T));
    for(const[e,b]of els)show(e,(e.dataset.beat==='name'?ss(.7,1,form):ss(b[0],b[1],T))*(1-ss(b[2],b[3],T)));
    const w=clamp((T-1.15)/1.1)*4;line.parentNode.style.clipPath=`inset(0 ${100-(8+w/4*77)}% 0 0)`;lis.forEach((l,i)=>l.style.opacity=ss(i-.25,i+.12,w));
    // current stop
    const i=Math.round(T-10.55),d=Math.abs(T-10.55-i),inr=i>=0&&i<ORDER.length&&T>9.95,o=inr?1-ss(.27,.42,d):0;if(inr&&ORDER[i]!==curStop&&o<.5||inr&&!curStop||inr&&o>0&&ORDER[i]!==curStop){curStop=ORDER[i];const s=STOPS[curStop];sh.textContent=s[0];spara.textContent=s[1];sbtn.textContent=s[2]}
    show(stop,vis?o:0);stop.inert=o<.5;
    const act=o>.3?curStop:'',grp={law:'healthcare',industry:'healthcare',defense:'healthcare',voice:'healthcare'}[act]||act;navs.forEach(n=>n.classList.toggle('on',n.dataset.go===grp));
    const wide=T>9.1&&T<9.85||T>END-.2;spots.classList.toggle('show',wide);if(wide)for(const[b,v]of sp){q.copy(v).project(cam);b.style.transform=`translate(${(q.x*.5+.5)*vw}px,${(-q.y*.5+.5)*vh}px)`;b.style.display=Math.abs(q.x)<.97?'':'none'}
    cord.classList.toggle('show',T>9&&vis&&journey.getBoundingClientRect().bottom>innerHeight*.6);skip.style.opacity=T<8.4?1:0;skip.style.pointerEvents=T<8.4?'auto':'none';hint.style.opacity=form>=1&&T<.2?1:0;
    // drop resolution on slow devices
    if(vis&&started&&++frames>40){slow=slow*.95+dt*.05;if(slow>.034&&ratio>.8&&frames>120){ratio=Math.max(.8,ratio*.8);frames=0;R.setPixelRatio(ratio);R.setSize(vw,vh,false);slow=0}}
    if(!window.__hold)requestAnimationFrame(frame)
  }
  let started=false;window.__site={frame,set(t){T=t;cur=null},R};
  requestAnimationFrame(t=>{last=t;frame(t);setTimeout(()=>{loader.classList.add('done');started=true},reduce?0:350)});
})().catch(e=>{console.error(e);noGL()});
