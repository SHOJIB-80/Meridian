/* =========================================================
   NAVIGATION — scroll state
   ========================================================= */
const nav = document.getElementById('nav');
const onScroll = () => {
  if (window.scrollY > 40) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* =========================================================
   HERO — headline reveal
   ========================================================= */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('heroHeadline').classList.add('revealed');
  }, 120);
});

/* =========================================================
   INTERSECTION OBSERVER — reveals
   ========================================================= */
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* =========================================================
   COUNTER ANIMATION
   ========================================================= */
const counters = document.querySelectorAll('.count');
const counterIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCount(entry.target);
      counterIO.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
counters.forEach(c => counterIO.observe(c));

function animateCount(el) {
  const target = parseFloat(el.dataset.target);
  const decimals = parseInt(el.dataset.decimal || '0', 10);
  const duration = 1400;
  const start = performance.now();
  const ease = t => 1 - Math.pow(1 - t, 3);

  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const val = target * ease(p);
    el.textContent = decimals ? val.toFixed(decimals) : Math.floor(val).toString();
    if (p < 1) requestAnimationFrame(tick);
    else el.textContent = decimals ? target.toFixed(decimals) : target.toString();
  }
  requestAnimationFrame(tick);
}

/* =========================================================
   FAQ ACCORDION
   ========================================================= */
document.querySelectorAll('.faq-item').forEach(item => {
  const q = item.querySelector('.faq-q');
  const a = item.querySelector('.faq-a');
  q.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(o => {
      o.classList.remove('open');
      o.querySelector('.faq-a').style.maxHeight = null;
    });
    if (!isOpen) {
      item.classList.add('open');
      a.style.maxHeight = a.scrollHeight + 'px';
    }
  });
});

/* =========================================================
   SMOOTH ANCHOR SCROLL
   ========================================================= */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length > 1) {
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
});

/* =========================================================
   SUBTLE PARALLAX — hero image
   ========================================================= */
const heroImg = document.querySelector('.hero-visual img');
const povBg = document.querySelector('.pov-bg-text');
const finalBg = document.querySelector('.final-cta-bg');
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefersReduced && heroImg) {
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y < window.innerHeight * 1.2) {
      heroImg.style.transform = `scale(1) translateY(${y * 0.08}px)`;
    }
    if (povBg) povBg.style.transform = `translateY(-50%) translateX(${y * 0.05}px)`;
    if (finalBg) finalBg.style.transform = `translateX(${(y - document.querySelector('.final-cta').offsetTop) * 0.05}px)`;
  }, { passive: true });
}

/* =========================================================
   SERVICE ROWS — subtle hover lift
   ========================================================= */
document.querySelectorAll('.service-row').forEach(row => {
  row.addEventListener('mouseenter', () => {
    row.style.background = 'var(--paper)';
  });
  row.addEventListener('mouseleave', () => {
    row.style.background = '';
  });
});
