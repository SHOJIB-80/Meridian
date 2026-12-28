/* MERIDIAN — Option B motion system. GSAP/Lenis are progressive enhancements. */
(() => {
  'use strict';

  const nav = document.getElementById('nav');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const gsap = window.gsap;
  const hasScrollMotion = !!(gsap && window.ScrollTrigger);
  const canPin = hasScrollMotion && !prefersReduced && window.innerWidth > 900;
  const root = document.documentElement;

  if (!hasScrollMotion || prefersReduced) root.classList.add('motion-fallback');

  // One brief split-curtain intro per browser session; never force it for reduced motion.
  const intro = document.querySelector('.intro-curtain');
  if (intro && !prefersReduced) {
    let showIntro = false;
    try {
      showIntro = !sessionStorage.getItem('meridian-intro-seen');
      if (showIntro) sessionStorage.setItem('meridian-intro-seen', '1');
    } catch (_) {
      showIntro = false;
    }
    if (showIntro) {
      intro.classList.add('is-playing');
      const counter = intro.querySelector('.intro-counter');
      const start = performance.now();
      const countFrame = (now) => {
        const ratio = Math.min(1, (now - start) / 540);
        if (counter) counter.textContent = String(Math.round(ratio * 100)).padStart(2, '0');
        if (ratio < 1) requestAnimationFrame(countFrame);
      };
      requestAnimationFrame(countFrame);
      window.setTimeout(() => intro.classList.add('is-exiting'), 250);
      window.setTimeout(() => intro.classList.remove('is-playing', 'is-exiting'), 850);
    }
  }

  // Mobile navigation is functional and keyboard/assistive-tech state stays in sync.
  const menuButton = document.querySelector('.nav-menu-btn');
  const navLinks = document.querySelector('.nav-links');
  if (nav && menuButton && navLinks) {
    menuButton.addEventListener('click', () => {
      const open = nav.classList.toggle('menu-open');
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    });
    navLinks.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
      nav.classList.remove('menu-open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation menu');
    }));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('menu-open')) {
        nav.classList.remove('menu-open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.focus();
      }
    });
  }

  const updateNavScroll = () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', updateNavScroll, { passive: true });
  updateNavScroll();

  window.addEventListener('load', () => {
    window.setTimeout(() => document.getElementById('heroHeadline')?.classList.add('revealed'), 120);
  });

  // Existing reveal and number-count interactions.
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

    const countObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('.count').forEach((el) => countObserver.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'));
    document.querySelectorAll('.count').forEach(animateCount);
  }

  function animateCount(el) {
    const target = parseFloat(el.dataset.target || '0');
    const decimals = parseInt(el.dataset.decimal || '0', 10);
    const duration = prefersReduced ? 0 : 1400;
    const start = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    function tick(now) {
      const p = duration ? Math.min((now - start) / duration, 1) : 1;
      const val = target * ease(p);
      el.textContent = decimals ? val.toFixed(decimals) : Math.floor(val).toString();
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = decimals ? target.toFixed(decimals) : target.toString();
    }
    requestAnimationFrame(tick);
  }

  // Lenis is wired to GSAP's ticker so scroll-linked animations stay in sync.
  let lenis = null;
  if (!prefersReduced && hasScrollMotion && window.Lenis) {
    try {
      lenis = new window.Lenis({
        duration: 1.05,
        smoothWheel: true,
        wheelMultiplier: 0.9,
        touchMultiplier: 1.15,
        syncTouch: false
      });
      if (hasScrollMotion) {
        lenis.on('scroll', window.ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
      } else {
        lenis.start();
      }
    } catch (error) {
      console.warn('Lenis unavailable; native scrolling remains enabled.', error);
      lenis = null;
    }
  }

  // FAQ accordion.
  document.querySelectorAll('.faq-item').forEach((item) => {
    const question = item.querySelector('.faq-q');
    const answer = item.querySelector('.faq-a');
    if (!question || !answer) return;
    question.addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach((openItem) => {
        openItem.classList.remove('open');
        const openAnswer = openItem.querySelector('.faq-a');
        if (openAnswer) openAnswer.style.maxHeight = null;
        const openQuestion = openItem.querySelector('.faq-q');
        if (openQuestion) openQuestion.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('open');
        answer.style.maxHeight = `${answer.scrollHeight}px`;
        question.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // In-page links use Lenis when present; native anchors remain available otherwise.
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      nav?.classList.remove('menu-open');
      menuButton?.setAttribute('aria-expanded', 'false');
      if (lenis) lenis.scrollTo(target, { offset: -84, duration: 1.1 });
      else target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    });
  });

  // Existing hero and decorative parallax; skip when motion is reduced.
  const heroImg = document.querySelector('.hero-visual img');
  const povBg = document.querySelector('.pov-bg-text');
  const finalBg = document.querySelector('.final-cta-bg');
  if (!prefersReduced) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (!hasScrollMotion && heroImg && y < window.innerHeight * 1.2) {
        heroImg.style.transform = `scale(1) translateY(${y * 0.08}px)`;
      }
      if (!hasScrollMotion && povBg) povBg.style.transform = `translateY(-50%) translateX(${y * 0.05}px)`;
      const cta = document.querySelector('.final-cta');
      if (!hasScrollMotion && finalBg && cta) finalBg.style.transform = `translateX(${(y - cta.offsetTop) * 0.05}px)`;
    }, { passive: true });
  }

  // Service rows keep their original warm hover cue.
  document.querySelectorAll('.service-row').forEach((row) => {
    row.addEventListener('mouseenter', () => { row.style.background = 'var(--paper)'; });
    row.addEventListener('mouseleave', () => { row.style.background = ''; });
  });

  // The learning stages reveal details with pointer or keyboard focus, even without GSAP.
  const loopVisual = document.querySelector('.loop-visual');
  if (loopVisual) {
    const loopNodes = [...loopVisual.querySelectorAll('.loop-node')];
    const tooltip = loopVisual.querySelector('.loop-tooltip');
    const tooltipTitle = loopVisual.querySelector('.loop-tooltip-title');
    const tooltipCopy = loopVisual.querySelector('.loop-tooltip-copy');
    const showLoopStep = (node) => {
      if (!tooltip || !tooltipTitle || !tooltipCopy) return;
      tooltipTitle.textContent = node.dataset.title || '';
      tooltipCopy.textContent = node.dataset.detail || '';
      tooltip.setAttribute('aria-hidden', 'false');
      loopVisual.classList.add('has-detail');
      loopNodes.forEach((step) => step.classList.toggle('is-active', step === node));
    };
    const hideLoopStep = () => {
      if (!tooltip) return;
      tooltip.setAttribute('aria-hidden', 'true');
      loopVisual.classList.remove('has-detail');
      loopNodes.forEach((step) => step.classList.remove('is-active'));
    };
    loopNodes.forEach((node) => {
      node.addEventListener('pointerenter', () => showLoopStep(node));
      node.addEventListener('focus', () => showLoopStep(node));
    });
    loopVisual.addEventListener('pointerleave', () => {
      if (!loopNodes.includes(document.activeElement)) hideLoopStep();
    });
    loopVisual.addEventListener('focusout', (event) => {
      if (!loopVisual.contains(event.relatedTarget) && !loopNodes.some((node) => node.matches(':hover'))) hideLoopStep();
    });
    loopVisual.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') hideLoopStep();
    });
  }

  if (!hasScrollMotion) return;
  gsap.registerPlugin(window.ScrollTrigger);
  const ScrollTrigger = window.ScrollTrigger;
  const isWide = () => window.innerWidth > 900 && !prefersReduced;

  // Context-aware navbar over ink and vermilion sections.
  const themeSections = [
    ...document.querySelectorAll('.pov, .featured, .cases, .loop, .footer')
  ];
  themeSections.forEach((section) => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 86px',
      end: 'bottom 86px',
      onEnter: () => { nav?.classList.add('nav-on-dark'); nav?.classList.remove('nav-on-signal'); },
      onEnterBack: () => { nav?.classList.add('nav-on-dark'); nav?.classList.remove('nav-on-signal'); },
      onLeave: () => nav?.classList.remove('nav-on-dark'),
      onLeaveBack: () => nav?.classList.remove('nav-on-dark')
    });
  });
  const cta = document.querySelector('.final-cta');
  if (cta) ScrollTrigger.create({
    trigger: cta,
    start: 'top 86px',
    end: 'bottom 86px',
    onEnter: () => { nav?.classList.remove('nav-on-dark'); nav?.classList.add('nav-on-signal'); },
    onEnterBack: () => { nav?.classList.remove('nav-on-dark'); nav?.classList.add('nav-on-signal'); },
    onLeave: () => nav?.classList.remove('nav-on-signal'),
    onLeaveBack: () => nav?.classList.remove('nav-on-signal')
  });

  // Keep section-based colors, but skip all motion when reduced motion is requested.
  if (prefersReduced) {
    ScrollTrigger.refresh();
    return;
  }

  // Short lift/fade headline reveals keep every line readable while scrolling.
  document.querySelectorAll('.display:not(#heroHeadline)').forEach((title) => {
    title.classList.add('motion-title');
    gsap.fromTo(title,
      { y: 18, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: .68, ease: 'power2.out',
        scrollTrigger: { trigger: title, start: 'top 90%', once: true } }
    );
  });
  document.querySelectorAll('.featured-visual, .case-panel .img, .team-card .img').forEach((frame) => {
    const image = frame.querySelector('img');
    if (!image) return;
    frame.classList.add('motion-image');
    gsap.fromTo(image,
      { clipPath: 'inset(0 0 100% 0)', scale: 1.08 },
      { clipPath: 'inset(0 0 0% 0)', scale: 1, duration: 1.15, ease: 'power3.out',
        scrollTrigger: { trigger: frame, start: 'top 88%', once: true } }
    );
  });

  // Hero photograph expands to the viewport edge as it approaches the fold.
  const heroVisual = document.querySelector('.hero-visual');
  if (heroVisual && isWide()) {
    gsap.fromTo(heroVisual,
      { clipPath: 'inset(0 2.3vw 0 2.3vw round 3px)' },
      { clipPath: 'inset(0 0 0 0 round 0px)', width: '100vw', marginLeft: 'calc(50% - 50vw)', borderRadius: 0,
        ease: 'none', scrollTrigger: { trigger: heroVisual, start: 'top 80%', end: 'top 24%', scrub: 0.8, invalidateOnRefresh: true } }
    );
    const seal = document.querySelector('.hero-seal svg');
    if (seal) gsap.to(seal, { rotation: 360, duration: 28, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });
  }

  // Briefly pin the selected-work band and scrub its cards horizontally on desktop.
  const casesPin = document.querySelector('.cases-pin');
  const casesTrack = document.querySelector('.cases-track');
  const casesViewport = document.querySelector('.cases-track-viewport');
  const progressBar = document.querySelector('.cases-progress i');
  const progressLabel = document.querySelector('.cases-progress-label');
  const prevCaseButton = document.querySelector('.cases-prev');
  const nextCaseButton = document.querySelector('.cases-next');
  if (casesPin && casesTrack && casesViewport && isWide()) {
    const getTravel = () => Math.max(0, casesTrack.scrollWidth - window.innerWidth);
    let requestedCaseIndex = null;
    const casesTween = gsap.to(casesTrack, {
      x: () => -getTravel(),
      ease: 'none',
      scrollTrigger: {
        trigger: casesPin,
        start: 'top top',
        end: () => `+=${getTravel()}`,
        pin: true,
        pinSpacing: true,
        scrub: 0.85,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate(self) {
          const progress = self.progress;
          if (progressBar) progressBar.style.width = `${progress * 100}%`;
          if (progressLabel) {
            const cards = casesTrack.querySelectorAll('.case-panel');
            const count = cards.length;
            const active = Math.min(count, Math.round(progress * Math.max(0, count - 1)) + 1);
            progressLabel.textContent = `${String(active).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
            if (prevCaseButton) prevCaseButton.disabled = active <= 1;
            if (nextCaseButton) nextCaseButton.disabled = active >= count;
            if (requestedCaseIndex === active - 1) requestedCaseIndex = null;
          }
        }
      }
    });
    const casesTrigger = casesTween.scrollTrigger;
    const navigateCase = (direction) => {
      if (!casesTrigger) return;
      const cards = [...casesTrack.querySelectorAll('.case-panel')];
      if (!cards.length) return;
      const current = requestedCaseIndex ?? Math.round(casesTrigger.progress * Math.max(0, cards.length - 1));
      const next = Math.max(0, Math.min(cards.length - 1, current + direction));
      requestedCaseIndex = next;
      const trackRect = casesTrack.getBoundingClientRect();
      const cardRect = cards[next].getBoundingClientRect();
      const centerInTrack = cardRect.left - trackRect.left + cardRect.width / 2;
      const desiredX = window.innerWidth / 2 - centerInTrack;
      const travel = getTravel();
      const progress = travel ? Math.max(0, Math.min(1, -desiredX / travel)) : 0;
      const targetY = casesTrigger.start + (casesTrigger.end - casesTrigger.start) * progress;
      if (lenis) lenis.scrollTo(targetY, { duration: 0.8 });
      else window.scrollTo({ top: targetY, behavior: 'smooth' });
    };
    prevCaseButton?.addEventListener('click', () => navigateCase(-1));
    nextCaseButton?.addEventListener('click', () => navigateCase(1));
    casesPin.addEventListener('keydown', (event) => {
      const count = casesTrack.querySelectorAll('.case-panel').length;
      if (event.key === 'ArrowLeft') { event.preventDefault(); navigateCase(-1); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); navigateCase(1); }
      else if (event.key === 'Home') { event.preventDefault(); navigateCase(-count); }
      else if (event.key === 'End') { event.preventDefault(); navigateCase(count); }
    });
  }

  // Timeline progress line and active method phases.
  const methodTimeline = document.querySelector('.method-timeline');
  if (methodTimeline) {
    ScrollTrigger.create({
      trigger: methodTimeline,
      start: 'top 68%',
      end: 'bottom 66%',
      scrub: true,
      onUpdate(self) { methodTimeline.style.setProperty('--method-progress', self.progress); }
    });
    methodTimeline.querySelectorAll('.method-step').forEach((step) => {
      ScrollTrigger.create({
        trigger: step,
        start: 'top 58%',
        end: 'bottom 42%',
        toggleClass: { targets: step, className: 'is-active' }
      });
    });
  }

  // Rotating editorial marquee responds gently to scroll direction and velocity.
  const marqueeDrifts = [...document.querySelectorAll('.marquee')].map((marquee) =>
    gsap.to(marquee, { xPercent: -50, duration: 34, ease: 'none', repeat: -1 })
  );
  if (marqueeDrifts.length) ScrollTrigger.create({
    trigger: document.documentElement,
    start: 0,
    end: () => ScrollTrigger.maxScroll(window),
    onUpdate(self) {
      const velocity = self.getVelocity();
      const direction = velocity < -30 ? -1 : 1;
      const boost = Math.min(1.8, 1 + Math.abs(velocity) / 5000);
      marqueeDrifts.forEach((drift) => gsap.to(drift, { timeScale: direction * boost, duration: .45, overwrite: true }));
    }
  });

  // One signal point follows the visible loop; the aligned stages illuminate in sequence.
  if (loopVisual && !prefersReduced) {
    const orbit = loopVisual.querySelector('.orbit-path');
    if (orbit) gsap.to(orbit, { rotation: 360, duration: 28, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });
    const nodes = [...loopVisual.querySelectorAll('.loop-node')];
    if (nodes.length) {
      const pulse = gsap.timeline({ repeat: -1, repeatDelay: .1 });
      nodes.forEach((node) => {
        pulse.call(() => node.classList.add('is-pulsing'))
          .to({}, { duration: .55 })
          .call(() => node.classList.remove('is-pulsing'));
      });
    }
  }

  // Magnetic CTA movement: small amplitude, mouse-only.
  if (finePointer && !prefersReduced) {
    document.querySelectorAll('.btn-primary, .nav-cta').forEach((button) => {
      const xTo = gsap.quickTo(button, 'x', { duration: .35, ease: 'power3.out' });
      const yTo = gsap.quickTo(button, 'y', { duration: .35, ease: 'power3.out' });
      button.addEventListener('pointermove', (event) => {
        const box = button.getBoundingClientRect();
        xTo((event.clientX - box.left - box.width / 2) * .12);
        yTo((event.clientY - box.top - box.height / 2) * .12);
      });
      button.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  }

  // Cursor badge on portfolio cards; disabled for touch and reduced motion.
  const cursorBadge = document.querySelector('.cursor-badge');
  if (cursorBadge && finePointer && !prefersReduced) {
    const xTo = gsap.quickTo(cursorBadge, 'x', { duration: .22, ease: 'power3.out' });
    const yTo = gsap.quickTo(cursorBadge, 'y', { duration: .22, ease: 'power3.out' });
    document.querySelectorAll('.case-panel').forEach((card) => {
      card.addEventListener('pointerenter', () => {
        cursorBadge.classList.add('is-visible');
        card.style.cursor = 'none';
      });
      card.addEventListener('pointerleave', () => {
        cursorBadge.classList.remove('is-visible');
        card.style.cursor = '';
      });
      card.addEventListener('pointermove', (event) => {
        xTo(event.clientX - cursorBadge.offsetWidth / 2); yTo(event.clientY - cursorBadge.offsetHeight / 2);
      });
    });
  }

  // Service preview plate borrows each row's real copy, avoiding fabricated KPI data.
  const preview = document.querySelector('.service-preview');
  if (preview && finePointer && !prefersReduced && window.innerWidth > 900) {
    const previewTitle = preview.querySelector('.preview-title');
    const previewOutcome = preview.querySelector('.preview-outcome');
    const xTo = gsap.quickTo(preview, 'x', { duration: .28, ease: 'power3.out' });
    const yTo = gsap.quickTo(preview, 'y', { duration: .28, ease: 'power3.out' });
    document.querySelectorAll('.service-row').forEach((row) => {
      row.addEventListener('pointerenter', () => {
        previewTitle.textContent = row.querySelector('h3')?.textContent || '';
        previewOutcome.textContent = row.querySelector('.outcome')?.textContent || '';
        preview.classList.add('is-visible');
      });
      row.addEventListener('pointerleave', () => preview.classList.remove('is-visible'));
      row.addEventListener('pointermove', (event) => {
        xTo(Math.min(window.innerWidth - 264, Math.max(12, event.clientX + 24)));
        yTo(Math.min(window.innerHeight - 112, Math.max(12, event.clientY - 42)));
      });
    });
  }

  // Soft pointer-following glow on dark editorial bands.
  if (finePointer && !prefersReduced) {
    document.querySelectorAll('.pov, .featured, .cases, .method, .loop, .final-cta').forEach((section) => {
      section.addEventListener('pointermove', (event) => {
        const box = section.getBoundingClientRect();
        section.style.setProperty('--spot-x', `${event.clientX - box.left}px`);
        section.style.setProperty('--spot-y', `${event.clientY - box.top}px`);
      }, { passive: true });
    });
  }

  // One refresh after fonts/layout settle, and again after viewport changes.
  window.addEventListener('load', () => window.setTimeout(() => ScrollTrigger.refresh(), 80), { once: true });
})();
