/* ============================================
   砼箴科技 — Shared JavaScript
   Particles, nav, scroll reveal, page awareness
   ============================================ */

(function(){
  'use strict';

  const isHome = document.body.classList.contains('home-page');
  const nav = document.querySelector('.nav');

  // ==========================================
  // 1. Particle Canvas (homepage only)
  // ==========================================
  if(isHome){
    const canvas = document.getElementById('particles');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouseX = 0, mouseY = 0;

    function resize(){
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    class Particle{
      constructor(){
        this.reset(true);
      }
      reset(init){
        this.x = init ? Math.random() * canvas.width : (Math.random() < 0.5 ? -10 : canvas.width + 10);
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 1.4 + 0.4;
        this.speedX = (Math.random() - 0.5) * 0.25;
        this.speedY = (Math.random() - 0.5) * 0.25;
        this.opacity = Math.random() * 0.4 + 0.08;
      }
      update(){
        this.x += this.speedX;
        this.y += this.speedY;

        // Subtle mouse pull
        const dx = mouseX - this.x;
        const dy = mouseY - this.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if(dist < 180){
          const force = (180 - dist) / 180 * 0.0025;
          this.speedX += dx * force;
          this.speedY += dy * force;
        }
        this.speedX *= 0.9995;
        this.speedY *= 0.9995;

        if(this.x < -20 || this.x > canvas.width+20 || this.y < -20 || this.y > canvas.height+20){
          this.reset(false);
        }
      }
      draw(){
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI*2);
        ctx.fillStyle = `rgba(139, 92, 246, ${this.opacity})`;
        ctx.fill();
      }
    }

    const count = Math.min(90, Math.floor((canvas.width * canvas.height) / 13000));
    for(let i=0; i<count; i++) particles.push(new Particle());

    window.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; });
    window.addEventListener('touchmove', e => {
      if(e.touches.length){ mouseX = e.touches[0].clientX; mouseY = e.touches[0].clientY; }
    }, {passive:true});

    function animate(){
      ctx.clearRect(0,0,canvas.width,canvas.height);

      // Draw connection lines
      for(let i=0; i<particles.length; i++){
        for(let j=i+1; j<particles.length; j++){
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if(dist < 110){
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(139, 92, 246, ${0.05 * (1 - dist/110)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      particles.forEach(p => { p.update(); p.draw(); });
      requestAnimationFrame(animate);
    }
    animate();
  }

  // ==========================================
  // 2. Nav scroll effect
  // ==========================================
  function updateNav(){
    if(!nav) return;
    if(window.scrollY > 40){
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', updateNav, {passive:true});
  updateNav(); // initial check

  // ==========================================
  // 3. Intersection Observer — fade-up
  // ==========================================
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -40px 0px',
    threshold: 0.08
  };

  const observer = new IntersectionObserver(function(entries){
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Observe all fade-up elements
  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

  // Auto-add fade-up to key blocks
  const autoReveal = document.querySelectorAll(
    '.feat-card, .stat-item, .preview-card, .card-white, .grid-card, ' +
    '.stat-card, .tl-card, .info-card, .quote-block, .sec-header, ' +
    '.card-wide, .value-item, .benefit, .empower-card, .card, .project-card'
  );
  autoReveal.forEach(el => {
    if(!el.classList.contains('fade-up')){
      el.classList.add('fade-up');
      observer.observe(el);
    }
  });

  // ==========================================
  // 4. Smooth scroll for all nav links
  // ==========================================
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', function(e){
      // Only smooth-scroll for same-page anchors
      const href = this.getAttribute('href');
      if(href && href.startsWith('#')){
        e.preventDefault();
        const target = document.querySelector(href);
        if(target){
          target.scrollIntoView({behavior:'smooth', block:'start'});
        }
      }
    });
  });

  // ==========================================
  // 5. Reduced motion: disable animations
  // ==========================================
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.querySelectorAll('.fade-up').forEach(el => {
      el.classList.add('visible');
      el.style.transition = 'none';
    });
  }

})();
