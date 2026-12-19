// ---------- Cart ----------
// Uses MENU, CAKES, current, cartItems, cartCount, toastEl and toastTimer from main.js / menu.js.
const CART_KEY = 'lumiere-cart';
let cart = []; // [{ id, qty }]
try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (err) { cart = []; }

const cartSection = document.getElementById('cart');
const cartView = document.getElementById('cartView');
const cartDone = document.getElementById('cartDone');
const cartEmpty = document.getElementById('cartEmpty');
const cartBody = document.getElementById('cartBody');
const cartList = document.getElementById('cartList');
const cartSummaryCount = document.getElementById('cartSummaryCount');
const cartSubtotal = document.getElementById('cartSubtotal');
const cartTotal = document.getElementById('cartTotal');
const checkoutForm = document.getElementById('checkoutForm');

const money = n => '$' + n;
const cartCake = id => MENU.find(c => c.id === id);
const unitPrice = id => parseFloat((cartCake(id).price || CAKES[id].price).replace('$', ''));
const cartImg = c => c.img || `images/plates/${c.id}.png`;
const totalQty = () => cart.reduce((n, i) => n + i.qty, 0);
const totalPrice = () => cart.reduce((n, i) => n + i.qty * unitPrice(i.id), 0);

function cartMsg(text) {
  toastEl.textContent = text;
  toastEl.classList.add('toast--top', 'is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('is-show');
    setTimeout(() => toastEl.classList.remove('toast--top'), 400);
  }, 2600);
}

// keep the red badge (and the counter in menu.js) in step with the real cart
function syncBadge() {
  cartItems = totalQty();
  cartCount.textContent = cartItems;
  cartCount.hidden = cartItems === 0;
}

function renderCart() {
  const n = totalQty();
  cartSummaryCount.textContent = n ? `${n} item${n > 1 ? 's' : ''}` : '';
  cartEmpty.hidden = n > 0;
  cartBody.hidden = n === 0;
  cartList.innerHTML = cart.map(i => {
    const c = cartCake(i.id);
    return `
      <li class="cart__item">
        <img src="${cartImg(c)}" alt="">
        <div>
          <h3>${c.name}</h3>
          <p class="cart__unit">${money(unitPrice(i.id))} each</p>
          <div class="cart__qty">
            <button type="button" data-cart-minus="${i.id}" aria-label="Decrease quantity">&minus;</button>
            <span>${i.qty}</span>
            <button type="button" data-cart-plus="${i.id}" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <div class="cart__side">
          <span class="cart__line">${money(i.qty * unitPrice(i.id))}</span>
          <button type="button" class="cart__remove" data-cart-remove="${i.id}">Remove</button>
        </div>
      </li>`;
  }).join('');
  cartSubtotal.textContent = money(totalPrice());
  cartTotal.textContent = money(totalPrice());
}

function commitCart() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (err) { /* private mode */ }
  syncBadge();
  renderCart();
}

function addToCart(id) {
  const line = cart.find(i => i.id === id);
  if (line) line.qty++; else cart.push({ id, qty: 1 });
  commitCart();
}

// ---- open / close the cart page ----
function openCart() {
  if (typeof wishSection !== 'undefined') wishSection.hidden = true;
  cartView.hidden = false;
  cartDone.hidden = true;
  cartSection.hidden = false;
  cartSection.scrollTop = 0;
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  cartSection.hidden = true;
  document.body.style.overflow = '';
}
document.getElementById('cartBtn').addEventListener('click', openCart);
document.getElementById('cartBack').addEventListener('click', closeCart);
document.getElementById('cartExplore').addEventListener('click', closeCart);
document.getElementById('doneBack').addEventListener('click', closeCart);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !cartSection.hidden) closeCart(); });
// ---- every "add" in the site goes into the cart ----
document.addEventListener('click', e => {
  const add = e.target.closest('#cards .add');
  if (add) {
    const cake = MENU.find(c => c.name === add.dataset.name);
    if (cake) addToCart(cake.id);
    return;
  }
  if (e.target.closest('#orderNow')) return addToCart(current);

  const wishAdd = e.target.closest('[data-wish-add]');
  if (wishAdd) return addToCart(wishAdd.dataset.wishAdd);

  const plus = e.target.closest('[data-cart-plus]');
  if (plus) return addToCart(plus.dataset.cartPlus);

  const minus = e.target.closest('[data-cart-minus]');
  if (minus) {
    const line = cart.find(i => i.id === minus.dataset.cartMinus);
    if (line && --line.qty <= 0) cart = cart.filter(i => i !== line);
    return commitCart();
  }

  const remove = e.target.closest('[data-cart-remove]');
  if (remove) {
    cart = cart.filter(i => i.id !== remove.dataset.cartRemove);
    commitCart();
  }
});

// ---- confirm the order ----
checkoutForm.addEventListener('submit', e => {
  e.preventDefault();
  if (!checkoutForm.checkValidity()) {
    cartMsg('Please fill in your delivery details.');
    return;
  }
  const data = new FormData(checkoutForm);
  const orderNo = 'LUM-' + Math.floor(1000 + Math.random() * 9000);

  document.getElementById('doneText').textContent =
    `Thank you, ${data.get('fullname')}. Your order ${orderNo} will be delivered to ${data.get('address')}, ${data.get('city')}. We will call you on ${data.get('phone')} to confirm.`;
  document.getElementById('doneList').innerHTML = cart.map(i =>
    `<li><span>${i.qty} &times; ${cartCake(i.id).name}</span><span>${money(i.qty * unitPrice(i.id))}</span></li>`).join('');
  document.getElementById('doneTotal').textContent =
    `Total: ${money(totalPrice())} · ${data.get('pay') === 'card' ? 'Card' : 'Cash'} on delivery`;

  // No server yet: the order is only confirmed on screen.
  cart = [];
  commitCart();
  checkoutForm.reset();
  cartView.hidden = true;
  cartDone.hidden = false;
  cartMsg('Order confirmed!');
});

syncBadge();
renderCart();