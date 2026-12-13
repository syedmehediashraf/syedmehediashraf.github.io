// 3D visual layer v2: Three.js background + section-level 3D.
// Per section: rotate-in on scroll, floating CSS-3D shapes, card perspective
// tilt with mouse glare, layered translateZ depth, chip flip hover.
// Content untouched. Mobile touch-safe, reduced-motion off, WebGL fallback.
(function(){
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=matchMedia('(pointer:fine)').matches;
var css=document.createElement('style');
css.textContent='body{overflow-x:clip}#bg3d{position:fixed;inset:0;z-index:-1;pointer-events:none}'
+'section{perspective:1200px;position:relative}'
+'.card{transform-style:preserve-3d;will-change:transform;position:relative;transition:transform .15s ease-out}'
+'.card h3,.card h4{transform:translateZ(42px)}'
+'.card p,.card li,.card .eorg{transform:translateZ(20px)}'
+'.card .tags,.card .pills,.card .links,.card .edate{transform:translateZ(32px)}'
+'.card .snum{transform:translateZ(55px)}'
+'.fx-glare{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .25s;transform:translateZ(60px);background:radial-gradient(420px circle at var(--gx,50%) var(--gy,50%),rgba(125,211,252,.28),transparent 65%)}'
+'.card:hover .fx-glare{opacity:1}'
+'.tag,.pill{display:inline-block;transition:transform .45s cubic-bezier(.2,.7,.3,1.4);transform-style:preserve-3d}'
+'.tag:hover,.pill:hover,.tag:active,.pill:active{transform:translateZ(46px) rotateX(360deg) scale(1.08)}'
+'.title{transform-style:preserve-3d;text-shadow:0 10px 34px rgba(56,189,248,.35)}'
+'.tag-top{transform:translateZ(30px)}'
+'.badge{transform:translateZ(40px);box-shadow:0 14px 34px rgba(56,189,248,.30)}'
+'.hero h1{transform:translateZ(50px);text-shadow:0 18px 44px rgba(0,0,0,.55)}'
+'.btn{transition:transform .3s;transform-style:preserve-3d}'
+'.btn:hover,.btn:active{transform:translateZ(34px) rotateX(-8deg) translateY(-3px)}'
+'.reveal{opacity:0;transform:perspective(1100px) rotateX(9deg) translateY(38px);transform-origin:50% 100%;transition:opacity .8s ease,transform .8s cubic-bezier(.2,.7,.25,1)}'
+'.reveal.alt{transform:perspective(1100px) rotateY(-7deg) translateY(30px)}'
+'.reveal.in{opacity:1;transform:none}'
+'.fx-shape{position:absolute;pointer-events:none;z-index:-1;opacity:.5;transform-style:preserve-3d;animation:fxfloat 9s ease-in-out infinite}'
+'.fx-cube{width:44px;height:44px;border:2px solid rgba(56,189,248,.55);box-shadow:inset 0 0 18px rgba(56,189,248,.35),0 18px 34px rgba(0,0,0,.35)}'
+'.fx-ring{width:64px;height:64px;border-radius:50%;border:3px solid rgba(129,140,248,.5);box-shadow:0 18px 34px rgba(0,0,0,.35)}'
+'.fx-tri{width:0;height:0;border-left:26px solid transparent;border-right:26px solid transparent;border-bottom:44px solid rgba(56,189,248,.28)}'
+'@keyframes fxfloat{0%,100%{transform:rotateX(18deg) rotateY(-24deg) translateY(0)}50%{transform:rotateX(-14deg) rotateY(28deg) translateY(-22px)}}'
+'.p-ring{transition:transform .3s ease;transform-style:preserve-3d;box-shadow:0 30px 60px rgba(0,0,0,.5)}'
+'@media(max-width:700px){.fx-shape{opacity:.32}.fx-cube{width:30px;height:30px}.fx-ring{width:42px;height:42px}}'
+'@media(prefers-reduced-motion:reduce){.reveal{opacity:1;transform:none;transition:none}.fx-shape{animation:none}.tag,.pill,.btn{transition:none}}';
document.head.appendChild(css);

// Floating 3D shape anchored per section (alternating side/type)
if(!reduced){
  var kinds=['fx-cube','fx-ring','fx-tri'];
  document.querySelectorAll('section').forEach(function(s,i){
    var d=document.createElement('div');
    d.className='fx-shape '+kinds[i%3];
    d.style.top=(6+(i%3)*8)+'%';
    if(i%2){d.style.left='-14px'}else{d.style.right='-14px'}
    d.style.animationDelay=(i*1.3)+'s';
    s.appendChild(d);
  });
}

// Scroll rotate-in per section block + parallax drift on titles
var io=null;
if(!reduced&&'IntersectionObserver' in window){
  io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});
}
function watchReveal(el,i){
  if(!io||el.dataset.fx)return;el.dataset.fx=1;
  el.classList.add('reveal');if(i%2)el.classList.add('alt');io.observe(el);
}
if(!reduced){
  var ticking=false;
  addEventListener('scroll',function(){
    if(ticking)return;ticking=true;
    requestAnimationFrame(function(){
      ticking=false;
      document.querySelectorAll('section .title').forEach(function(t){
        var r=t.getBoundingClientRect();
        if(r.bottom<0||r.top>innerHeight)return;
        var p=(r.top+r.height/2-innerHeight/2)/innerHeight;
        t.style.transform='perspective(900px) rotateX('+(p*-7)+'deg) translateY('+(p*-14)+'px)';
      });
    });
  },{passive:true});
}

