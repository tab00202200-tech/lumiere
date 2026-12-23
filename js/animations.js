// ---------- GSAP + ScrollTrigger ----------
gsap.registerPlugin(ScrollTrigger);

// wrap every letter in a span so each one can animate on its own
function splitChars(el) {
  const text = el.textContent;
  el.setAttribute('aria-label', text);
  el.innerHTML = [...text].map(ch => ch === ' ' ? ' ' : `<span class="char" aria-hidden="true">${ch}</span>`).join('');
  return el.querySelectorAll('.char');
}

// fade a group in from below when its container reaches the screen
function reveal(targets, container, vars = {}) {
  gsap.from(targets, {
    opacity: 0, y: 40, duration: .9, ease: 'power3.out', stagger: .12, clearProps: 'transform,opacity',
    scrollTrigger: { trigger: container, start: 'top 85%', once: true },
    ...vars
  });
}

const motion = gsap.matchMedia();

motion.add('(prefers-reduced-motion: no-preference)', () => {

  // 1) home intro
  gsap.timeline({ defaults: { ease: 'power3.out', duration: .9, clearProps: 'transform,opacity' } })
    .from('.hero__text h1', { opacity: 0, y: 40 })
    .from('.hero__text p, .hero__cta', { opacity: 0, y: 24, stagger: .12 }, '-=.6')
    .from('.hero__plate', { opacity: 0, scale: .92 }, '-=.7')
    .from('.pick', { opacity: 0, x: 40 }, '-=.6')
    .from('.cakes li', { opacity: 0, y: 30, stagger: .1 }, '-=.5')
    .from('.cakes-arrow', { opacity: 0, scale: .6, stagger: .1 }, '-=.4');

  // 2) menu
  const letters = splitChars(document.querySelector('.menu__title'));
  gsap.from(letters, {
    opacity: 0, y: 30, rotate: 4, duration: .6, ease: 'back.out(1.7)', stagger: .05,
    scrollTrigger: { trigger: '.menu__title', start: 'top 85%', once: true }
  });
  reveal('.menu__sub, .filters', '.menu__sub');

  gsap.set('.card', { opacity: 0, y: 40 });
  ScrollTrigger.batch('.card', {
    start: 'top 90%', once: true,
    onEnter: batch => gsap.to(batch, { opacity: 1, y: 0, duration: .8, ease: 'power3.out', stagger: .12, clearProps: 'transform,opacity' })
  });

  // 3) about
  reveal('.about__arch', '.about__arch', { x: -60, y: 0 });
  reveal('.about__content > :not(.about__features)', '.about__content');
  reveal('.about__features li', '.about__features', { y: 24, stagger: .1 });

  // 4) contact
  reveal('.contact__cake--strawberry', '.contact__cake--strawberry', { x: 80, y: 0, duration: 1 });
  reveal('.contact__cake--velvet', '.contact__cake--velvet', { x: -80, y: 0, duration: 1 });
  reveal('.contact__head > *', '.contact__head');
  reveal('.contact__info', '.contact__info');
  reveal('.contact__form', '.contact__form');

  // 5) progress bar at the top
  gsap.to('#progress', {
    scaleX: 1, ease: 'none',
    scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: .3 }
  });
});

// parallax on the home background (desktop only)
motion.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
  gsap.to('.hero', {
    backgroundPosition: '50% 65%', ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });
});

// images change the page height, so re-measure once everything has loaded
window.addEventListener('load', () => ScrollTrigger.refresh());