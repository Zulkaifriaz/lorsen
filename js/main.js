(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const stars = n => `<span class="stars" aria-label="${n} out of 5 stars">${Array.from({length:5},(_,i)=>`<span class="${i<n?'on':''}">${icon('star')}</span>`).join('')}</span>`;
  const card = p => `<article class="card"><a class="card-img" href="product.html?id=${p.id}" style="--tint:${p.tint}"><img src="${p.image}" alt="${p.name}" loading="lazy"></a>
    <div class="card-body"><h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
    <div class="rating">${stars(p.rating)}<span>${p.rating}.0</span></div>
    <div class="card-foot"><span class="price">${money(p.price)}</span><button class="btn btn-sm" data-add="${p.id}">${icon('cart')}Add to cart</button></div></div></article>`;

  function layout() {
    document.body.insertAdjacentHTML('afterbegin', `
    
    <header class="site-header"><div class="wrap nav">
      <button class="menu-btn" id="menuBtn" aria-label="Open menu" aria-expanded="false">${icon('menu')}</button>
      <a class="logo" href="index.html">
    <img src="images/logo.png" alt="" class="logo-img"><span class="wm">Lorsen <b>Water</b></span></a>
      <nav aria-label="Main"><a href="index.html">Home</a><a href="index.html#shop">Shop</a><a href="index.html#offers">Offers</a></nav>
      <button class="cart-btn" id="cartBtn" aria-label="Open cart">${icon('cart')}<span class="badge" id="cartCount">0</span></button>
    </div></header>
    <div class="overlay" id="overlay"></div>
    <aside class="drawer" id="drawer" aria-label="Shopping cart" aria-hidden="true">
      <div class="drawer-head"><h2>Your cart</h2><button class="icon-btn" id="cartClose" aria-label="Close cart">${icon('close')}</button></div>
      <div class="drawer-body" id="drawerBody"></div>
      <div class="drawer-foot"><div class="row"><span>Subtotal</span><strong id="drawerTotal">$0</strong></div>
      <a class="btn btn-block" id="checkoutBtn" href="pay.html">${icon('lock')}Checkout</a></div>
    </aside>`);
    document.body.insertAdjacentHTML('beforeend', `<footer class="site-footer"><div class="wrap foot">
      <a class="logo" href="index.html">
    <img src="images/logox.png" alt="" class="logo-img"><span class="wm">Lorsen <b>Water</b></span></a>
      <p>Five signature waters, filtered with care.</p><small>&copy; ${new Date().getFullYear()} Lorsen Water. All rights reserved.</small></div></footer>`);
  }

  const openCart = o => { $('#drawer').classList.toggle('open', o); $('#overlay').classList.toggle('open', o); $('#drawer').setAttribute('aria-hidden', !o); };

  function renderCart() {
    const items = Cart.items();
    $('#cartCount').textContent = Cart.count();
    $('#cartCount').classList.toggle('hide', !Cart.count());
    $('#drawerTotal').textContent = money(Cart.total());
    $('#checkoutBtn').classList.toggle('disabled', !items.length);
    $('#drawerBody').innerHTML = items.length ? items.map(p => `<div class="line">
      <img src="${p.image}" alt="" style="background:${p.tint}"><div class="line-info"><strong>${p.name}</strong><span>${money(p.price)}</span>
      <div class="qty sm"><button data-qty="${p.id}" data-d="-1" aria-label="Decrease">${icon('minus')}</button><span>${p.qty}</span><button data-qty="${p.id}" data-d="1" aria-label="Increase">${icon('plus')}</button></div></div>
      <button class="icon-btn" data-rm="${p.id}" aria-label="Remove ${p.name}">${icon('trash')}</button></div>`).join('')
      : `<div class="empty">${icon('cart')}<p>Your cart is empty.</p><a class="btn btn-sm" href="index.html#shop">Browse products</a></div>`;
  }

  function home() { $('#grid').innerHTML = PRODUCTS.map(card).join(''); }

  function product() {
    const p = PRODUCTS.find(x => x.id === new URLSearchParams(location.search).get('id'));
    const root = $('#product');
    if (!p) { root.innerHTML = `<div class="empty">${icon('info')}<p>We could not find that product.</p><a class="btn btn-sm" href="index.html#shop">Back to shop</a></div>`; return; }
    document.title = p.name + ' | Lorsen Water';
    root.innerHTML = `<div class="pd-img" style="--tint:${p.tint}"><img src="${p.image}" alt="${p.name}"></div>
    <div class="pd-info"><a class="back" href="index.html#shop">${icon('back')}All products</a>
      <h1>${p.name}</h1><div class="rating">${stars(p.rating)}<span>${p.rating}.0</span></div>
      <p class="pd-price">${money(p.price)} <small>/ ${p.size}</small></p><p class="lead">${p.tagline}</p><p>${p.desc}</p>
      <div class="buy"><div class="qty"><button id="qMinus" aria-label="Decrease">${icon('minus')}</button><span id="qVal">1</span><button id="qPlus" aria-label="Increase">${icon('plus')}</button></div>
        <button class="btn" id="addBtn">${icon('cart')}Add to cart</button><button class="btn btn-gold" id="buyBtn">Buy now</button></div>
      <ul class="perks"><li>${icon('shield')}Quality tested</li><li>${icon('truck')}Fast delivery</li><li>${icon('leaf')}Recyclable bottle</li></ul>
      <h2 class="h-sm">Product details</h2><dl class="specs">${p.details.map(d => `<div><dt>${d[0]}</dt><dd>${d[1]}</dd></div>`).join('')}</dl></div>`;
    let q = 1; const set = v => { q = Math.max(1, v); $('#qVal').textContent = q; };
    $('#qMinus').onclick = () => set(q - 1); $('#qPlus').onclick = () => set(q + 1);
    $('#addBtn').onclick = () => { Cart.add(p.id, q); openCart(true); };
    $('#buyBtn').onclick = () => { Cart.add(p.id, q); location.href = 'pay.html'; };
    $('#related').innerHTML = PRODUCTS.filter(x => x.id !== p.id).slice(0, 4).map(card).join('');
  }

  function pay() {
    const draw = () => {
      const items = Cart.items(), sub = Cart.total(), ship = 0;
      $('#summary').innerHTML = items.length ? items.map(p => `<div class="sum-line"><img src="${p.image}" alt="" style="background:${p.tint}"><span>${p.name} <small>&times; ${p.qty}</small></span><strong>${money(p.price * p.qty)}</strong></div>`).join('') +
        `<div class="row"><span>Subtotal</span><span>${money(sub)}</span></div><div class="row"><span>Delivery</span><span>Complimentary</span></div><div class="row total"><span>Total</span><strong>${money(sub + ship)}</strong></div>`
        : `<div class="empty">${icon('cart')}<p>Your cart is empty.</p><a class="btn btn-sm" href="index.html#shop">Browse products</a></div>`;
    };
    draw(); window.addEventListener('cart:change', draw);
    $('#payForm').addEventListener('submit', e => { e.preventDefault(); const n = $('#payNotice'); n.hidden = false; n.scrollIntoView({behavior:'smooth', block:'center'}); });
  }

  document.addEventListener('DOMContentLoaded', () => {
    layout(); renderCart();
    ({ home, product, pay }[document.body.dataset.page] || (() => {}))();
    document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
    window.addEventListener('cart:change', renderCart);
    document.addEventListener('click', e => {
      const t = e.target.closest('button, a, .overlay'); if (!t) return;
      if (t.id === 'menuBtn') { const h = $('.site-header'); h.classList.toggle('menu-open'); t.setAttribute('aria-expanded', h.classList.contains('menu-open')); }
      else if (t.closest('nav')) $('.site-header').classList.remove('menu-open');
      if (t.id === 'cartBtn') openCart(true);
      if (t.id === 'cartClose' || t.id === 'overlay') openCart(false);
      if (t.dataset.add) { Cart.add(t.dataset.add, 1); openCart(true); }
      if (t.dataset.qty) { const i = Cart.get().find(x => x.id === t.dataset.qty); Cart.setQty(t.dataset.qty, i.qty + +t.dataset.d); }
      if (t.dataset.rm) Cart.remove(t.dataset.rm);
      if (t.id === 'checkoutBtn' && !Cart.count()) e.preventDefault();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') openCart(false); });
  });
})();