// Card tilt + glare (fine pointers); touch gets depth layers + chip flip only
function initCard(c){
  if(c.dataset.fxcard)return;c.dataset.fxcard=1;
  var g=document.createElement('div');g.className='fx-glare';c.appendChild(g);
  if(reduced||!fine)return;
  c.addEventListener('pointermove',function(e){
    var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    c.style.transform='perspective(900px) rotateY('+((x-.5)*11)+'deg) rotateX('+((.5-y)*11)+'deg) translateY(-5px)';
    g.style.setProperty('--gx',(x*100)+'%');g.style.setProperty('--gy',(y*100)+'%');
  });
  c.addEventListener('pointerleave',function(){c.style.transform=''});
}
function initAll(){
  document.querySelectorAll('section .card, section .title, section .tag-top').forEach(watchReveal);
  document.querySelectorAll('.card').forEach(initCard);
}
initAll();
addEventListener('load',initAll);
if('MutationObserver' in window){
  var moT=null;
  new MutationObserver(function(){clearTimeout(moT);moT=setTimeout(initAll,120)})
    .observe(document.body,{childList:true,subtree:true});
}

// Hero profile tilt
if(!reduced&&fine){
  var ring=document.querySelector('.p-ring');
  if(ring){ring.parentElement.addEventListener('pointermove',function(e){
    var r=ring.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    ring.style.transform='perspective(800px) rotateY('+(x*16)+'deg) rotateX('+(-y*16)+'deg) translateZ(30px)';
  });ring.parentElement.addEventListener('pointerleave',function(){ring.style.transform=''});}
}

// Three.js background (unchanged from v1)
if(reduced||!window.THREE)return;
var canvas;
try{canvas=document.createElement('canvas');canvas.id='bg3d';document.body.prepend(canvas);}catch(e){return}
var renderer;
try{renderer=new THREE.WebGLRenderer({canvas:canvas,alpha:true,antialias:false});}catch(e){canvas.remove();return}
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
var scene=new THREE.Scene();
var cam=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,100);cam.position.z=14;
var mobile=innerWidth<700, N=mobile?500:1100;
var pos=new Float32Array(N*3);
for(var i=0;i<N;i++){pos[i*3]=(Math.random()-.5)*34;pos[i*3+1]=(Math.random()-.5)*20;pos[i*3+2]=(Math.random()-.5)*12}
var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
var pts=new THREE.Points(g,new THREE.PointsMaterial({color:0x38bdf8,size:.055,transparent:true,opacity:.75}));
scene.add(pts);
var ico=new THREE.Mesh(new THREE.IcosahedronGeometry(3.4,1),
  new THREE.MeshBasicMaterial({color:0x818cf8,wireframe:true,transparent:true,opacity:.16}));
ico.position.set(mobile?3.4:6.4,2.2,-3);scene.add(ico);
var ico2=new THREE.Mesh(new THREE.IcosahedronGeometry(1.7,0),
  new THREE.MeshBasicMaterial({color:0x38bdf8,wireframe:true,transparent:true,opacity:.22}));
ico2.position.set(mobile?-3.6:-7,-3,-2);scene.add(ico2);
var mx=0,my=0,tx=0,ty=0,run=true;
addEventListener('pointermove',function(e){tx=(e.clientX/innerWidth-.5)*2;ty=(e.clientY/innerHeight-.5)*2},{passive:true});
function size(){renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
document.addEventListener('visibilitychange',function(){run=!document.hidden;if(run)loop()});
var t=0;
function loop(){
  if(!run)return;
  requestAnimationFrame(loop);t+=.0035;
  mx+=(tx-mx)*.04;my+=(ty-my)*.04;
  pts.rotation.y=t*.6+mx*.25;pts.rotation.x=my*.18;
  ico.rotation.x=t*1.4;ico.rotation.y=t*1.9;ico.position.y=2.2+Math.sin(t*3)*.35;
  ico2.rotation.x=-t*2;ico2.rotation.y=t*2.6;ico2.position.y=-3+Math.cos(t*2.4)*.3;
  cam.position.x=mx*1.1;cam.position.y=-my*.8;cam.lookAt(0,0,0);
  renderer.render(scene,cam);
}
loop();
})();
