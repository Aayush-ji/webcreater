// Immersive Awwwards-style layer: Lenis smooth scroll, GSAP scroll animations, Three.js hero
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof gsap !== 'undefined';
  const hasST = typeof ScrollTrigger !== 'undefined';
  const hasLenis = typeof Lenis !== 'undefined';
  const hasThree = typeof THREE !== 'undefined';

  // Progress bar
  const progress = document.querySelector('.scroll-progress span');
  function updateProgress() {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const p = max > 0 ? h.scrollTop / max : 0;
    if (progress) progress.style.transform = `scaleX(${p})`;
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  if (reduce) return;

  // LENIS smooth scroll
  let lenis;
  if (hasLenis) {
    lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
    });
    if (hasGSAP && hasST) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
    }
  }

  if (hasGSAP && hasST) gsap.registerPlugin(ScrollTrigger);

  // Split hero title lines for cinematic reveal
  function splitLines() {
    document.querySelectorAll('.hero-title .line span, .page-hero h1').forEach(el => {
      if (el.dataset.split) return;
      el.dataset.split = '1';
      const text = el.textContent;
      // keep simple for already-styled spans; page hero h1 gets line wrap
      if (el.matches('.page-hero h1')) {
        const html = el.innerHTML;
        // wrap text nodes roughly by words into spans
        el.innerHTML = html.replace(/>([^<]+)</g, (m, t) => {
          const words = t.trim().split(/\s+/).filter(Boolean).map(w => `<span class="sw" style="display:inline-block;overflow:hidden"><span style="display:inline-block">${w}&nbsp;</span></span>`).join('');
          return words ? `>${words}<` : m;
        });
      }
    });
  }
  splitLines();

  // GSAP reveals
  if (hasGSAP && hasST) {
    gsap.utils.toArray('.sec-title, .page-hero h1').forEach(el => {
      if(el.closest('.story-section')) return;
      gsap.fromTo(el, { y: 60, opacity: 0, rotateX: -18, transformPerspective: 900 }, {
        y: 0, opacity: 1, rotateX: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%' }
      });
    });

    gsap.utils.toArray('.sec-desc, .hero-desc, .page-hero p, .detail-content p').forEach(el => {
      if(el.closest('.story-section')) return;
      gsap.fromTo(el, { y: 30, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.9, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });

    gsap.utils.toArray('.svc-cell, .treat-card, .testi-card, .contact-card, .snav-card, .feat-item, .gallery-item, .g-item, .process-step').forEach((el, i) => {
      gsap.fromTo(el, { y: 50, opacity: 0, rotateX: 8 }, {
        y: 0, opacity: 1, rotateX: 0, duration: 0.9, ease: 'power3.out', delay: (i % 3) * 0.06,
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });

    gsap.utils.toArray('.detail-img, .about-img, .story-visual').forEach(el => {
      el.classList.add('image-reveal');
      ScrollTrigger.create({
        trigger: el, start: 'top 80%',
        onEnter: () => el.classList.add('is-in')
      });
    });

    // Parallax backgrounds/shapes
    gsap.utils.toArray('.ambient-orb, .hero-orb').forEach((el, i) => {
      gsap.to(el, {
        y: (i + 1) * -60, ease: 'none',
        scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: 1.2 }
      });
    });

    // Big marquee scroll velocity
    const marquee = document.getElementById('bigMarquee');
    if (marquee) {
      let x = 0;
      gsap.to(marquee, {
        xPercent: -25, ease: 'none',
        scrollTrigger: { trigger: marquee, start: 'top bottom', end: 'bottom top', scrub: 1 }
      });
    }

    // Scrollytelling - single-frame pinned steps (masterpiece)
    const story = document.querySelector('.story-section');
    const panels = gsap.utils.toArray('.story-panel');
    const layers = gsap.utils.toArray('.story-media-layer');
    const dots = gsap.utils.toArray('.story-dot');
    const storyCurrent = document.getElementById('storyCurrent');
    const storyBigNum = document.getElementById('storyBigNum');
    if (story && panels.length && hasGSAP && hasST) {
      let active = 0;
      let busy = false;

      // initial states
      panels.forEach((p,i)=>{
        gsap.set(p,{autoAlpha:i===0?1:0, y:i===0?0:80, scale:i===0?1:0.96, filter:i===0?'blur(0px)':'blur(14px)'});
        p.classList.toggle('is-active', i===0);
      });
      layers.forEach((l,i)=>{
        gsap.set(l,{autoAlpha:i===0?1:0, scale:i===0?1:1.18, filter:i===0?'blur(0px) saturate(1)':'blur(12px) saturate(.8)'});
        l.classList.toggle('is-active', i===0);
        const img=l.querySelector('img'); if(img) gsap.set(img,{scale:i===0?1.03:1.15});
      });
      dots.forEach((d,i)=>d.classList.toggle('active', i===0));

      const setActive = (idx) => {
        idx = Math.max(0, Math.min(panels.length-1, idx));
        if (idx === active || busy) return;
        busy = true;
        const prev = active;
        const dir = idx > prev ? 1 : -1;
        active = idx;
        const prevP = panels[prev], nextP = panels[idx];
        const prevL = layers[prev], nextL = layers[idx];

        const tl = gsap.timeline({defaults:{ease:'power3.inOut'}, onComplete:()=>{ busy=false; if(story.__pending!=null && story.__pending!==active){ const n=story.__pending; story.__pending=null; setActive(n); } }});

        // outgoing panel
        tl.to(prevP, {autoAlpha:0, y: dir>0 ? -70 : 70, scale:0.96, filter:'blur(14px)', duration:0.65}, 0)
          .add(()=>prevP.classList.remove('is-active'));

        // incoming panel
        tl.add(()=>nextP.classList.add('is-active'), 0.08)
          .fromTo(nextP, {autoAlpha:0, y: dir>0 ? 80 : -80, scale:0.96, filter:'blur(14px)'}, {autoAlpha:1, y:0, scale:1, filter:'blur(0px)', duration:0.9, ease:'power3.out'}, 0.08);

        // outgoing media
        if(prevL){
          tl.to(prevL, {autoAlpha:0, scale:1.06, filter:'blur(10px) saturate(.7)', duration:0.9}, 0)
            .add(()=>prevL.classList.remove('is-active'), 0.9);
        }
        // incoming media
        if(nextL){
          const img = nextL.querySelector('img');
          tl.add(()=>nextL.classList.add('is-active'), 0)
            .fromTo(nextL, {autoAlpha:0, scale:1.18, filter:'blur(14px) saturate(.8)'}, {autoAlpha:1, scale:1, filter:'blur(0px) saturate(1)', duration:1.15, ease:'power3.out'}, 0.02);
          if(img) tl.fromTo(img, {scale:1.16, x:dir*30}, {scale:1.03, x:0, duration:1.6, ease:'power2.out'}, 0.02);
        }

        // UI
        dots.forEach((d,i)=>d.classList.toggle('active', i===idx));
        const num = String(idx+1).padStart(2,'0');
        if(storyCurrent) storyCurrent.textContent = num;
        if(storyBigNum) {
          tl.fromTo(storyBigNum, {y:dir*30, autoAlpha:0}, {y:0, autoAlpha:1, duration:0.5, onStart:()=>{storyBigNum.textContent=num;}}, 0.05);
        }
      };

      const mm = gsap.matchMedia();
      mm.add('(min-width: 1025px)', () => {
        // reset/init desktop states
        active = 0; busy = false; story.__pending = null;
        panels.forEach((p,i)=>{
          p.classList.toggle('is-active', i===0);
          gsap.set(p,{autoAlpha:i===0?1:0, y:i===0?0:60, scale:i===0?1:0.97, filter:i===0?'blur(0px)':'blur(10px)'});
        });
        layers.forEach((l,i)=>{
          l.classList.toggle('is-active', i===0);
          gsap.set(l,{autoAlpha:i===0?1:0, scale:i===0?1:1.06, filter:i===0?'blur(0px) saturate(1)':'blur(8px) saturate(.85)'});
          const img=l.querySelector('img'); if(img) gsap.set(img,{scale:i===0?1.02:1.12, x:0});
        });
        dots.forEach((d,i)=>d.classList.toggle('active', i===0));
        if(storyCurrent) storyCurrent.textContent='01';
        if(storyBigNum) { storyBigNum.textContent='01'; gsap.set(storyBigNum,{autoAlpha:1,y:0}); }

        const steps = panels.length; // 3
        const st = ScrollTrigger.create({
          id: 'story-pin-st',
          trigger: story,
          start: 'top top',
          end: () => '+=' + (window.innerHeight * (steps - 0.0)), // ~300vh scroll distance
          pin: '.story-pin',
          pinSpacing: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          snap: {
            snapTo: (value) => Math.round(value * (steps - 1)) / (steps - 1), // 0, .5, 1
            duration: {min: 0.15, max: 0.5},
            delay: 0.01,
            ease: 'power2.inOut'
          },
          onUpdate: (self) => {
            const p = self.progress;
            const idx = p < (1/3) ? 0 : p < (2/3) ? 1 : 2; // 0-33,33-66,66-100
            if (idx !== active) {
              if (!busy) setActive(idx);
              else story.__pending = idx;
            }
          }
        });
        return () => { st.kill(); gsap.set([...panels,...layers],{clearProps:'all'}); };
      });

      mm.add('(max-width: 1024px)', () => {
        // mobile: all panels visible, update image by closest panel
        panels.forEach((p)=>{ gsap.set(p,{clearProps:'all'}); p.classList.add('is-active'); p.style.opacity=1; p.style.visibility='visible'; p.style.transform='none'; p.style.filter='none'; });
        dots.forEach(d=>d.classList.remove('active'));
        const mobST = ScrollTrigger.create({
          trigger: '.story-panels',
          start: 'top center',
          end: 'bottom center',
          onUpdate: (self)=>{
            const idx = Math.min(2, Math.floor(self.progress * 3));
            layers.forEach((l,i)=>{ l.style.opacity = i===idx?1:0; l.classList.toggle('is-active', i===idx); });
          }
        });
        return ()=> mobST.kill();
      });

      dots.forEach(dot=>{
        dot.addEventListener('click', ()=>{
          const idx=+dot.dataset.step;
          const st = ScrollTrigger.getAll().find(t=>t.trigger===story && t.vars.pin);
          if(!st) return;
          const target = st.start + (st.end-st.start) * ([0,0.5,1][idx] || 0);
          if(lenis) lenis.scrollTo(target, {duration:1.2}); else window.scrollTo({top: target, behavior:'smooth'});
        });
      });
      window.addEventListener('load', ()=>ScrollTrigger.refresh());
    }

  // THREE.JS hero scene
  if (hasThree) {
    const canvas = document.getElementById('hero3d');
    if (canvas) initThree(canvas);
  }

  function initThree(canvas) {
    let renderer, scene, camera, mesh, particles, frame;
    let w = 0, h = 0, mx = 0, my = 0, tx = 0, ty = 0, scrollY = 0;
    const parent = canvas.parentElement;
    const isMobile = /Mobi|Android/i.test(navigator.userAgent) || window.innerWidth < 768;

    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: true, powerPreference: 'high-performance' });
    } catch (e) { canvas.style.display = 'none'; return; }

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 7);

    const group = new THREE.Group();
    scene.add(group);

    // central silk/knot-like shape
    const geo = new THREE.TorusKnotGeometry(1.1, 0.3, isMobile ? 140 : 260, isMobile ? 28 : 64, 2, 5);
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xc06c84, metalness: 0.72, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.08,
      emissive: 0x2a1020, emissiveIntensity: 0.45, transparent: true, opacity: 0.98,
    });
    mesh = new THREE.Mesh(geo, mat);
    group.add(mesh);

    const inner = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 1), new THREE.MeshPhysicalMaterial({
      color:0xf5e6a3, metalness:0.9, roughness:0.08, wireframe:true, transparent:true, opacity:0.22
    }));
    group.add(inner);

    // glass rings
    const ringMat = new THREE.MeshPhysicalMaterial({ color: 0xd4a843, metalness: 1, roughness: 0.08, transparent: true, opacity: 0.6 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.03, 24, isMobile?140:260), ringMat);
    ring.rotation.x = Math.PI * 0.42; group.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.02, 24, isMobile?120:220), ringMat.clone());
    ring2.material.opacity=0.35; ring2.rotation.x = Math.PI * 0.62; ring2.rotation.y = Math.PI * 0.18; group.add(ring2);
    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.015, 16, isMobile?120:200), new THREE.MeshBasicMaterial({color:0xe8a0bf, transparent:true, opacity:0.18}));
    ring3.rotation.x = Math.PI * 0.5; ring3.rotation.y = Math.PI * 0.25; group.add(ring3);

    // particles
    const pCount = isMobile ? 350 : 1100;
    const pGeo = new THREE.BufferGeometry();
    const pos = new Float32Array(pCount * 3);
    const col = new Float32Array(pCount * 3);
    const c1=new THREE.Color(0xf5e6a3), c2=new THREE.Color(0xc06c84);
    for (let i = 0; i < pCount; i++) {
      const r = 2.8 + Math.random() * 5.5;
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      pos[i*3] = r * Math.sin(p) * Math.cos(t);
      pos[i*3+1] = r * Math.sin(p) * Math.sin(t);
      pos[i*3+2] = (r * Math.cos(p)) * 0.7;
      const cc = c1.clone().lerp(c2, Math.random());
      col[i*3]=cc.r; col[i*3+1]=cc.g; col[i*3+2]=cc.b;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const pMat = new THREE.PointsMaterial({ size: isMobile?0.022:0.02, transparent: true, opacity: 0.8, vertexColors:true, blending: THREE.AdditiveBlending, depthWrite: false });
    particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.45));
    const l1 = new THREE.PointLight(0xe8a0bf, 2.8, 40); l1.position.set(4, 3, 5); scene.add(l1);
    const l2 = new THREE.PointLight(0xd4a843, 2.4, 40); l2.position.set(-4, -2, 4); scene.add(l2);
    const l3 = new THREE.PointLight(0x6c5ce7, 1.6, 40); l3.position.set(0, 4, -3); scene.add(l3);
    const spot = new THREE.SpotLight(0xffffff, 1.2, 30, Math.PI/5, 0.6, 1); spot.position.set(0,0,8); scene.add(spot);

    function resize() {
      const r = parent.getBoundingClientRect();
      w = Math.max(1, Math.floor(r.width));
      h = Math.max(1, Math.floor(r.height));
      renderer.setSize(w, h, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    parent.addEventListener('mousemove', (e) => {
      const r = parent.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });
    parent.addEventListener('mouseleave', () => { tx = 0; ty = 0; });
    window.addEventListener('scroll', () => { scrollY = window.scrollY || 0; }, { passive: true });

    const clock = new THREE.Clock();
    function animate() {
      frame = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      mx += (tx - mx) * 0.04;
      my += (ty - my) * 0.04;

      mesh.rotation.x = t * 0.28 + my * 0.45;
      mesh.rotation.y = t * 0.42 + mx * 0.55;
      inner.rotation.x = -t * 0.35;
      inner.rotation.y = t * 0.25;
      ring.rotation.z = t * 0.12;
      ring.rotation.y = Math.PI * 0.18 + mx * 0.3;
      ring2.rotation.z = -t * 0.14;
      ring2.rotation.x = Math.PI * 0.62 + my * 0.2;
      ring3.rotation.z = t * 0.06;
      ring3.rotation.x = Math.PI * 0.5 + my * 0.12;
      particles.rotation.y = t * 0.03 + mx * 0.08;
      particles.rotation.x = my * 0.04;

      const scrollFactor = Math.min(scrollY / (window.innerHeight || 1), 2.2);
      group.position.y = -scrollFactor * 0.55 + my * 0.15;
      group.position.x = mx * 0.25;
      group.position.z = -scrollFactor * 0.7;
      group.rotation.z = scrollFactor * 0.12 + mx * 0.05;
      camera.position.z = 7 + scrollFactor * 0.9;
      camera.position.x += (mx * 0.35 - camera.position.x) * 0.04;
      camera.position.y += (-my * 0.25 - camera.position.y) * 0.04;
      camera.lookAt(0,0,0);

      renderer.render(scene, camera);
    }
    animate();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { if (frame) cancelAnimationFrame(frame); }
      else { clock.getDelta(); animate(); }
    });
  }
})();
