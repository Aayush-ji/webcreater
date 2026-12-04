// Immersive layer: Lenis smooth scroll, GSAP scroll animations, Three.js hero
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
    const p = max > 0 ? Math.min(1, Math.max(0, h.scrollTop / max)) : 0;
    if (progress) progress.style.transform = `scaleX(${p})`;
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  if (reduce) return;

  // LENIS smooth scroll
  let lenis;
  if (hasLenis) {
    lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.92
    });
    if (hasGSAP && hasST) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  if (hasGSAP && hasST) {
    gsap.registerPlugin(ScrollTrigger);
  }

  // GSAP reveals
  if (hasGSAP && hasST) {
    gsap.utils.toArray('.sec-title, .page-hero h1').forEach((el) => {
      if (el.closest('.story-section')) return;
      gsap.fromTo(
        el,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 86%', once: true }
        }
      );
    });

    gsap.utils.toArray('.sec-desc, .hero-desc, .page-hero p, .detail-content p').forEach((el) => {
      if (el.closest('.story-section')) return;
      gsap.fromTo(
        el,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        }
      );
    });

    gsap.utils
      .toArray('.svc-cell, .treat-card, .testi-card, .contact-card, .snav-card, .feat-item, .gallery-item, .g-item, .process-step')
      .forEach((el, i) => {
        gsap.fromTo(
          el,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            delay: (i % 3) * 0.06,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true }
          }
        );
      });

    gsap.utils.toArray('.detail-img, .about-img, .story-visual').forEach((el) => {
      el.classList.add('image-reveal');
      ScrollTrigger.create({
        trigger: el,
        start: 'top 82%',
        once: true,
        onEnter: () => el.classList.add('is-in')
      });
    });

    // Parallax orbs
    gsap.utils.toArray('.ambient-orb, .hero-orb').forEach((el, i) => {
      gsap.to(el, {
        y: (i + 1) * -45,
        ease: 'none',
        scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: 1.2 }
      });
    });

    // Big marquee scroll scrub
    const marquee = document.getElementById('bigMarquee');
    if (marquee) {
      gsap.to(marquee, {
        xPercent: -22,
        ease: 'none',
        scrollTrigger: { trigger: marquee, start: 'top bottom', end: 'bottom top', scrub: 1 }
      });
    }

    // Scrollytelling - The SAKHI Ritual
    const story = document.querySelector('.story-section');
    const panels = gsap.utils.toArray('.story-panel');
    const layers = gsap.utils.toArray('.story-media-layer');
    const dots = gsap.utils.toArray('.story-dot');
    const storyCurrent = document.getElementById('storyCurrent');
    const storyBigNum = document.getElementById('storyBigNum');

    if (story && panels.length) {
      let active = 0;
      let activeTl = null;

      const setActive = (idx) => {
        idx = Math.max(0, Math.min(panels.length - 1, idx));
        if (idx === active) return;

        if (activeTl) activeTl.kill();

        const prev = active;
        const dir = idx > prev ? 1 : -1;
        active = idx;

        const prevP = panels[prev];
        const nextP = panels[idx];
        const prevL = layers[prev];
        const nextL = layers[idx];

        panels.forEach((p, i) => {
          if (i !== prev && i !== idx) {
            gsap.set(p, { autoAlpha: 0 });
            p.classList.remove('is-active');
          }
        });
        layers.forEach((l, i) => {
          if (i !== prev && i !== idx) {
            gsap.set(l, { autoAlpha: 0 });
            l.classList.remove('is-active');
          }
        });

        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        activeTl = tl;

        if (prevP) {
          tl.to(
            prevP,
            {
              autoAlpha: 0,
              y: dir > 0 ? -45 : 45,
              scale: 0.97,
              duration: 0.4,
              onComplete: () => prevP.classList.remove('is-active')
            },
            0
          );
        }

        if (nextP) {
          nextP.classList.add('is-active');
          tl.fromTo(
            nextP,
            { autoAlpha: 0, y: dir > 0 ? 50 : -50, scale: 0.97 },
            { autoAlpha: 1, y: 0, scale: 1, duration: 0.6 },
            0.05
          );
        }

        if (prevL) {
          tl.to(
            prevL,
            {
              autoAlpha: 0,
              scale: 1.05,
              duration: 0.55,
              onComplete: () => prevL.classList.remove('is-active')
            },
            0
          );
        }

        if (nextL) {
          const img = nextL.querySelector('img');
          nextL.classList.add('is-active');
          tl.fromTo(
            nextL,
            { autoAlpha: 0, scale: 1.1 },
            { autoAlpha: 1, scale: 1, duration: 0.75 },
            0
          );
          if (img) {
            tl.fromTo(
              img,
              { scale: 1.1, x: dir * 18 },
              { scale: 1.02, x: 0, duration: 1.0, ease: 'power2.out' },
              0
            );
          }
        }

        dots.forEach((d, i) => d.classList.toggle('active', i === idx));
        const num = String(idx + 1).padStart(2, '0');
        if (storyCurrent) storyCurrent.textContent = num;
        if (storyBigNum) {
          storyBigNum.textContent = num;
          tl.fromTo(storyBigNum, { y: dir * 16, autoAlpha: 0.3 }, { y: 0, autoAlpha: 1, duration: 0.35 }, 0);
        }
      };

      const mm = gsap.matchMedia();

      mm.add('(min-width: 1025px)', () => {
        active = 0;
        panels.forEach((p, i) => {
          p.classList.toggle('is-active', i === 0);
          gsap.set(p, { autoAlpha: i === 0 ? 1 : 0, y: 0, scale: 1 });
        });
        layers.forEach((l, i) => {
          l.classList.toggle('is-active', i === 0);
          gsap.set(l, { autoAlpha: i === 0 ? 1 : 0, scale: 1 });
          const img = l.querySelector('img');
          if (img) gsap.set(img, { scale: 1.02, x: 0 });
        });
        dots.forEach((d, i) => d.classList.toggle('active', i === 0));
        if (storyCurrent) storyCurrent.textContent = '01';
        if (storyBigNum) {
          storyBigNum.textContent = '01';
          gsap.set(storyBigNum, { autoAlpha: 1, y: 0 });
        }

        const steps = panels.length;
        const st = ScrollTrigger.create({
          id: 'story-pin-st',
          trigger: story,
          start: 'top top',
          end: () => `+=${window.innerHeight * (steps - 0.5)}`,
          pin: '.story-pin',
          pinSpacing: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            const idx = p < 1 / 3 ? 0 : p < 2 / 3 ? 1 : 2;
            setActive(idx);
          }
        });

        return () => {
          if (activeTl) activeTl.kill();
          st.kill();
          gsap.set([...panels, ...layers], { clearProps: 'all' });
        };
      });

      mm.add('(max-width: 1024px)', () => {
        panels.forEach((p) => {
          gsap.set(p, { clearProps: 'all' });
          p.classList.add('is-active');
        });
        dots.forEach((d) => d.classList.remove('active'));

        const mobST = ScrollTrigger.create({
          trigger: '.story-panels',
          start: 'top center',
          end: 'bottom center',
          onUpdate: (self) => {
            const idx = Math.min(2, Math.floor(self.progress * 3));
            layers.forEach((l, i) => {
              l.style.opacity = i === idx ? '1' : '0';
              l.style.visibility = i === idx ? 'visible' : 'hidden';
              l.classList.toggle('is-active', i === idx);
            });
            if (storyCurrent) storyCurrent.textContent = String(idx + 1).padStart(2, '0');
          }
        });

        return () => mobST.kill();
      });

      dots.forEach((dotEl) => {
        dotEl.addEventListener('click', () => {
          const idx = Number(dotEl.dataset.step || 0);
          const st = ScrollTrigger.getById('story-pin-st');
          if (!st) return;
          const ratios = [0.05, 0.5, 0.9];
          const target = st.start + (st.end - st.start) * (ratios[idx] ?? 0);
          if (lenis) lenis.scrollTo(target, { duration: 1.0 });
          else window.scrollTo({ top: target, behavior: 'smooth' });
        });
      });

      window.addEventListener('load', () => ScrollTrigger.refresh());
    }
  }

  // THREE.JS hero scene
  if (hasThree) {
    const canvas = document.getElementById('hero3d');
    if (canvas) initThree(canvas);
  }

  function initThree(canvas) {
    let renderer, scene, camera, mesh, inner, ring, ring2, ring3, particles;
    let frame = null;
    let isRunning = false;
    let w = 0;
    let h = 0;
    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;
    let scrollY = 0;
    const parent = canvas.parentElement;
    const isMobile = /Mobi|Android/i.test(navigator.userAgent) || window.innerWidth < 768;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch (e) {
      canvas.style.display = 'none';
      return;
    }

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 7);

    const group = new THREE.Group();
    scene.add(group);

    const geo = new THREE.TorusKnotGeometry(1.1, 0.3, isMobile ? 120 : 220, isMobile ? 24 : 56, 2, 5);
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xc06c84,
      metalness: 0.72,
      roughness: 0.16,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      emissive: 0x2a1020,
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.96
    });
    mesh = new THREE.Mesh(geo, mat);
    group.add(mesh);

    inner = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.72, 1),
      new THREE.MeshPhysicalMaterial({
        color: 0xf5e6a3,
        metalness: 0.9,
        roughness: 0.1,
        wireframe: true,
        transparent: true,
        opacity: 0.22
      })
    );
    group.add(inner);

    const ringMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4a843,
      metalness: 1,
      roughness: 0.1,
      transparent: true,
      opacity: 0.55
    });
    ring = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.03, 20, isMobile ? 120 : 220), ringMat);
    ring.rotation.x = Math.PI * 0.42;
    group.add(ring);

    ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.02, 20, isMobile ? 100 : 180), ringMat.clone());
    ring2.material.opacity = 0.32;
    ring2.rotation.x = Math.PI * 0.62;
    ring2.rotation.y = Math.PI * 0.18;
    group.add(ring2);

    ring3 = new THREE.Mesh(
      new THREE.TorusGeometry(2.7, 0.015, 16, isMobile ? 100 : 180),
      new THREE.MeshBasicMaterial({ color: 0xe8a0bf, transparent: true, opacity: 0.16 })
    );
    ring3.rotation.x = Math.PI * 0.5;
    ring3.rotation.y = Math.PI * 0.25;
    group.add(ring3);

    const pCount = isMobile ? 260 : 850;
    const pGeo = new THREE.BufferGeometry();
    const pos = new Float32Array(pCount * 3);
    const col = new Float32Array(pCount * 3);
    const c1 = new THREE.Color(0xf5e6a3);
    const c2 = new THREE.Color(0xc06c84);

    for (let i = 0; i < pCount; i++) {
      const r = 2.8 + Math.random() * 5.2;
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(p) * Math.cos(t);
      pos[i * 3 + 1] = r * Math.sin(p) * Math.sin(t);
      pos[i * 3 + 2] = r * Math.cos(p) * 0.7;
      const cc = c1.clone().lerp(c2, Math.random());
      col[i * 3] = cc.r;
      col[i * 3 + 1] = cc.g;
      col[i * 3 + 2] = cc.b;
    }

    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const pMat = new THREE.PointsMaterial({
      size: isMobile ? 0.024 : 0.02,
      transparent: true,
      opacity: 0.75,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    scene.add(new THREE.AmbientLight(0xffffff, 0.45));
    const l1 = new THREE.PointLight(0xe8a0bf, 2.6, 40);
    l1.position.set(4, 3, 5);
    scene.add(l1);
    const l2 = new THREE.PointLight(0xd4a843, 2.2, 40);
    l2.position.set(-4, -2, 4);
    scene.add(l2);
    const l3 = new THREE.PointLight(0x6c5ce7, 1.5, 40);
    l3.position.set(0, 4, -3);
    scene.add(l3);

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
    parent.addEventListener('mouseleave', () => {
      tx = 0;
      ty = 0;
    });
    window.addEventListener(
      'scroll',
      () => {
        scrollY = window.scrollY || 0;
      },
      { passive: true }
    );

    const clock = new THREE.Clock();

    function startLoop() {
      if (isRunning) return;
      isRunning = true;
      clock.getDelta();

      function animate() {
        if (!isRunning) return;
        frame = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        mx += (tx - mx) * 0.04;
        my += (ty - my) * 0.04;

        mesh.rotation.x = t * 0.25 + my * 0.4;
        mesh.rotation.y = t * 0.38 + mx * 0.5;
        inner.rotation.x = -t * 0.3;
        inner.rotation.y = t * 0.22;
        ring.rotation.z = t * 0.1;
        ring.rotation.y = Math.PI * 0.18 + mx * 0.25;
        ring2.rotation.z = -t * 0.12;
        ring2.rotation.x = Math.PI * 0.62 + my * 0.18;
        ring3.rotation.z = t * 0.05;
        ring3.rotation.x = Math.PI * 0.5 + my * 0.1;
        particles.rotation.y = t * 0.025 + mx * 0.07;
        particles.rotation.x = my * 0.035;

        const scrollFactor = Math.min(scrollY / (window.innerHeight || 1), 2.0);
        group.position.y = -scrollFactor * 0.5 + my * 0.14;
        group.position.x = mx * 0.22;
        group.position.z = -scrollFactor * 0.6;
        group.rotation.z = scrollFactor * 0.1 + mx * 0.04;
        camera.position.z = 7 + scrollFactor * 0.8;
        camera.position.x += (mx * 0.3 - camera.position.x) * 0.04;
        camera.position.y += (-my * 0.2 - camera.position.y) * 0.04;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
      }

      animate();
    }

    function stopLoop() {
      isRunning = false;
      if (frame) {
        cancelAnimationFrame(frame);
        frame = null;
      }
    }

    startLoop();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopLoop();
      else startLoop();
    });
  }
})();
