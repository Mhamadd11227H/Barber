// chair3d.js — کورسیا دەلاکی یا 3D (چەرم، کرۆم، دوگمە، ئەرمرێست، پێکۆڤ) و ب جوانی ب هێدی دسوڕیت.
// Three.js (r128) بکار دئینیت. ئەگەر WebGL نەبیت، وێبسایت ب ئاسایی کار دکەت.
(function(){
  const c=document.getElementById("c");if(!window.THREE||!c)return;
  const still=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let R;
  try{R=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true,powerPreference:"low-power"});}
  catch(e){console.warn("3D chair unavailable; the rest of the site will continue.",e);c.hidden=true;return;}
  R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
  R.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,80);cam.position.set(0,3.6,14.5);cam.lookAt(0,2.4,0);

  // ---- ژینگەهێ ڕووناهیێ (softbox) دا کرۆم و چەرم ڕاست ڕەنگ بدەن ----
  const es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(30,32,16),new THREE.MeshBasicMaterial({color:0x1a1a1c,side:THREE.BackSide})));
  [[0,10,5,18,4,9],[-11,3,3,3,12,9],[11,2,-4,3,12,7],[0,-6,6,14,2,3],[0,4,-12,14,6,4]].forEach(([x,y,z,w,h,v])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({side:2}));m.material.color.setScalar(v);m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m);});
  S.environment=new THREE.PMREMGenerator(R).fromScene(es).texture;

  // ---- ماتریاڵ ----
  const leather=new THREE.MeshPhysicalMaterial({color:0x15100d,roughness:.42,clearcoat:.55,clearcoatRoughness:.32,envMapIntensity:1.1});
  const chrome=new THREE.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.07,envMapIntensity:1.5});
  const rubber=new THREE.MeshStandardMaterial({color:0x0b0b0c,roughness:.75,metalness:.1});
  const accent=new THREE.MeshStandardMaterial({color:0xff6a1a,roughness:.4,metalness:.3});

  // ---- یاریدەدەر ----
  const rb=(w,h,d,r,b)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
    const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:6,curveSegments:16});g.translate(0,0,-d/2);return g;};
  const lathe=(pts,seg=72)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);
  const cyl=(a,b,h,seg=48)=>new THREE.CylinderGeometry(a,b,h,seg);
  const chair=new THREE.Group();S.add(chair);
  const add=(g,m,x,y,z,rx=0,parent=chair)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.x=rx;parent.add(o);return o;};
  const tube=(pts,r,m,parent=chair)=>{const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),32,r,14,false),m);parent.add(o);return o;};
  const H=-Math.PI/2;

  // ١) بنگەهێ کرۆم + هایدرۆلیک
  add(lathe([[0,0],[1.38,0],[1.46,.03],[1.46,.09],[1.38,.15],[1.15,.2],[.8,.28],[.52,.42],[.4,.62],[.36,.7],[0,.7]]),chrome,0,0,0);
  add(new THREE.TorusGeometry(1.3,.028,10,80),rubber,0,.16,0,H);
  const rib=[];for(let i=0;i<=44;i++){const y=.7+i*.0125;rib.push([.3+.03*Math.sin(i*1.4),y]);}
  add(lathe(rib,40),rubber,0,0,0);
  add(cyl(.34,.34,.06),chrome,0,.72,0);add(cyl(.34,.34,.06),chrome,0,1.27,0);
  add(cyl(.2,.2,.5),chrome,0,1.5,0);
  add(cyl(.82,.9,.14),chrome,0,1.62,0);add(cyl(.62,.7,.14),rubber,0,1.73,0);

  // ٢) ساجەک (دانیشتن)
  const seat=add(rb(2.1,2.05,.26,.55,.13),leather,0,1.98,.15,H);
  add(new THREE.TorusGeometry(.9,.012,6,60),accent,0,2.17,.15,H).scale.set(1.05,1.0,1);

  // ٣) پشتێ (ب خەتێن ئارام و دوگمەیێن کرۆمی)
  const back=new THREE.Group();back.position.set(0,2.15,-.98);back.rotation.x=-.22;chair.add(back);
  add(rb(1.95,2.4,.3,.55,.14),leather,0,1.3,0,0,back);
  [.5,.95,1.4,1.85].forEach(y=>add(new THREE.BoxGeometry(1.72,.03,.05),rubber,0,y,.28,0,back));
  [[.72,[-.5,0,.5]],[1.18,[-.25,.25]],[1.62,[-.5,0,.5]]].forEach(([y,xs])=>xs.forEach(x=>add(new THREE.SphereGeometry(.05,16,12),chrome,x,y,.3,0,back)));
  [-1,1].forEach(s=>add(cyl(.035,.035,2.45,16),chrome,s*1.15,1.3,.02,0,back));
  // سەرپشت (headrest) ب دوو دەستکێشێن کرۆمی
  [-.28,.28].forEach(x=>add(cyl(.05,.05,.5,16),chrome,x,2.75,0,0,back));
  add(rb(1.1,.6,.18,.28,.1),leather,0,3.12,.04,0,back);

  // ٤) دەستگرتن (armrest) ب لولەیا کرۆمی
  [-1,1].forEach(s=>{
    add(rb(.4,1.7,.1,.2,.08),leather,s*1.42,2.82,.12,H);
    tube([[s*1.2,1.85,-.2],[s*1.34,2.05,-.25],[s*1.42,2.45,-.12],[s*1.42,2.74,.0]],.065,chrome);
    add(new THREE.SphereGeometry(.09,16,12),chrome,s*1.42,2.74,.0);
  });

  // ٥) پێکۆڤ (footrest)
  tube([[0,.95,.3],[0,.78,1.1],[0,.78,1.75],[0,.9,2.0]],.075,chrome);
  add(rb(1.45,.8,.06,.28,.05),chrome,0,.95,2.28,H+.35);
  add(rb(1.15,.58,.04,.2,.03),rubber,0,.99,2.29,H+.35);

  chair.scale.setScalar(.9);chair.position.y=-.05;

  // ٦) سێبەر ل سەر عەردی
  const sc=document.createElement("canvas");sc.width=sc.height=256;const g=sc.getContext("2d"),gr=g.createRadialGradient(128,128,10,128,128,128);
  gr.addColorStop(0,"rgba(0,0,0,.75)");gr.addColorStop(.55,"rgba(0,0,0,.3)");gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.fillRect(0,0,256,256);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(6.2,6.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),transparent:true,depthWrite:false}));
  shadow.rotation.x=H;shadow.position.y=-.04;S.add(shadow);

  // ٧) ڕووناهی
  S.add(new THREE.AmbientLight(0xffffff,.35));
  const key=new THREE.DirectionalLight(0xffffff,1.4);key.position.set(3,7,7);S.add(key);
  const fill=new THREE.DirectionalLight(0xbcd0ff,.5);fill.position.set(-6,3,5);S.add(fill);
  const rim=new THREE.PointLight(0xff6a1a,32,30);rim.position.set(-5,3,-3);S.add(rim);
  const rim2=new THREE.PointLight(0xffd2a8,18,30);rim2.position.set(5,4,-4);S.add(rim2);

  // ٨) جوڵە: سوڕانا هێدی و نەرم + ماوس
  let mx=0,sx=0,frame=0;
  window.addEventListener("pointermove",e=>{mx=e.clientX/Math.max(window.innerWidth,1)-.5;},{passive:true});
  let lw=0,lh=0;
  function size(){const w=Math.max(1,c.clientWidth),h=Math.max(1,c.clientHeight);if(w===lw&&h===lh)return;lw=w;lh=h;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
  if("ResizeObserver" in window)new ResizeObserver(size).observe(c.parentElement);
  window.addEventListener("resize",size,{passive:true});size();
  const clock=new THREE.Clock();let onScreen=true;
  if("IntersectionObserver" in window)new IntersectionObserver(en=>{onScreen=en[0].isIntersecting;}).observe(c);
  function loop(){
    frame=requestAnimationFrame(loop);if(document.hidden||!onScreen)return;
    const t=still?0:clock.getElapsedTime();sx+=(mx-sx)*.05;
    chair.rotation.y=-.6+t*.45+sx*.5;
    size();R.render(S,cam);
  }
  loop();
  document.addEventListener("visibilitychange",()=>{cancelAnimationFrame(frame);if(!document.hidden)loop();});
  c.addEventListener("webglcontextlost",e=>{e.preventDefault();cancelAnimationFrame(frame);c.hidden=true;});
})();
