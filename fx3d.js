// 3D visual layer: Three.js particles + wireframe, card tilt, scroll reveal.
// Content untouched. Lightweight: capped pixel ratio, pauses hidden, reduced-motion safe.
(function(){
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
var css=document.createElement('style');
css.textContent='#bg3d{position:fixed;inset:0;z-index:-1;pointer-events:none}'
+'.card{transform-style:preserve-3d;will-change:transform}'
+'.reveal{opacity:0;transform:translateY(26px);transition:opacity .7s ease,transform .7s ease}'
+'.reveal.in{opacity:1;transform:none}'
+'.p-ring{transition:transform .3s ease}'
+'@media(prefers-reduced-motion:reduce){.reveal{opacity:1;transform:none;transition:none}}';
document.head.appendChild(css);

// Scroll reveal
if(!reduced&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
  document.querySelectorAll('section .card, section .title, section .tag-top').forEach(function(el){el.classList.add('reveal');io.observe(el)});
}

// 3D card tilt (fine pointers only)
if(!reduced&&matchMedia('(pointer:fine)').matches){
  document.querySelectorAll('.card').forEach(function(c){
    c.addEventListener('pointermove',function(e){
      var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      c.style.transform='perspective(900px) rotateY('+(x*7)+'deg) rotateX('+(-y*7)+'deg) translateY(-4px)';
    });
    c.addEventListener('pointerleave',function(){c.style.transform=''});
  });
  var ring=document.querySelector('.p-ring');
  if(ring){ring.parentElement.addEventListener('pointermove',function(e){
    var r=ring.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    ring.style.transform='perspective(800px) rotateY('+(x*14)+'deg) rotateX('+(-y*14)+'deg)';
  });ring.parentElement.addEventListener('pointerleave',function(){ring.style.transform=''});}
}

// Three.js background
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
