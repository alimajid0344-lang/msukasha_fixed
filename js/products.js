/* Home, listing, details and categories pages */
(function () {
  const { esc, $, $$ } = U, page = document.body.dataset.page;
  const ICON = { electronics: '📱', fashion: '👗', home: '🏡', machinery: '⚙️', food: '🌾', textiles: '🧵', sports: '⚽', beauty: '💄' };
  const sponsored = (items) => items.map((x) => Object.assign({}, x, { ad: x.ad }));

  /* ---------------- HOME ---------------- */
  async function home() {
    const app = $('#app'); U.loading(app);
    try {
      const [cats, hero, feat, all, b2b, c2c, sellers] = await Promise.all([API.call('categories.list'), API.call('ads.active', { placement: 'hero' }), API.call('ads.active', { placement: 'featured' }), API.call('products.list', { sort: 'popular', perPage: 100 }), API.call('products.list', { type: 'B2B', sort: 'latest', perPage: 4 }), API.call('products.list', { type: 'C2C', sort: 'latest', perPage: 4 }), API.call('sellers.featured')]);
      const counts = {}; all.items.forEach((p) => (counts[p.category] = (counts[p.category] || 0) + 1));
      const slides = [
        `<div class="slide s-b2b"><div class="wrap"><div><span class="tag">GLOBAL WHOLESALE</span><h2>Source direct from manufacturers worldwide</h2><p>MOQ-based pricing, bulk tiers and verified suppliers — send a product inquiry in seconds.</p><a class="btn" href="pages/products.html?type=B2B">Browse B2B Wholesale</a></div><div class="art"><img src="${all.items.find((p) => p.type === 'B2B').images[0]}" alt=""></div></div></div>`,
        `<div class="slide s-c2c"><div class="wrap"><div><span class="tag">PAKISTAN C2C</span><h2>Buy &amp; sell easily across Pakistan</h2><p>Shop local sellers in PKR with JazzCash, Easypaisa, bank transfer or Cash on Delivery.</p><a class="btn" href="pages/products.html?type=C2C">Shop Pakistan Marketplace</a></div><div class="art"><img src="${all.items.find((p) => p.type === 'C2C').images[0]}" alt=""></div></div></div>`,
        ...hero.map((p) => `<div class="slide s-ad"><div class="wrap"><div><span class="tag">SPONSORED</span><h2>${esc(p.title)}</h2><p>${U.price(p)} · by ${esc(p.seller.storeName)}</p><a class="btn navy" data-adclick="${esc(p.ad.id)}" href="pages/product-details.html?id=${esc(p.id)}&ad=${esc(p.ad.id)}">View product</a></div><div class="art"><img src="${p.images[0]}" alt=""></div></div></div>`)
      ];
      const featured = [...feat, ...all.items.filter((p) => !feat.some((f) => f.id === p.id))].slice(0, 8);
      app.innerHTML = `<section class="hero" aria-label="Promotions"><div class="slides" id="slides">${slides.join('')}</div><button class="harr l" aria-label="Previous">‹</button><button class="harr r" aria-label="Next">›</button><div class="hdots">${slides.map((_, i) => `<button data-i="${i}" aria-label="Slide ${i + 1}"></button>`).join('')}</div></section>
      <div class="wrap">
      <section class="sec"><div class="sh"><h2>Shop by Category</h2><a href="pages/categories.html">All categories →</a></div><div class="cats">${cats.map((c) => `<a class="cat" href="pages/products.html?category=${c.id}"><div class="ci" style="background:hsl(${c.hue},55%,45%)">${ICON[c.id] || '🛍️'}</div>${esc(c.name)}<small>${counts[c.id] || 0} products</small></a>`).join('')}</div></section>
      <section class="sec"><div class="banners"><a class="banner b1" href="pages/products.html?type=B2B"><h3>Wholesale Deals</h3><p>Bulk tier pricing from verified factories</p><span>Shop B2B →</span></a><a class="banner b2" href="pages/products.html?type=C2C"><h3>Pakistan Marketplace</h3><p>Local sellers · PKR prices · COD available</p><span>Shop C2C →</span></a><a class="banner b3" href="pages/advertising.html"><h3>Promote Your Product</h3><p>Reach more buyers with product ads</p><span>Advertise →</span></a></div></section>
      <section class="sec"><div class="sh"><h2>Featured Products</h2><a href="pages/products.html">View all →</a></div><div class="grid">${featured.map(U.card).join('')}</div></section>
      <section class="sec"><div class="split"><div class="panel navy"><h3>🌍 Global B2B Wholesale</h3><p>Manufacturers and wholesalers with MOQ, quantity tiers and USD pricing for international buyers.</p><a class="btn" href="pages/products.html?type=B2B">Explore wholesale</a></div><div class="panel teal"><h3>🇵🇰 Pakistan C2C Marketplace</h3><p>Buy and sell new and handmade goods across Pakistan with local payment methods in PKR.</p><a class="btn" href="pages/products.html?type=C2C">Explore Pakistan</a></div></div></section>
      <section class="sec"><div class="sh"><h2>Global B2B Wholesale</h2><a href="pages/products.html?type=B2B">More →</a></div><div class="grid">${b2b.items.map(U.card).join('')}</div></section>
      <section class="sec"><div class="sh"><h2>Pakistan C2C Marketplace</h2><a href="pages/products.html?type=C2C">More →</a></div><div class="grid">${c2c.items.map(U.card).join('')}</div></section>
      <section class="sec"><div class="sh"><h2>Trending Products</h2></div><div class="grid">${all.items.slice(0, 4).map(U.card).join('')}</div></section>
      <section class="sec"><div class="sh"><h2>Featured Sellers</h2></div><div class="sellers">${sellers.slice(0, 4).map((s) => `<a class="sc" href="pages/products.html?seller=${esc(s.id)}"><div class="av">${esc((s.storeName || '?')[0])}</div><b>${esc(s.storeName)}</b>${s.verified ? ' ✔' : ''}<div class="muted">${esc(s.location || '')}</div><div class="pill" style="margin-top:8px">${s.products} products</div></a>`).join('')}</div></section>
      <section class="sec"><div class="trust"><div><i>🛡️</i><b>Admin-reviewed listings</b><small>Every product is approved before it goes live</small></div><div><i>💬</i><b>Direct seller inquiries</b><small>Talk to the seller, no middleman</small></div><div><i>💳</i><b>Separate PK &amp; global payments</b><small>PKR locally, USD internationally</small></div><div><i>🚚</i><b>Wholesale &amp; retail</b><small>One platform for B2B and C2C</small></div></div></section>
      <section class="sec"><div class="panel navy"><h3>Need help? We’re here for you.</h3><p>Questions about buying, selling or your account? Get in touch with the MSUKASHA team.</p><a class="btn" href="pages/contact.html">Contact Us</a></div></section>
      <section class="sec"><div class="news"><div><h3>Get marketplace updates</h3><p>New suppliers, deals and tips — no spam.</p></div><form id="nl"><input type="email" required placeholder="Your email address" aria-label="Email"><button class="btn" type="submit">Subscribe</button></form></div></section></div>`;
      slider(); $('#nl').onsubmit = async (e) => { e.preventDefault(); try { await API.call('newsletter.subscribe', { email: e.target.querySelector('input').value }); U.toast('Subscribed. Thank you!', 'ok'); e.target.reset(); } catch (er) { U.toast(er.message, 'bad'); } };
    } catch (e) { U.error(app, e, home); }
  }
  function slider() {
    const s = $('#slides'), n = s.children.length, dots = $$('.hdots button'); let i = 0, t;
    const go = (k) => { i = (k + n) % n; s.style.transform = `translateX(-${i * 100}%)`; dots.forEach((d, j) => d.classList.toggle('on', j === i)); }; const auto = () => { clearInterval(t); t = setInterval(() => go(i + 1), 6000); };
    $('.harr.l').onclick = () => { go(i - 1); auto(); }; $('.harr.r').onclick = () => { go(i + 1); auto(); }; dots.forEach((d) => (d.onclick = () => { go(+d.dataset.i); auto(); })); go(0); auto();
  }

  /* ---------------- LISTING ---------------- */
  async function listing() {
    const app = $('#app'), cats = await API.call('categories.list');
    const S = { q: U.qs('q') || '', category: U.qs('category') || '', type: U.qs('type') || '', min: U.qs('min') || '', max: U.qs('max') || '', location: U.qs('location') || '', seller: U.qs('seller') || '', sort: U.qs('sort') || 'latest', cur: U.qs('cur') || 'USD', page: +U.qs('page') || 1 };
    app.innerHTML = `<div class="wrap"><div class="crumbs"><a href="index.html">Home</a> / Products</div><div class="listing"><aside class="filters" id="flt"><form id="ff">
    <h4>Marketplace</h4><div class="seg" id="tseg">${[['', 'All'], ['B2B', 'B2B'], ['C2C', 'C2C']].map((t) => `<button type="button" data-t="${t[0]}">${t[1]}</button>`).join('')}</div>
    <h4>Category</h4><select name="category"><option value="">All categories</option>${cats.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
    <h4>Price range</h4><select name="cur"><option value="USD">USD ($)</option><option value="PKR">PKR (Rs.)</option></select><div class="row2" style="margin-top:8px"><input name="min" type="number" min="0" placeholder="Min"><input name="max" type="number" min="0" placeholder="Max"></div>
    <h4>Location</h4><input name="location" placeholder="e.g. Lahore, Shenzhen">
    <div id="sellerTag"></div><button class="btn block mt" type="submit">Apply filters</button><button class="btn block ghost" style="margin-top:8px" type="button" id="clr">Clear all</button></form></aside>
    <div><div class="toolbar"><div id="count" class="muted">Loading…</div><div class="flex"><label for="sort" class="muted">Sort by</label><select id="sort" style="padding:8px;border:1.5px solid var(--line);border-radius:8px"><option value="latest">Latest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="popular">Popularity</option></select></div></div><div id="res"></div><div class="pager" id="pg"></div></div></div></div>`;
    const f = $('#ff'); const sync = () => { f.category.value = S.category; f.cur.value = S.cur; f.min.value = S.min; f.max.value = S.max; f.location.value = S.location; $('#sort').value = S.sort; $$('#tseg button').forEach((b) => b.classList.toggle('on', b.dataset.t === S.type)); $('#sellerTag').innerHTML = S.seller ? `<div class="note info mt">Filtered by one seller <a href="#" id="rmS" style="text-decoration:underline">remove</a></div>` : ''; if ($('#rmS')) $('#rmS').onclick = (e) => { e.preventDefault(); S.seller = ''; S.page = 1; run(); }; };
    async function run() {
      sync(); const url = new URLSearchParams(); Object.entries(S).forEach(([k, v]) => { if (v && !(k === 'page' && v === 1) && !(k === 'sort' && v === 'latest') && !(k === 'cur' && v === 'USD')) url.set(k, v); }); history.replaceState(null, '', location.pathname + (url.toString() ? '?' + url : ''));
      const res = $('#res'); res.innerHTML = '<div class="grid">' + '<div class="skel"></div>'.repeat(4) + '</div>';
      try {
        const r = await API.call('products.list', { q: S.q, category: S.category, type: S.type, min: +S.min || '', max: +S.max || '', cur: S.cur, location: S.location, seller: S.seller, sort: S.sort, page: S.page, perPage: 12 });
        let sp = []; if (S.page === 1 && !S.seller) { const ads = await API.call('ads.active', { placement: 'category' }); sp = ads.filter((a) => (!S.category || a.category === S.category) && (!S.type || a.type === S.type) && (!S.q || a.title.toLowerCase().includes(S.q.toLowerCase()))).slice(0, 3); }
        const rest = r.items.filter((p) => !sp.some((s) => s.id === p.id));
        $('#count').textContent = `${r.total} product${r.total === 1 ? '' : 's'} found${S.q ? ' for “' + S.q + '”' : ''}`;
        if (!r.items.length) U.empty(res, 'No products found', 'Try different keywords or clear some filters.', ['Browse all products', 'pages/products.html']); else res.innerHTML = `<div class="grid">${sp.map((p) => U.card(p).replace('<span class="badge', '<span class="badge ad" style="left:auto;right:auto;top:auto;bottom:10px">Sponsored</span><span class="badge')).join('')}${rest.map(U.card).join('')}</div>`;
        U.pager($('#pg'), r.page, r.pages, (n) => { S.page = n; run(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
      } catch (e) { U.error(res, e, run); }
    }
    f.onsubmit = (e) => { e.preventDefault(); Object.assign(S, { category: f.category.value, cur: f.cur.value, min: f.min.value, max: f.max.value, location: f.location.value.trim(), page: 1 }); run(); };
    $('#tseg').onclick = (e) => { const b = e.target.closest('button'); if (b) { S.type = b.dataset.t; S.page = 1; run(); } };
    $('#sort').onchange = (e) => { S.sort = e.target.value; S.page = 1; run(); };
    $('#clr').onclick = () => { Object.assign(S, { q: '', category: '', type: '', min: '', max: '', location: '', seller: '', sort: 'latest', page: 1 }); run(); };
    $('#sq').value = S.q; run();
  }

  /* ---------------- DETAILS ---------------- */
  async function details() {
    const app = $('#app'), id = U.qs('id'), adId = U.qs('ad'); U.loading(app);
    try {
      const p = await API.call('products.get', { id }); const b2b = p.type === 'B2B', s = p.seller; let qty = b2b ? p.moq : 1;
      const rel = (await API.call('products.list', { category: p.category, perPage: 5 })).items.filter((x) => x.id !== p.id).slice(0, 4);
      document.title = p.title + ' — MSUKASHA';
      app.innerHTML = `<div class="wrap"><div class="crumbs"><a href="index.html">Home</a> / <a href="pages/products.html?category=${p.category}">${esc(p.category)}</a> / ${esc(p.title)}</div>
      ${p.status !== 'approved' ? `<div class="note">This product is <b>${esc(p.status)}</b> and not visible to the public.</div>` : ''}
      <div class="pd"><div class="gal"><div class="main"><img id="mainimg" src="${p.images[0]}" alt="${esc(p.title)}"></div><div class="thumbs">${p.images.map((im, i) => `<img src="${im}" class="${i ? '' : 'on'}" alt="Image ${i + 1}">`).join('')}</div></div>
      <div><span class="badge ${b2b ? 'b2b' : 'c2c'}">${b2b ? 'B2B Wholesale' : 'C2C Pakistan'}</span>${adId ? ' <span class="badge ad">Sponsored</span>' : ''}<h1>${esc(p.title)}</h1>${U.stars(p.rating, p.reviews)}
      <div class="price" id="pprice">${U.price(p)}${b2b ? ' <small>per unit</small>' : ''}</div>
      ${b2b ? `<div class="box"><b>Bulk pricing</b> — MOQ ${p.moq}<table class="t" style="margin-top:8px"><tr><th>Quantity</th><th>Unit price</th></tr>${p.tiers.map((t, i) => `<tr><td>${t.min}${p.tiers[i + 1] ? ' – ' + (p.tiers[i + 1].min - 1) : '+'}</td><td>${API.money(t.price, p.currency)}</td></tr>`).join('')}</table></div>` : ''}
      <p class="muted">📍 ${esc(p.location)} · ${p.stock > 0 ? `<b style="color:var(--ok)">In stock (${p.stock})</b>` : '<b style="color:var(--bad)">Out of stock</b>'}</p>
      <div class="flex mt"><span>Quantity</span><div class="qty"><button id="qm" aria-label="Decrease">−</button><input id="qin" type="number" min="${b2b ? p.moq : 1}" value="${qty}"><button id="qp" aria-label="Increase">+</button></div></div>
      <div class="btns"><button class="btn" id="inq">✉ Send Inquiry</button><button class="btn navy" id="addc" ${p.stock < 1 ? 'disabled' : ''}>🛒 Add to Cart</button><button class="btn ghost" id="wl">♡ Wishlist</button><button class="btn ghost" id="sh">⤴ Share</button></div>
      <div class="box"><b>Seller:</b> <a href="pages/products.html?seller=${esc(s.id)}" style="color:var(--orange)">${esc(s.storeName)}</a> ${s.verified ? '✔ Verified' : ''}<br><span class="muted">${esc(s.location || '')} · Member since ${esc(s.joined || '')}</span></div>
      <a href="#" id="rep" class="muted" style="font-size:13px">⚑ Report this listing</a></div></div>
      <div class="tabs"><button class="on" data-tab="d">Description</button><button data-tab="s">Specifications</button><button data-tab="v">Seller &amp; Shipping</button></div>
      <div id="tab"></div>
      ${rel.length ? `<section class="sec"><div class="sh"><h2>Related Products</h2></div><div class="grid">${rel.map(U.card).join('')}</div></section>` : ''}</div>`;
      const tabs = { d: `<p>${esc(p.description)}</p>`, s: `<div class="tblwrap"><table class="t">${Object.entries(Object.assign({ Category: p.category, Type: b2b ? 'Wholesale (B2B)' : 'Consumer (C2C)', Location: p.location }, p.specs || {})).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table></div>`, v: `<p><b>${esc(s.storeName)}</b> (${esc(s.location || '')}). Use <b>Send Inquiry</b> to ask about shipping, samples and customisation — your message goes directly to this seller.</p>` };
      const showTab = (k) => { $('#tab').innerHTML = tabs[k]; $$('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === k)); }; showTab('d'); $$('.tabs button').forEach((b) => (b.onclick = () => showTab(b.dataset.tab)));
      $$('.thumbs img').forEach((t) => (t.onclick = () => { $('#mainimg').src = t.src; $$('.thumbs img').forEach((x) => x.classList.toggle('on', x === t)); }));
      const q = $('#qin'), upd = () => { qty = Math.max(+q.value || 1, 1); if (b2b) $('#pprice').innerHTML = `${API.money(API.unitPrice(p, qty), p.currency)} <small>per unit at ${qty}${qty < p.moq ? ' — below MOQ ' + p.moq : ''}</small>`; };
      q.oninput = upd; $('#qm').onclick = () => { q.value = Math.max(+q.value - 1, 1); upd(); }; $('#qp').onclick = () => { q.value = +q.value + 1; upd(); }; upd();
      $('#inq').onclick = () => Inq.open(p.id, { adId });
      $('#addc').onclick = () => { upd(); if (b2b && qty < p.moq) return U.toast('Minimum order quantity is ' + p.moq, 'bad'); U.cart.add(p.id, qty, b2b ? p.moq : 1); };
      const wl = $('#wl'), wsync = () => { const on = U.wl.get().includes(p.id); wl.textContent = (on ? '♥' : '♡') + ' Wishlist'; }; wsync(); wl.onclick = () => { U.wl.toggle(p.id); wsync(); };
      $('#sh').onclick = async () => { const u = location.href; try { if (navigator.share) await navigator.share({ title: p.title, url: u }); else { await navigator.clipboard.writeText(u); U.toast('Link copied', 'ok'); } } catch (e) { U.toast('Copy this link: ' + u); } };
      $('#rep').onclick = async (e) => { e.preventDefault(); await U.ready; if (!U.me) return (location.href = 'pages/login.html?next=' + encodeURIComponent(location.pathname + location.search)); U.modal('Report listing', '<form><div class="field"><label>What is wrong with this listing?</label><textarea required rows="3"></textarea></div><button class="btn block">Submit report</button></form>', (b, close) => { b.querySelector('form').onsubmit = async (ev) => { ev.preventDefault(); try { await API.call('reports.create', { targetType: adId ? 'ad' : 'product', targetId: adId || p.id, reason: b.querySelector('textarea').value }); close(); U.toast('Report submitted', 'ok'); } catch (er) { U.toast(er.message, 'bad'); } }; }); };
    } catch (e) { U.error(app, e, details); }
  }

  /* ---------------- CATEGORIES ---------------- */
  async function categories() {
    const app = $('#app'); U.loading(app);
    try {
      const [cats, all] = await Promise.all([API.call('categories.list'), API.call('products.list', { perPage: 200 })]); const n = {}; all.items.forEach((p) => (n[p.category] = (n[p.category] || 0) + 1));
      app.innerHTML = `<div class="wrap"><div class="crumbs"><a href="index.html">Home</a> / Categories</div><div class="sh"><h2>All Categories</h2></div><div class="cats">${cats.map((c) => `<a class="cat" href="pages/products.html?category=${c.id}"><div class="ci" style="background:hsl(${c.hue},55%,45%)">${ICON[c.id] || '🛍️'}</div>${esc(c.name)}<small>${n[c.id] || 0} products</small></a>`).join('')}</div></div>`;
    } catch (e) { U.error(app, e, categories); }
  }
  ({ home, products: listing, details, categories }[page] || (() => {}))();
})();
