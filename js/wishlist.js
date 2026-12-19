// ---------- Wishlist ----------
// Uses MENU, toastEl, toastTimer, cartItems and cartCount from menu.js (loaded before this file).
const WISH_KEY = 'lumiere-wishlist';
let wishlist = [];
try { wishlist = JSON.parse(localStorage.getItem(WISH_KEY)) || []; } catch (err) { wishlist = []; }

const wishItems = document.getElementById('wishItems');
const wishEmpty = document.getElementById('wishEmpty');
const wishSaved = document.getElementById('wishSaved');
const wishCount = document.getElementById('wishCount');

const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.9 3.5 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.5 0 5.4 3.4 4.2 6.7-1.7 4.7-9.2 9.3-9.2 9.3z"/></svg>';
const CART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.4 10h9.6l2-7H6.5"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/></svg>';
const priceOf = c => c.price || CAKES[c.id].price;
const imgOf = c => c.img || `images/plates/${c.id}.png`;
const findCake = id => MENU.find(c => c.id === id);

function showMsg(text) {
  toastEl.textContent = text;
  toastEl.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2200);
}

// the heart on a card: filled when the cake is saved
function syncFav(btn) {
  const on = wishlist.includes(btn.dataset.id);
  btn.classList.toggle('is-on', on);
  btn.setAttribute('aria-pressed', on);
  btn.setAttribute('aria-label', on ? 'Remove from wishlist' : 'Save to wishlist');
}

// menu.js redraws the cards on every filter, so we add the hearts again each time
function addFavButtons() {
  document.querySelectorAll('#cards .card').forEach(card => {
    if (card.querySelector('.fav')) return;
    const cake = MENU.find(c => c.name === card.querySelector('.card__name').textContent);
    if (!cake) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fav';
    btn.dataset.id = cake.id;
    btn.innerHTML = HEART;
    syncFav(btn);
    card.prepend(btn);
  });
}

function renderWishlist() {
  const cakes = wishlist.map(findCake).filter(Boolean);
  wishCount.textContent = cakes.length;
  wishCount.hidden = cakes.length === 0;
  wishEmpty.hidden = cakes.length > 0;
  wishSaved.textContent = cakes.length ? `${cakes.length} saved` : '';
  wishItems.innerHTML = cakes.map(c => `
    <li class="wish__item">
      <img src="${imgOf(c)}" alt="">
      <div class="wish__info"><h3>${c.name}</h3><p>${c.desc}</p></div>
      <span class="wish__price">${priceOf(c)}</span>
      <div class="wish__actions">
        <button type="button" class="add" data-wish-add="${c.id}">${CART}<span>Add to cart</span></button>
        <button type="button" class="wish__remove" data-wish-remove="${c.id}" aria-label="Remove ${c.name}">&times;</button>
      </div>
    </li>`).join('');
  document.querySelectorAll('.fav').forEach(syncFav);
}

function toggleWish(id) {
  const i = wishlist.indexOf(id);
  const adding = i === -1;
  if (adding) wishlist.push(id); else wishlist.splice(i, 1);
  try { localStorage.setItem(WISH_KEY, JSON.stringify(wishlist)); } catch (err) { /* private mode */ }
  renderWishlist();
  showMsg(`${findCake(id).name} ${adding ? 'saved to' : 'removed from'} wishlist`);
}

document.addEventListener('click', e => {
  const fav = e.target.closest('.fav');
  if (fav) return toggleWish(fav.dataset.id);
  const remove = e.target.closest('[data-wish-remove]');
  if (remove) return toggleWish(remove.dataset.wishRemove);
  const add = e.target.closest('[data-wish-add]');
  if (add) {
    cartItems++;
    cartCount.textContent = cartItems;
    cartCount.hidden = false;
    showMsg(`${findCake(add.dataset.wishAdd).name} added to cart (${cartItems})`);
  }
});

// header heart -> open the wishlist at the bottom of the page
const wishSection = document.getElementById('wishlist');

function openWishlist() {
  wishSection.hidden = false;
  wishSection.scrollIntoView({ behavior: 'smooth' });
}
function closeWishlist() {
  wishSection.hidden = true;
  document.getElementById('our-menu').scrollIntoView({ behavior: 'smooth' });
}
document.getElementById('wishlistBtn').addEventListener('click', openWishlist);
document.getElementById('wishClose').addEventListener('click', closeWishlist);
wishSection.querySelector('.wish__empty a').addEventListener('click', () => { wishSection.hidden = true; });

new MutationObserver(addFavButtons).observe(document.getElementById('cards'), { childList: true });
addFavButtons();
renderWishlist();