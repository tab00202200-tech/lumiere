// Hamburger menu (mobile + tablet)
const toggle = document.getElementById('navToggle');
const menu = document.getElementById('navMenu');

function setMenu(open) {
  menu.classList.toggle('is-open', open);
  toggle.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// ---------- Cake selector ----------
const CAKES = {
  strawberry: { name: 'Strawberry Cream Cake:', price: '$100', alt: 'Strawberry cream cake slice on a white plate',
    desc: 'Soft vanilla sponge layered with fresh strawberries and smooth whipped cream, made for a sweet little moment.' },
  blueberry:  { name: 'Blueberry Cheesecake:', price: '$120', alt: 'Chocolate-glazed layer cake with blueberries',
    desc: 'Creamy cheesecake with blueberry topping.' },
  chocolate:  { name: 'Chocolate Cake:', price: '$150', alt: 'Chocolate mousse cake with chocolate shavings',
    desc: 'Rich chocolate layers with smooth ganache.' },
  pistachio:  { name: 'Pistachio Cake:', price: '$180', alt: 'Pistachio layer cake with cream and crushed pistachios',
    desc: 'Delicate vanilla sponge with creamy pistachio filling.' }
};

const featured = document.getElementById('featured');
const pickEls = [pickName, pickDesc, pickPrice];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let current = 'strawberry';

function selectCake(id, button) {
  if (id === current) return;
  const cake = CAKES[id];
  const from = button.querySelector('img').getBoundingClientRect(); // where the plate is now
  current = id;

  document.querySelectorAll('.cake').forEach(b => {
    const on = b === button;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', on);
  });

  // swap the big plate, then fly it in from the clicked thumbnail
  featured.src = `images/plates/${id}.png`;
  featured.dataset.cake = id;
  featured.alt = cake.alt;
  pickName.textContent = cake.name;
  pickDesc.textContent = cake.desc;
  pickPrice.textContent = cake.price;

  if (reduceMotion.matches) return;
  const to = featured.getBoundingClientRect();
  const dx = from.left - to.left, dy = from.top - to.top, s = from.width / to.width;
  featured.style.transformOrigin = '0 0';
  featured.animate(
    [{ transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: .5 }, { transform: 'none', opacity: 1 }],
    { duration: 650, easing: 'cubic-bezier(.22, .9, .3, 1)' }
  );
  pickEls.forEach((el, i) => el.animate(
    [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
    { duration: 450, delay: 120 + i * 60, easing: 'ease-out', fill: 'backwards' }
  ));
}

document.querySelectorAll('.cake').forEach(b => b.addEventListener('click', () => selectCake(b.dataset.id, b)));

// ---------- Search panel ----------
const searchToggle = document.getElementById('searchToggle');
const searchPanel = document.getElementById('searchPanel');
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');

function renderResults(query = '') {
  const q = query.trim().toLowerCase();
  const hits = Object.entries(CAKES).filter(([, c]) => !q || (c.name + ' ' + c.desc).toLowerCase().includes(q));
  searchResults.innerHTML = hits.length
    ? hits.map(([id, c]) => `<li><button type="button" data-id="${id}">${c.name.replace(/:$/, '')} <b>${c.price}</b></button></li>`).join('')
    : '<li class="search__empty">No cakes found</li>';
}

function setSearch(open) {
  searchPanel.hidden = !open;
  searchToggle.setAttribute('aria-expanded', open);
  if (open) { renderResults(); searchInput.value = ''; searchInput.focus(); }
}

searchToggle.addEventListener('click', e => {
  e.stopPropagation();
  setMenu(false);
  setSearch(searchPanel.hidden);
});
searchInput.addEventListener('input', () => renderResults(searchInput.value));
searchResults.addEventListener('click', e => {
  const item = e.target.closest('button[data-id]');
  if (!item) return;
  selectCake(item.dataset.id, document.querySelector(`.cake[data-id="${item.dataset.id}"]`));
  setSearch(false);
});
document.addEventListener('click', e => { if (!searchPanel.hidden && !searchPanel.contains(e.target)) setSearch(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setSearch(false); });

// ---------- Login / Sign up dialog ----------
const authDialog = document.getElementById('authDialog');
const authForm = document.getElementById('authForm');
const authMsg = document.getElementById('authMsg');
const MODES = {
  login:  { title: 'Login',   submit: 'Login',   text: 'New here?',            other: 'signup', otherLabel: 'Sign up', name: false },
  signup: { title: 'Sign up', submit: 'Sign up', text: 'Already have an account?', other: 'login',  otherLabel: 'Login',   name: true }
};
let authMode = 'login';

function setAuthMode(mode) {
  const m = MODES[mode];
  authMode = mode;
  authTitle.textContent = m.title;
  authSubmit.textContent = m.submit;
  authSwitchText.textContent = m.text;
  authSwitch.textContent = m.otherLabel;
  nameRow.hidden = confirmRow.hidden = !m.name;
  nameRow.querySelector('input').required = confirmRow.querySelector('input').required = m.name;
  authMsg.textContent = '';
  authForm.reset();
}

document.querySelectorAll('[data-auth]').forEach(b => b.addEventListener('click', () => {
  setMenu(false);
  setSearch(false);
  setAuthMode(b.dataset.auth);
  authDialog.showModal();
}));
authSwitch.addEventListener('click', () => setAuthMode(MODES[authMode].other));
authClose.addEventListener('click', () => authDialog.close());
authDialog.addEventListener('click', e => { if (e.target === authDialog) authDialog.close(); });
authForm.addEventListener('submit', e => {
  e.preventDefault();
  if (authMode === 'signup' && authForm.password.value !== authForm.confirm.value) {
    authMsg.textContent = "Passwords don't match.";
    return;
  }
  authMsg.textContent = authMode === 'login' ? 'Welcome back!' : 'Thanks for signing up!';
});

// ---------- Header stays on top while scrolling ----------
const navBar = document.querySelector('.nav');
const onScroll = () => navBar.classList.toggle('is-scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- Highlight the link of the section on screen ----------
const navLinks = document.querySelectorAll('.nav__links a[href^="#"]');
function setActiveLink() {
  
  
  const line = window.scrollY + window.innerHeight * 0.35;
  const aboutTop = document.getElementById('about').offsetTop;
  const menuTop = document.getElementById('our-menu').offsetTop;
  const contactTop = document.getElementById('contact').offsetTop;
  const current = line >= contactTop ? '#contact' : line >= aboutTop ? '#about' : line >= menuTop ? '#our-menu' : '#home';
  
  navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === current));
}
window.addEventListener('scroll', setActiveLink, { passive: true });
setActiveLink();



// ---------- Reveal on scroll ----------
window.addEventListener('DOMContentLoaded', () => {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

      document.querySelectorAll('.menu__title, .menu__sub, .filters, .card, .about__arch, .about__content > *, .contact__cake, .contact__head > *, .contact__info, .contact__form').forEach((el, i) => {
    el.classList.add('reveal');
    el.style.setProperty('--delay', `${(i % 3) * 0.12}s`);
    io.observe(el);
  });
});

// ---------- Fade the cards in when the filter changes ----------
document.getElementById('filters').addEventListener('click', e => {
  if (!e.target.closest('.pill')) return;
  requestAnimationFrame(() => {
    document.querySelectorAll('.card').forEach((card, i) => {
      card.style.setProperty('--delay', `${(i % 3) * 0.08}s`);
      card.classList.add('reveal', 'is-visible');
    });
  });
});

// ---------- Contact form ----------
const contactForm = document.getElementById('contactForm');
const contactToast = document.getElementById('toast');
let contactToastTimer;

function showContactToast(text) {
  contactToast.textContent = text;
  contactToast.classList.add('toast--top', 'is-show');
  clearTimeout(contactToastTimer);
  contactToastTimer = setTimeout(() => {
    contactToast.classList.remove('is-show');
    setTimeout(() => contactToast.classList.remove('toast--top'), 400);
  }, 3000);
}

contactForm.addEventListener('submit', e => {
  e.preventDefault();
  if (!contactForm.checkValidity()) {
    showContactToast('Please fill in all the fields.');
    return;
  }
  // No server yet: this only confirms the form works.
  showContactToast('Thank you! We will get back to you soon.');
  contactForm.reset();
});

// ---------- Cake arrows ----------
const cakeIds = Object.keys(CAKES);

function stepCake(dir) {
  const i = (cakeIds.indexOf(current) + dir + cakeIds.length) % cakeIds.length;
  const id = cakeIds[i];
  selectCake(id, document.querySelector(`.cake[data-id="${id}"]`));
}
document.getElementById('cakePrev').addEventListener('click', () => stepCake(-1));
document.getElementById('cakeNext').addEventListener('click', () => stepCake(1));

// ---------- Order Now (adds the current pick to the cart) ----------
document.getElementById('orderNow').addEventListener('click', () => {
  cartItems++;
  cartCount.textContent = cartItems;
  cartCount.hidden = false;
  toastEl.textContent = `${CAKES[current].name.replace(/:$/, '')} added to cart (${cartItems})`;
  toastEl.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2200);
});

// ---------- Newsletter ----------
const newsForm = document.getElementById('newsForm');
const newsToast = document.getElementById('toast');
let newsTimer;

function showNewsToast(text) {
  newsToast.textContent = text;
  newsToast.classList.add('toast--top', 'is-show');
  clearTimeout(newsTimer);
  newsTimer = setTimeout(() => {
    newsToast.classList.remove('is-show');
    setTimeout(() => newsToast.classList.remove('toast--top'), 400);
  }, 2600);
}

newsForm.addEventListener('submit', e => {
  e.preventDefault();
  if (!newsForm.checkValidity()) {
    showNewsToast('Please enter a valid email.');
    return;
  }
  // No server yet: this only confirms the form works.
  showNewsToast('Subscribed! Thank you.');
  newsForm.reset();
});
