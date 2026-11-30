// === LOADER ===
    window.addEventListener('load', () => {
      setTimeout(() => document.getElementById('loader').classList.add('done'), 2600);
    });

    // === CUSTOM CURSOR ===
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    const hasFinePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    if(!hasFinePointer || !dot || !ring){
      document.body.classList.add('no-custom-cursor');
      if(dot) dot.style.display='none';
      if(ring) ring.style.display='none';
    } else {
      let mx=window.innerWidth/2, my=window.innerHeight/2, rx=mx, ry=my;
      const setPos = (e)=>{ mx=e.clientX; my=e.clientY; dot.style.opacity='1'; ring.style.opacity='1'; };
      window.addEventListener('pointermove', setPos, {passive:true});
      window.addEventListener('mousemove', setPos, {passive:true});
      document.addEventListener('mouseleave', ()=>{ dot.style.opacity='0'; ring.style.opacity='0'; });
      document.addEventListener('mouseenter', ()=>{ dot.style.opacity='1'; ring.style.opacity='1'; });
      (function animCursor(){
        rx+=(mx-rx)*.18; ry+=(my-ry)*.18;
        dot.style.transform = `translate3d(${mx}px,${my}px,0) translate(-50%,-50%)`;
        ring.style.transform = `translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;
        requestAnimationFrame(animCursor);
      })();
      function bindCursorHover(root=document){
        root.querySelectorAll('a,button,.svc-cell,.gallery-item,.social-btn,.time-pill,.treat-card,.contact-card,.snav-card,.feat-item,.g-item,.btn-glow,.nav-cta,input,select,textarea').forEach(el => {
          if(el.__cursorBound) return; el.__cursorBound=true;
          el.addEventListener('pointerenter', () => document.body.classList.add('cursor-hover'));
          el.addEventListener('pointerleave', () => document.body.classList.remove('cursor-hover'));
        });
      }
      bindCursorHover();
      window.__bindCursorHover = bindCursorHover;
    }

    // === NAV SCROLL ===
    window.addEventListener('scroll', () => {
      document.getElementById('nav').classList.toggle('scrolled', scrollY>60);
      document.getElementById('btt').classList.toggle('show', scrollY>500);
    });

    // === MOBILE MENU ===
    function toggleMenu(){ document.getElementById('navMenu').classList.toggle('open'); document.getElementById('hamburger').classList.toggle('active'); }
    function closeMenu(){ document.getElementById('navMenu').classList.remove('open'); document.getElementById('hamburger').classList.remove('active'); }

    // === SMOOTH SCROLL ===
    function smoothTo(sel){ document.querySelector(sel)?.scrollIntoView({behavior:'smooth'}); }

    // === SCROLL REVEAL ===
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if(e.isIntersecting) e.target.classList.add('vis'); });
    }, {threshold:.12});
    document.querySelectorAll('.r').forEach(el => obs.observe(el));
    document.querySelectorAll('[data-service]').forEach(btn=>btn.addEventListener('click',()=>{const s=btn.getAttribute('data-service'); const sel=document.getElementById('bService'); if(sel){sel.value=s; smoothTo('#booking');} else { window.location.href = (window.__ROOT__||'') + 'index.html?service='+encodeURIComponent(s)+'#booking'; }}));

    // === COUNTER ANIMATION ===
    const counterObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if(!e.isIntersecting) return;
        const el = e.target;
        const target = +el.dataset.count;
        const suffix = target >= 1000 ? '+' : '+';
        let current = 0;
        const step = target / 60;
        const timer = setInterval(() => {
          current += step;
          if(current >= target){ current=target; clearInterval(timer); }
          el.textContent = Math.floor(current).toLocaleString() + suffix;
        }, 25);
        counterObs.unobserve(el);
      });
    }, {threshold:.5});
    document.querySelectorAll('[data-count]').forEach(el => counterObs.observe(el));

    // === TIME SLOT ===
    let chosenTime = '';
    function pickTime(el){
      if(el.classList.contains('disabled')) return;
      document.querySelectorAll('.time-pill').forEach(p => p.classList.remove('active'));
      el.classList.add('active');
      chosenTime = el.textContent;
    }

    // === BOOK SERVICE PRE-FILL ===
    function bookService(name){
      document.getElementById('bService').value = name;
      smoothTo('#booking');
    }

    // === DATE MIN ===
    const bDate=document.getElementById('bDate'); if(bDate) bDate.setAttribute('min', new Date().toISOString().split('T')[0]);

    // === FORM SUBMIT (WhatsApp) ===
    const WHATSAPP_NUMBER = '917000898427';
    function closeModal(){
      const m = document.getElementById('modal');
      if(m) m.classList.remove('open');
    }
    function handleBooking(e){
      e.preventDefault();
      const name = document.getElementById('bName').value.trim();
      const phone = document.getElementById('bPhone').value.trim();
      const email = document.getElementById('bEmail').value.trim();
      const svc = document.getElementById('bService').value;
      const date = document.getElementById('bDate').value;
      const notes = document.getElementById('bNotes').value.trim();

      if(!name || !phone || !svc || !date){ alert('Please fill in your name, phone, service and date.'); return false; }
      if(phone.replace(/\D/g,'').length < 10){ alert('Please enter a valid phone number.'); return false; }
      if(!chosenTime){ alert('Please select a time slot.'); return false; }

      const prettyDate = new Date(date).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});
      const lines = [
        '*New Booking - SAKHI Beauty Studio*',
        '',
        '👤 *Name:* ' + name,
        '📞 *Phone:* ' + phone,
        '📧 *Email:* ' + (email || 'Not provided'),
        '💄 *Service:* ' + svc,
        '📅 *Date:* ' + prettyDate,
        '⏰ *Time:* ' + chosenTime
      ];
      if(notes) lines.push('📝 *Notes:* ' + notes);

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;

      const modalMsg = document.getElementById('modalMsg');
      if(modalMsg) modalMsg.textContent =
        `Thank you, ${name}! Your ${svc} booking for ${prettyDate} at ${chosenTime} is ready. WhatsApp is opening now — just press send to confirm.`;

      const modal = document.getElementById('modal');
      if(modal) modal.classList.add('open');

      // Open synchronously inside the click gesture so popup blockers allow it.
      const waWindow = window.open(waUrl, '_blank', 'noopener');
      if(!waWindow) window.location.href = waUrl;

      document.getElementById('bookingForm').reset();
      document.querySelectorAll('.time-pill').forEach(p => p.classList.remove('active'));
      chosenTime='';
      return false;
    }


    // === PREFILL SERVICE FROM QUERY ===
    (function(){
      const p=new URLSearchParams(location.search); const s=p.get('service');
      if(s){ const sel=document.getElementById('bService'); if(sel){ [...sel.options].forEach(o=>{ if(o.value.toLowerCase().includes(s.toLowerCase())) sel.value=o.value; }); if(!sel.value) { const opt=document.createElement('option'); opt.value=s; opt.textContent=s; opt.selected=true; sel.appendChild(opt);} setTimeout(()=>smoothTo('#booking'), 600); } }
    })();

    // === ACTIVE NAV LINK ===
    (function(){
      const path = location.pathname.replace(/\\/g,'/').toLower();
      document.querySelectorAll('.nav-menu a[data-page]').forEach(a=>{
        const p=a.getAttribute('data-page');
        if(p && path.endsWith(p.toLower())) a.classList.add('active');
      });
    })();


    // === 3D TILT CARDS ===
    (function(){
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(reduce) return;
      const sel = '.svc-cell,.treat-card,.testi-card,.contact-card,.snav-card,.feat-item';
      function bindTilt(root=document){
        root.querySelectorAll(sel).forEach(card=>{
          if(card.__tiltBound) return; card.__tiltBound=true;
          let raf=null;
          const onMove=(e)=>{
            const r=card.getBoundingClientRect();
            const x=(e.clientX-r.left)/r.width;
            const y=(e.clientY-r.top)/r.height;
            const rx=(.5-y)*10;
            const ry=(x-.5)*12;
            card.style.setProperty('--mx',(x*100)+'%');
            card.style.setProperty('--my',(y*100)+'%');
            if(raf) cancelAnimationFrame(raf);
            raf=requestAnimationFrame(()=>{ card.style.transform=`perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px) scale(1.01)`; });
          };
          const onLeave=()=>{ if(raf) cancelAnimationFrame(raf); card.style.transform=''; card.style.removeProperty('--mx'); card.style.removeProperty('--my'); };
          card.addEventListener('mousemove', onMove);
          card.addEventListener('mouseleave', onLeave);
        });
      }
      bindTilt();
      window.__bindTilt = bindTilt;
    })();

    // === HERO 3D PARALLAX ===
    (function(){
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(reduce) return;
      const hero = document.querySelector('.hero, .page-hero');
      const content = document.querySelector('.hero-content, .page-hero-content');
      if(!hero || !content) return;
      let tx=0, ty=0, cx=0, cy=0;
      const shapes = hero.querySelectorAll('.shape3d');
      hero.addEventListener('mousemove', e=>{
        const r=hero.getBoundingClientRect();
        tx=((e.clientX-r.left)/r.width-.5);
        ty=((e.clientY-r.top)/r.height-.5);
      });
      hero.addEventListener('mouseleave', ()=>{ tx=0; ty=0; });
      (function anim(){
        cx += (tx-cx)*.06; cy += (ty-cy)*.06;
        content.style.transform = `rotateX(${(-cy*6).toFixed(2)}deg) rotateY(${(cx*6).toFixed(2)}deg) translateZ(0)`;
        shapes.forEach((s,i)=>{
          const d=(i+1)*8;
          const rot = s.dataset.rot ? parseFloat(s.dataset.rot) : 0;
          s.style.transform = `translate3d(${(-cx*d).toFixed(2)}px, ${(-cy*d).toFixed(2)}px, 0) rotate(${rot}deg)`;
        });
        requestAnimationFrame(anim);
      })();
    })();

    // === MAGNETIC BUTTONS ===
    (function(){
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(reduce) return;
      document.querySelectorAll('.btn-glow, .nav-cta, .wa-float, .btt').forEach(btn=>{
        btn.addEventListener('mousemove', e=>{
          const r=btn.getBoundingClientRect();
          const x=e.clientX-r.left-r.width/2;
          const y=e.clientY-r.top-r.height/2;
          btn.style.transform = `translate(${x*.15}px, ${y*.15}px)`;
        });
        btn.addEventListener('mouseleave', ()=>{ btn.style.transform=''; });
      });
    })();
