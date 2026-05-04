/* ============================================================
   BRISTOL PLANETARIUM — Main JavaScript
   Handles: Nav scroll, mobile menu, scroll reveal, quiz,
            accordion, star count, orbit canvas, counter anim
   ============================================================ */

/* ── Utility: wait for DOM ─────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {

  /* ── 1. Sticky nav: add .scrolled class ──────────────────── */
  const nav = document.querySelector('.site-nav');
  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 50);
    }, { passive: true });
  }

  /* ── 2. Mobile hamburger menu ────────────────────────────── */
  const toggle  = document.querySelector('.nav-toggle');
  const navList = document.querySelector('.nav-links');
  if (toggle && navList) {
    toggle.addEventListener('click', () => {
      const isOpen = navList.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen);
      /* Animate spans into X shape */
      const spans = toggle.querySelectorAll('span');
      if (isOpen) {
        spans[0].style.transform = 'translateY(7px) rotate(45deg)';
        spans[1].style.opacity   = '0';
        spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
      } else {
        spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      }
    });
    /* Close on link click */
    navList.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navList.classList.remove('open');
        toggle.setAttribute('aria-expanded', false);
        toggle.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      });
    });
  }

  /* ── 3. Highlight active nav link ───────────────────────── */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });

  /* ── 4. Scroll-reveal (IntersectionObserver) ─────────────── */
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          observer.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => observer.observe(el));
  }

  /* ── 5. Animated number counters ────────────────────────── */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    const countObserver = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          animateCount(e.target);
          countObserver.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => countObserver.observe(c));
  }

  function animateCount(el) {
    const target   = parseFloat(el.dataset.count);
    const suffix   = el.dataset.suffix || '';
    const prefix   = el.dataset.prefix || '';
    const duration = 2000;
    const start    = performance.now();
    const isFloat  = String(target).includes('.');

    function step(timestamp) {
      const progress = Math.min((timestamp - start) / duration, 1);
      /* Ease-out cubic */
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = eased * target;
      el.textContent = prefix + (isFloat ? value.toFixed(1) : Math.floor(value).toLocaleString()) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ── 6. Accordion (FAQ) ─────────────────────────────────── */
  document.querySelectorAll('.accordion-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.accordion-item');
      const isOpen = item.classList.contains('open');
      /* Close all */
      document.querySelectorAll('.accordion-item').forEach(i => i.classList.remove('open'));
      /* Toggle clicked */
      if (!isOpen) item.classList.add('open');
    });
  });

  /* ── 7. Quiz logic ──────────────────────────────────────── */
  const quizBtns = document.querySelectorAll('.quiz-btn[data-answer]');
  if (quizBtns.length) {
    quizBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        /* Disable all buttons once answered */
        quizBtns.forEach(b => b.disabled = true);
        const correct  = btn.dataset.answer === 'correct';
        const feedback = document.querySelector('.quiz-feedback');
        btn.classList.add(correct ? 'correct' : 'wrong');
        /* Mark the correct one green if user was wrong */
        if (!correct) {
          quizBtns.forEach(b => {
            if (b.dataset.answer === 'correct') b.classList.add('correct');
          });
        }
        if (feedback) {
          feedback.classList.add('show', correct ? 'success' : 'fail');
          feedback.innerHTML = correct
            ? '🎉 Correct! ' + (feedback.dataset.correct || 'Well done!')
            : '❌ Not quite! ' + (feedback.dataset.wrong || 'Try the next one!');
        }
        /* Re-enable "Next" button if present */
        const nextBtn = document.querySelector('.quiz-next');
        if (nextBtn) nextBtn.style.display = 'inline-flex';
      });
    });
  }

  /* ── 8. Planet orbit canvas visualiser ─────────────────── */
  const canvas = document.getElementById('orbit-canvas');
  if (canvas) {
    drawOrbits(canvas);
  }

  function drawOrbits(canvas) {
    const ctx = canvas.getContext('2d');
    canvas.width  = Math.min(700, canvas.parentElement.clientWidth);
    canvas.height = canvas.width;
    const cx = canvas.width  / 2;
    const cy = canvas.height / 2;
    const scale = canvas.width / 700;

    /* Sun */
    const planets = [
      { name: 'Mercury', r: 35*scale,  radius: 3*scale,   color: '#b5b5b5', speed: 4.7,  angle: 0.8 },
      { name: 'Venus',   r: 60*scale,  radius: 5*scale,   color: '#e8cda0', speed: 3.5,  angle: 1.5 },
      { name: 'Earth',   r: 85*scale,  radius: 5.5*scale, color: '#4b9cd3', speed: 2.9,  angle: 2.2 },
      { name: 'Mars',    r: 115*scale, radius: 4*scale,   color: '#c1440e', speed: 2.4,  angle: 3.0 },
      { name: 'Jupiter', r: 165*scale, radius: 11*scale,  color: '#c88b3a', speed: 1.3,  angle: 0.5 },
      { name: 'Saturn',  r: 215*scale, radius: 9*scale,   color: '#e4d191', speed: 0.97, angle: 1.1 },
      { name: 'Uranus',  r: 260*scale, radius: 7*scale,   color: '#7de8e8', speed: 0.68, angle: 4.0 },
      { name: 'Neptune', r: 305*scale, radius: 6.5*scale, color: '#5b7fde', speed: 0.54, angle: 5.0 }
    ];

    let lastTime = 0;
    const speedMult = 0.3; // animation speed

    function draw(timestamp) {
      const dt = (timestamp - lastTime) / 1000;
      lastTime = timestamp;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      /* Subtle space glow */
      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, canvas.width * 0.5);
      bg.addColorStop(0, 'rgba(45,16,96,0.15)');
      bg.addColorStop(1, 'transparent');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      /* Orbits */
      planets.forEach(p => {
        ctx.beginPath();
        ctx.arc(cx, cy, p.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(91,45,142,0.25)';
        ctx.lineWidth   = 1;
        ctx.stroke();
      });

      /* Sun */
      const sunGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 22*scale);
      sunGlow.addColorStop(0, '#fff9c4');
      sunGlow.addColorStop(0.3, '#ffd700');
      sunGlow.addColorStop(0.7, '#ff8c00');
      sunGlow.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(cx, cy, 22*scale, 0, Math.PI * 2);
      ctx.fillStyle = sunGlow;
      ctx.fill();
      /* Sun halo */
      ctx.beginPath();
      ctx.arc(cx, cy, 28*scale, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,215,0,0.08)';
      ctx.fill();

      /* Planets */
      planets.forEach(p => {
        p.angle += p.speed * speedMult * dt;
        const x = cx + Math.cos(p.angle) * p.r;
        const y = cy + Math.sin(p.angle) * p.r;

        /* Glow */
        const glow = ctx.createRadialGradient(x, y, 0, x, y, p.radius * 2.5);
        glow.addColorStop(0, p.color + 'cc');
        glow.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(x, y, p.radius * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();

        /* Planet body */
        ctx.beginPath();
        ctx.arc(x, y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        /* Saturn ring */
        if (p.name === 'Saturn') {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(0.4);
          ctx.scale(1, 0.35);
          ctx.beginPath();
          ctx.arc(0, 0, p.radius * 2.2, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(228,209,145,0.6)';
          ctx.lineWidth = 2.5*scale;
          ctx.stroke();
          ctx.restore();
        }

        /* Label */
        ctx.fillStyle = 'rgba(195,155,211,0.75)';
        ctx.font = `${9*scale}px 'Space Mono', monospace`;
        ctx.textAlign = 'center';
        ctx.fillText(p.name, x, y - p.radius - 5*scale);
      });

      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* ── 9. Smooth back-to-top on logo ──────────────────────── */
  document.querySelectorAll('a[href="#top"]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  /* ── 10. Generate extra twinkle stars dynamically ────────── */
  const starField = document.querySelector('.star-field');
  if (starField) {
    for (let i = 0; i < 80; i++) {
      const star = document.createElement('div');
      star.style.cssText = `
        position: absolute;
        left: ${Math.random() * 100}%;
        top:  ${Math.random() * 100}%;
        width: ${Math.random() * 2 + 0.5}px;
        height: ${Math.random() * 2 + 0.5}px;
        background: rgba(255,255,255,${Math.random() * 0.7 + 0.3});
        border-radius: 50%;
        animation: twinkle ${Math.random() * 6 + 4}s ease-in-out infinite alternate;
        animation-delay: ${Math.random() * 8}s;
      `;
      starField.appendChild(star);
    }
  }

  /* ── 11. Planet page: atmosphere bar animation ───────────── */
  document.querySelectorAll('.atmo-bar').forEach(bar => {
    const target = bar.dataset.width || '50';
    bar.style.width = '0%';
    setTimeout(() => {
      bar.style.transition = 'width 1.5s ease';
      bar.style.width = target + '%';
    }, 600);
  });

  /* ── 12. Copy coords easter egg (Easter egg on solar sys) ── */
  const coordEl = document.getElementById('milky-way-coords');
  if (coordEl) {
    coordEl.addEventListener('click', () => {
      navigator.clipboard?.writeText(coordEl.textContent).then(() => {
        const orig = coordEl.textContent;
        coordEl.textContent = 'Copied! ✓';
        coordEl.style.color = '#00e5ff';
        setTimeout(() => {
          coordEl.textContent = orig;
          coordEl.style.color = '';
        }, 2000);
      });
    });
    coordEl.style.cursor = 'pointer';
    coordEl.title = 'Click to copy';
  }

});
