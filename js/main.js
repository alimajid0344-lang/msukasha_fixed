/* Shared layout + helpers */
(function () {
  const CFG = window.MSUKASHA_CONFIG, LS = window.localStorage;
  const jget = (k, d) => { try { const v = JSON.parse(LS.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const jset = (k, v) => { try { LS.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const qs = (k) => new URLSearchParams(location.search).get(k);

  const U = window.U = {
    esc, $, $$, qs, jget, jset, me: null,
    price: (p) => API.money(p.price, p.currency),
    money: API.money,
    date: (d) => d ? new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '—',
    day: (d) => d ? new Date(d).toLocaleDateString([], { dateStyle: 'medium' }) : '—',
    stars(r, n) { const f = Math.round(r || 0); return `<span class="stars">${'★'.repeat(f)}${'☆'.repeat(5 - f)}<em>${r ? r.toFixed(1) : 'New'}${n ? ' (' + n + ')' : ''}</em></span>`; },
    pill: (s) => `<span class="pill ${esc(s)}">${esc(String(s).replace(/_/g, ' '))}</span>`,
    toast(msg, type) { let box = $('#toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); } const t = document.createElement('div'); t.className = 'toast ' + (type || ''); t.textContent = msg; box.appendChild(t); setTimeout(() => t.remove(), 4200); },
    loading: (el) => { el.innerHTML = '<div class="spin" role="status" aria-label="Loading"></div>'; },
    empty: (el, title, text, btn) => { el.innerHTML = `<div class="state"><h3>${esc(title)}</h3><p>${esc(text || '')}</p>${btn ? `<a class="btn" href="${btn[1]}">${esc(btn[0])}</a>` : ''}</div>`; },
    error: (el, e, retry) => { el.innerHTML = `<div class="state"><h3>Something went wrong</h3><p>${esc(e.message || e)}</p>${retry ? '<button class="btn" data-retry>Try again</button>' : ''}</div>`; const b = $('[data-retry]', el); if (b) b.onclick = retry; },
    modal(title, html, onMount) {
      const ov = document.createElement('div'); ov.className = 'ov'; ov.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="mh"><h3>${esc(title)}</h3><button class="x" aria-label="Close">×</button></div><div class="mb">${html}</div></div>`;
      const close = () => ov.remove(); ov.querySelector('.x').onclick = close; ov.addEventListener('mousedown', (e) => { if (e.target === ov) close(); }); document.body.appendChild(ov);
      if (onMount) onMount(ov.querySelector('.mb'), close); return close;
    },
    async guard(roles, redirect) {
      await U.ready; if (!U.me) { if (redirect !== false) location.href = 'pages/login.html?next=' + encodeURIComponent(location.pathname + location.search + location.hash); return null; }
      if (roles && !roles.includes(U.me.role)) { U.toast('This page is not available for your account type.', 'bad'); setTimeout(() => (location.href = U.home(U.me)), 900); return null; }
      return U.me;
    },
    home: (u) => ({ admin: 'pages/admin-dashboard.html', seller: 'pages/seller-dashboard.html', customer: 'pages/customer-dashboard.html' }[u.role] || 'index.html'),
    /* cart & wishlist (per browser) */
    cart: { get: () => jget('msk_cart', []), set: (c) => { jset('msk_cart', c); U.badges(); },
      add(id, qty, min) { const c = U.cart.get(), x = c.find((i) => i.productId === id); qty = Math.max(+qty || 1, min || 1); if (x) x.qty += qty; else c.push({ productId: id, qty }); U.cart.set(c); U.toast('Added to cart', 'ok'); },
      remove(id) { U.cart.set(U.cart.get().filter((i) => i.productId !== id)); }, clear() { U.cart.set([]); } },
    wl: { get: () => jget('msk_wl', []), toggle(id) { let w = U.wl.get(); const on = !w.includes(id); w = on ? [...w, id] : w.filter((x) => x !== id); jset('msk_wl', w); U.badges(); U.toast(on ? 'Saved to wishlist' : 'Removed from wishlist'); return on; } },
    badges() { const c = U.cart.get().reduce((s, i) => s + i.qty, 0), w = U.wl.get().length; const set = (id, n) => { const e = $(id); if (e) { e.textContent = n; e.classList.toggle('hide', !n); } }; set('#cartCnt', c); set('#wlCnt', w); },
    card(p) {
      const wl = U.wl.get().includes(p.id), b2b = p.type === 'B2B', s = p.seller || {};
      return `<article class="pc"><a class="im" href="pages/product-details.html?id=${esc(p.id)}${p.ad ? '&ad=' + esc(p.ad.id) : ''}" ${p.ad ? `data-adclick="${esc(p.ad.id)}"` : ''}><img loading="lazy" src="${p.images[0]}" alt="${esc(p.title)}"><span class="badge ${b2b ? 'b2b' : 'c2c'}">${b2b ? 'B2B Wholesale' : 'C2C Pakistan'}</span></a>
      <button class="wl ${wl ? 'on' : ''}" data-wl="${esc(p.id)}" aria-label="Wishlist">${wl ? '♥' : '♡'}</button>
      <div class="bd"><h3><a href="pages/product-details.html?id=${esc(p.id)}${p.ad ? '&ad=' + esc(p.ad.id) : ''}" ${p.ad ? `data-adclick="${esc(p.ad.id)}"` : ''}>${esc(p.title)}</a></h3>${U.stars(p.rating, p.reviews)}
      <div class="price">${U.price(p)}${b2b ? ' <small>/ unit · MOQ ' + p.moq + '</small>' : ''}</div>
      <div class="seller-line">by <b>${esc(s.storeName || '—')}</b>${s.verified ? ' ✔' : ''} · ${esc(p.location)}</div>
      <div class="act"><button class="btn sm" data-inq="${esc(p.id)}" ${p.ad ? `data-ad="${esc(p.ad.id)}"` : ''}>Send Inquiry</button><a class="btn sm ghost" href="pages/product-details.html?id=${esc(p.id)}${p.ad ? '&ad=' + esc(p.ad.id) : ''}" ${p.ad ? `data-adclick="${esc(p.ad.id)}"` : ''}>Details</a></div></div></article>`;
    },
    pager(el, page, pages, go) { if (pages <= 1) { el.innerHTML = ''; return; } let h = ''; for (let i = 1; i <= pages; i++) h += `<button class="${i === page ? 'on' : ''}" data-pg="${i}">${i}</button>`; el.innerHTML = h; el.onclick = (e) => { const b = e.target.closest('[data-pg]'); if (b) go(+b.dataset.pg); }; },
    validate(form) { let ok = true; $$('.err', form).forEach((e) => e.remove()); $$('[required]', form).forEach((i) => { if (!String(i.value).trim()) { ok = false; const e = document.createElement('div'); e.className = 'err'; e.textContent = 'This field is required.'; i.parentNode.appendChild(e); } }); const em = $('input[type=email]', form); if (em && em.value && !/^\S+@\S+\.\S+$/.test(em.value)) { ok = false; const e = document.createElement('div'); e.className = 'err'; e.textContent = 'Enter a valid email.'; em.parentNode.appendChild(e); } return ok; },
    async busy(btn, fn) { const t = btn.textContent; btn.disabled = true; btn.textContent = 'Please wait…'; try { return await fn(); } finally { btn.disabled = false; btn.textContent = t; } }
  };

  /* ----- layout ----- */
  const page = document.body.dataset.page || '';
  const sellerOnlyPage = ['seller-dash', 'login', 'register', 'reset-password', 'set-password'].includes(page);
  const nav = [['index.html', 'Home', 'home'], ['pages/products.html', 'All Products', 'products'], ['pages/categories.html', 'Categories', 'categories'], ['pages/products.html?type=B2B', 'B2B Wholesale', 'b2b'], ['pages/products.html?type=C2C', 'Pakistan C2C', 'c2c'], ['pages/advertising.html', 'Advertise', 'advertising'], ['pages/contact.html', 'Contact Us', 'contact']];
  const header = `<div class="topbar">🌍 Global B2B wholesale + 🇵🇰 Pakistan C2C marketplace — <b>${esc(CFG.slogan)}</b></div>
  <header class="site"><div class="wrap hd"><button class="burger" id="burger" aria-label="Menu">☰</button><a class="logo" href="index.html">M<span>SUKASHA</span></a>
  <form class="search" id="sform" autocomplete="off" role="search"><input id="sq" type="search" placeholder="Search products, categories, sellers…" aria-label="Search"><button type="submit">Search</button><div class="sugg hide" id="sugg"></div></form>
  <div class="icons"><div class="dd" id="acct"><button class="ic" id="acctBtn"><i>👤</i><span id="acctLbl">Account</span></button><div class="dd-menu" id="acctMenu"></div></div>
  <a class="ic" href="pages/customer-dashboard.html#wishlist"><i>♡</i><span>Wishlist</span><b class="cnt hide" id="wlCnt">0</b></a>
  <a class="ic" href="pages/cart.html"><i>🛒</i><span>Cart</span><b class="cnt hide" id="cartCnt">0</b></a></div></div>
  <nav class="main" id="mnav"><div class="wrap">${nav.map((n) => `<a href="${n[0]}" class="${n[2] === page ? 'on' : ''}">${n[1]}</a>`).join('')}<span class="sp"></span><a href="pages/register.html?role=seller">Sell on MSUKASHA</a></div></nav></header>`;
  const footer = `<footer class="site"><div class="wrap"><div class="cols"><div><div class="logo" style="color:#fff">M<span>SUKASHA</span></div><p style="margin-top:10px">${esc(CFG.slogan)}. Global wholesale and Pakistan-wide consumer marketplace.</p><p style="margin-top:8px">info@msukasha.com<br>WhatsApp: +92 331 3730953</p></div>
  <div><h4>Marketplace</h4><a href="pages/products.html">All Products</a><a href="pages/products.html?type=B2B">B2B Wholesale</a><a href="pages/products.html?type=C2C">Pakistan C2C</a><a href="pages/categories.html">Categories</a></div>
  <div><h4>Sellers</h4><a href="pages/register.html?role=seller">Become a Seller</a><a href="pages/seller-dashboard.html">Seller Dashboard</a><a href="pages/advertising.html">Advertise a Product</a></div>
  <div><h4>Account</h4><a href="pages/login.html">Login</a><a href="pages/register.html">Register</a><a href="pages/customer-dashboard.html">My Dashboard</a><a href="pages/cart.html">Cart</a><a href="pages/contact.html">Contact Us</a></div></div>
  <div class="copy"><span>© ${new Date().getFullYear()} MSUKASHA SMC-PRIVATE LIMITED. All rights reserved.</span><span>Islamabad, Pakistan</span></div></div></footer>`;
  if (!sellerOnlyPage) {
    document.body.insertAdjacentHTML('afterbegin', header);
    document.body.insertAdjacentHTML('beforeend', footer);
  }
  U.badges();

  function renderAcct() {
    const m = $('#acctMenu'), l = $('#acctLbl');
    if (!m || !l) return;
    if (U.me) { l.textContent = U.me.name.split(' ')[0]; m.innerHTML = `<a href="${U.home(U.me)}">My Dashboard</a><a href="${U.home(U.me)}#notifications">Notifications <span class="pill" id="nBell"></span></a><button id="lo">Log out</button>`; $('#lo').onclick = () => { API.logout(); U.me = null; location.href = 'index.html'; }; U.call('notifications.list').then((n) => { const c = n.filter((x) => !x.read).length; const b = $('#nBell'); if (b) b.textContent = c ? c + ' new' : ''; }).catch(() => {}); }
    else { l.textContent = 'Login'; m.innerHTML = '<a href="pages/login.html">Login</a><a href="pages/register.html">Register</a><a href="pages/register.html?role=seller">Register as Seller</a>'; }
  }
  U.call = (n, p) => API.call(n, p);
  U.ready = (async () => { if (API.session.get()) { try { U.me = (await API.call('auth.me')).user; } catch (e) { API.session.clear(); } } renderAcct(); })();

  /* ----- events ----- */
  if (!sellerOnlyPage) {
    $('#burger').onclick = () => $('#mnav').classList.toggle('open');
    $('#acctBtn').onclick = (e) => { e.stopPropagation(); $('#acct').classList.toggle('open'); };
  }
  if (!sellerOnlyPage) {
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#acct')) $('#acct').classList.remove('open'); if (!e.target.closest('.search')) $('#sugg').classList.add('hide');
      const wl = e.target.closest('[data-wl]'); if (wl) { e.preventDefault(); const on = U.wl.toggle(wl.dataset.wl); wl.classList.toggle('on', on); wl.textContent = on ? '♥' : '♡'; }
      const inq = e.target.closest('[data-inq]'); if (inq) { e.preventDefault(); Inq.open(inq.dataset.inq, { adId: inq.dataset.ad }); }
      const ac = e.target.closest('[data-adclick]'); if (ac) API.call('ads.click', { id: ac.dataset.adclick }).catch(() => {});
    });
  }
  if (!sellerOnlyPage) {
    $('#sform').onsubmit = (e) => { e.preventDefault(); location.href = 'pages/products.html?q=' + encodeURIComponent($('#sq').value.trim()); };
    let tm; $('#sq').addEventListener('input', (e) => {
      clearTimeout(tm); const v = e.target.value.trim(), box = $('#sugg'); if (v.length < 2) { box.classList.add('hide'); return; }
      tm = setTimeout(async () => { try { const r = await API.call('products.list', { q: v, perPage: 6 }); box.classList.remove('hide'); box.innerHTML = r.items.length ? r.items.map((p) => `<a href="pages/product-details.html?id=${esc(p.id)}"><img src="${p.images[0]}" alt=""><span>${esc(p.title)}<small>${U.price(p)} · ${esc(p.type)}</small></span></a>`).join('') + `<a href="pages/products.html?q=${encodeURIComponent(v)}"><b>See all results for “${v}”</b></a>` : '<div class="state" style="border:0;padding:16px">No matching products</div>'; } catch (er) {} }, 250);
    });
    if (CFG.mode === 'demo') { const t = $('.topbar'); t.insertAdjacentHTML('beforeend', ' · <a href="#" id="demoInfo" style="text-decoration:underline">Demo mode</a>'); $('#demoInfo').onclick = (e) => { e.preventDefault(); U.modal('Demo mode', `<p>The site is running on a built-in browser database so every flow can be tested before connecting your backend.</p><div class="note info"><b>Demo logins</b><br>Admin: admin@msukasha.com / admin123<br>Seller: seller1@demo.com / seller123<br>Customer: customer@demo.com / customer123<br>Intl buyer: buyer@demo.com / buyer123</div><p>Switch <code>mode</code> to <code>'live'</code> in js/config.js to use your real API.</p><button class="btn ghost mt" id="rs">Reset demo data</button>`, (b) => { b.querySelector('#rs').onclick = () => { API.resetDemo(); U.cart.set([]); location.reload(); }; }); }; }
  }
})();
