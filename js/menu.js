// ---------- Our Menu (page two) ----------
// Prices of the 4 cakes that also appear in the hero come from CAKES (js/main.js),
// so a cake always has the same price in both places. Edit prices there.
const MENU = [
  { id: 'strawberry', name: 'Strawberry cream cake', desc: 'Soft vanilla sponge with fresh strawberries and whipped cream', cats: ['classic', 'fruity'] },
  { id: 'chocolate',  name: 'Chocolate cake',        desc: 'Rich chocolate layers with smooth ganache',                   cats: ['chocolate'] },
  { id: 'pistachio',  name: 'Pistachio Cake',        desc: 'Delicate vanilla sponge with creamy pistachio filling',      cats: ['special'] },
  { id: 'redvelvet',  name: 'Red Velvet Cake',       desc: 'velvety layers with cream cheese frosting',                  cats: ['classic'],  price: '$200', img: 'images/menu/red-velvet.png' },
  { id: 'blueberry',  name: 'Blueberry Cheesecake',  desc: 'Creamy cheesecake with blueberry topping',                   cats: ['fruity'] },
  { id: 'lotus',      name: 'Lotus Cake',            desc: 'Creamy layers with lotus biscoff',                           cats: ['special'],  price: '$190', img: 'images/menu/lotus.png' }
];

const cardsEl = document.getElementById('cards');
const filtersEl = document.getElementById('filters');
const toastEl = document.getElementById('toast');
const cartCount = document.getElementById('cartCount');
let cartItems = 0, toastTimer;

function renderCards(filter = 'all') {
  cardsEl.innerHTML = MENU
    .filter(c => filter === 'all' || c.cats.includes(filter))
    .map(c => `
      <li class="card">
        <img class="card__img" src="${c.img || `images/plates/${c.id}.png`}" alt="" onerror="this.removeAttribute('src');this.classList.add('is-missing')">
        <div class="card__body">
          <h3 class="card__name">${c.name}</h3>
          <p class="card__desc">${c.desc}</p>
          <div class="card__foot">
            <span class="card__price">${c.price || CAKES[c.id].price}</span>
            <button type="button" class="add" data-name="${c.name}">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.4 10h9.6l2-7H6.5"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/></svg><span>Add</span>
            </button>
          </div>
        </div>
      </li>`).join('');
}

filtersEl.addEventListener('click', e => {
  const pill = e.target.closest('.pill');
  if (!pill) return;
  filtersEl.querySelectorAll('.pill').forEach(p => {
    p.classList.toggle('is-active', p === pill);
    p.setAttribute('aria-pressed', p === pill);
  });
  renderCards(pill.dataset.filter);
});

cardsEl.addEventListener('click', e => {
  const btn = e.target.closest('.add');
  if (!btn) return;
  cartItems++;
  cartCount.textContent = cartItems;
  cartCount.hidden = false;
  toastEl.textContent = `${btn.dataset.name} added to cart (${cartItems})`;
  toastEl.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2200);
});

renderCards();
