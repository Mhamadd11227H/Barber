// ============================================================
// chair3d.js — کورسیا دەلاکی یا سێ-ڕەهەند (3D) ل جهێ پیتا "B" د سەرنڤیسا مەزن دا
// ئەڤە Three.js بکار دئینیت. ئەگەر Three.js ڤەنەبیت (نەت نەبیت)، وێبسایت ب ئاسایی کار دکەت و تنێ کورسی نینە.
// ============================================================

// پشکێن ئەڤی کودی:
//  • ڕێندەر و ڕووناهی و ڕەنگ (چەرم، کرۆم) • دروستکرنا پارچەیێن کورسیێ (بنگەه، پشت، دەست، پێ)
//  • جوڵە: کورسی ب هێدی دسوڕیت و ب جوڵا ماوسی ڤە دچیت

(function(){
  const c=document.getElementById("c");if(!window.THREE||!c)return;
  const still=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let R;
  try {
    R=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true,powerPreference:"low-power"});
  } catch (error) {
    console.warn("3D chair unavailable; the rest of the site will continue.", error);
    c.hidden=true;
    return;
  }
  R.outputEncoding=THREE.sRGBEncoding;
  R.toneMapping=THREE.ACESFilmicToneMapping;
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1,2));
  const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,80);cam.position.set(0,3.4,14);cam.lookAt(0,2.3,0);
  const es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(30,32,16),new THREE.MeshBasicMaterial({color:0x222222,side:THREE.BackSide})));
  [[0,9,6,16,3],[-10,2,3,3,10],[10,0,-4,3,10],[0,-7,5,12,2]].forEach(([x,y,z,w,h])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({side:2}));m.material.color.setScalar(7);m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m);});
  S.environment=new THREE.PMREMGenerator(R).fromScene(es).texture;
  const leather=new THREE.MeshPhysicalMaterial({color:0x0f0f10,roughness:.38,clearcoat:.7,clearcoatRoughness:.3}),dark=new THREE.MeshStandardMaterial({color:0x000000,roughness:.8}),chrome=new THREE.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.1});
  const rr=(w,h,r,d,b)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
    const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:12});g.translate(0,0,-d/2);return g;};
  const chair=new THREE.Group();S.add(chair);
  const add=(g,m,x,y,z,rx=0,parent=chair)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.x=rx;parent.add(o);return o;},cyl=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,40);
  add(cyl(1.15,1.3,.2),chrome,0,.1,0);add(cyl(.5,.9,.3),chrome,0,.3,0);add(cyl(.2,.26,.9),chrome,0,.85,0);add(cyl(.7,.7,.16),chrome,0,1.3,0);
  add(rr(2.1,1.9,.4,.45,.1),leather,0,1.6,.1,-Math.PI/2);
  const back=new THREE.Group();back.position.set(0,1.85,-.9);back.rotation.x=-.2;chair.add(back);
  add(rr(1.9,2.5,.45,.5,.1),leather,0,1.3,0,0,back);[.4,.9,1.4,1.9].forEach(y=>add(new THREE.BoxGeometry(1.75,.045,.05),dark,0,y,.34,0,back));
  add(rr(1,.7,.3,.4,.08),leather,0,3,.02,0,back);add(cyl(.12,.12,.3),chrome,0,2.65,0,0,back);
  [-1.3,1.3].forEach(x=>{add(rr(.38,1.7,.16,.22,.06),leather,x,2.4,-.05,-Math.PI/2);add(cyl(.07,.07,.8),chrome,x,2,-.4);});
  add(rr(1.1,.7,.15,.07,.03),chrome,0,.7,2.05,-Math.PI/2);add(cyl(.07,.07,2),chrome,0,.95,1.15,Math.PI/2+.14);
  S.add(new THREE.AmbientLight(0xffffff,.3));const k=new THREE.DirectionalLight(0xffffff,1.3);k.position.set(3,6,7);S.add(k);
  const rim=new THREE.PointLight(0xff6a1a,30,30);rim.position.set(-5,3,-3);S.add(rim);
  let mx=0,sx=0,frame=0;
  const onPointerMove=e=>{mx=e.clientX/Math.max(window.innerWidth,1)-.5;};
  window.addEventListener("pointermove",onPointerMove,{passive:true});
  let lw=0,lh=0;
  function size(){
    const w=Math.max(1,c.clientWidth),h=Math.max(1,c.clientHeight);
    if(w===lw&&h===lh)return;
    lw=w;lh=h;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  }
  const resizeObserver = "ResizeObserver" in window ? new ResizeObserver(size) : null;
  if(resizeObserver) resizeObserver.observe(c.parentElement);
  window.addEventListener("resize",size,{passive:true});
  size();
  const clock=new THREE.Clock();
  let onScreen=true;
  if("IntersectionObserver" in window){
    new IntersectionObserver(entries=>{onScreen=entries[0].isIntersecting;}).observe(c);
  }
  function loop(){
    frame=requestAnimationFrame(loop);
    if(document.hidden||!onScreen)return;
    const elapsed=still?0:clock.getElapsedTime();
    sx+=(mx-sx)*.05;
    chair.rotation.y=-.5+Math.sin(elapsed*.55)*.6+sx*.7;
    chair.position.y=still?0:Math.sin(elapsed*.9)*.08;
    size();R.render(S,cam);
  }
  loop();
  document.addEventListener("visibilitychange",()=>{cancelAnimationFrame(frame);if(!document.hidden)loop();});
  c.addEventListener("webglcontextlost",e=>{e.preventDefault();cancelAnimationFrame(frame);c.hidden=true;});
})();
