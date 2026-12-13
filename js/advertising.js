/* Product-based advertising. Every ad = product + seller + package + placement + duration. */
window.Ads = (function () {
  const { esc, $, $$ } = U;
  const PL = { hero: 'Homepage hero banner', featured: 'Homepage featured products', category: 'Top of category / search results' };

  function payModal(paymentId) {
    Promise.all([API.call('payments.list', {}), API.call('settings.get')]).then(([l, st]) => { const p = l.find((x) => x.id === paymentId); if (!p) return U.toast('Payment not found', 'bad'); U.modal('Pay for advertisement', '<div id="pp"></div>', (b, close) => pane(b, p, st, close)); }).catch((e) => U.toast(e.message, 'bad'));
    function pane(b, p, st, close) { Pay.pane($('#pp', b), p, st, () => { close(); document.dispatchEvent(new Event('ads:changed')); }); }
  }

  /* ----- advertising page ----- */
  async function pageInit() {
    const app = $('#app'); U.loading(app);
    try {
      const pk = await API.call('ads.packages'); await U.ready;
      const S = { product: null, pkg: null, placement: '', days: 7, market: (U.me && U.me.market) || 'PK' };
      const price = (k) => S.market === 'PK' ? API.money(k.pricePKR, 'PKR') : API.money(k.priceUSD, 'USD');
      const draw = async () => {
        let mine = [];
        if (U.me && U.me.role === 'seller') { try { mine = (await API.call('products.mine')).filter((p) => p.status === 'approved'); } catch (e) {} }
        app.innerHTML = `<div class="wrap"><div class="crumbs"><a href="index.html">Home</a> / Advertise</div><div class="sh"><h2>Advertise a Product on MSUKASHA</h2></div><p class="muted" style="max-width:760px;margin-bottom:18px">Every advertisement promotes one specific product. Buyers who click it land on that exact product page, and any inquiry goes straight to the product's seller. Ads go live after payment is verified and an admin approves them, and expire automatically.</p>
        <div class="seg" style="max-width:380px;margin-bottom:18px"><button class="${S.market === 'PK' ? 'on' : ''}" data-m="PK">🇵🇰 Pay in PKR</button><button class="${S.market === 'INTL' ? 'on' : ''}" data-m="INTL">🌍 Pay in USD</button></div>
        <div class="pkgs">${pk.map((k) => `<div class="pkg ${S.pkg && S.pkg.id === k.id ? 'on' : ''}" data-pkg="${esc(k.id)}"><h3>${esc(k.name)}</h3><div class="price">${price(k)}</div><p class="muted">Up to ${k.maxDays} days</p><p>${esc(k.features)}</p><div style="margin-top:8px">${k.placements.map((p) => `<span class="pill">${esc(PL[p] || p)}</span>`).join(' ')}</div></div>`).join('')}</div>
        <div class="card mt" id="wiz">${wiz(mine)}</div></div>`;
        $$('[data-m]', app).forEach((b) => (b.onclick = () => { S.market = b.dataset.m; draw(); }));
        $$('[data-pkg]', app).forEach((b) => (b.onclick = () => { S.pkg = pk.find((k) => k.id === b.dataset.pkg); S.placement = S.pkg.placements[0]; S.days = Math.min(S.days, S.pkg.maxDays); draw(); }));
        const f = $('#adf'); if (f) { f.onsubmit = async (e) => { e.preventDefault(); if (!S.pkg) return U.toast('Select a package above first.', 'bad'); if (!f.product.value) return U.toast('Select a product.', 'bad');
          await U.busy($('button', f), async () => { try { const r = await API.call('ads.create', { productId: f.product.value, packageId: S.pkg.id, placement: f.placement.value, days: +f.days.value, market: S.market }); U.toast('Request created. Complete payment to submit it for approval.', 'ok'); payModal(r.payment.id); document.addEventListener('ads:changed', () => (location.href = 'pages/seller-dashboard.html#advertising'), { once: true }); } catch (er) { U.toast(er.message, 'bad'); } }); };
          f.product.value = S.product || ''; f.product.onchange = () => (S.product = f.product.value); f.days.onchange = () => (S.days = +f.days.value); }
      };
      const wiz = (mine) => {
        if (!U.me) return `<h3>Create an advertisement</h3><p class="muted">Log in as a seller to advertise your products.</p><a class="btn" href="pages/login.html?next=pages/advertising.html">Log in</a> <a class="btn ghost" href="pages/register.html?role=seller">Register as seller</a>`;
        if (U.me.role !== 'seller') return `<h3>Create an advertisement</h3><div class="note">Only seller accounts can advertise. <a href="pages/register.html?role=seller" style="text-decoration:underline">Register a seller account</a>.</div>`;
        if (!mine.length) return `<h3>Create an advertisement</h3><div class="note">You have no approved products yet. <a href="pages/seller-dashboard.html#products" style="text-decoration:underline">Submit a product for approval</a> first — only approved products can be advertised.</div>`;
        return `<h3>Create an advertisement</h3><div class="steps"><div class="on">1 · Product &amp; package</div><div>2 · Payment</div><div>3 · Admin approval</div><div>4 · Live</div></div><form id="adf" novalidate><div class="row2"><div class="field"><label>Product to advertise</label><select name="product" required><option value="">— select your product —</option>${mine.map((p) => `<option value="${esc(p.id)}">${esc(p.title)}</option>`).join('')}</select></div><div class="field"><label>Package</label><input disabled value="${S.pkg ? esc(S.pkg.name + ' — ' + price(S.pkg)) : 'Select a package above'}"></div></div><div class="row2"><div class="field"><label>Placement</label><select name="placement">${(S.pkg ? S.pkg.placements : []).map((p) => `<option value="${p}" ${p === S.placement ? 'selected' : ''}>${esc(PL[p])}</option>`).join('')}</select></div><div class="field"><label>Duration (days${S.pkg ? ', max ' + S.pkg.maxDays : ''})</label><input name="days" type="number" min="1" max="${S.pkg ? S.pkg.maxDays : 30}" value="${S.days}" required></div></div>${S.pkg ? `<div class="note info">Total: <b>${price(S.pkg)}</b> (${S.market === 'PK' ? 'PKR' : 'USD'}). Advertising payments are recorded separately from product orders.</div>` : ''}<button class="btn" type="submit">Submit request &amp; continue to payment</button></form>`;
      };
      draw();
    } catch (e) { U.error(app, e, pageInit); }
  }

  /* ----- seller "Advertising" tab ----- */
  async function sellerTab(el) {
    el.innerHTML = '<div class="spin"></div>'; const redraw = () => sellerTab(el); document.addEventListener('ads:changed', redraw, { once: true });
    try {
      const [ads, pays] = await Promise.all([API.call('ads.mine'), API.call('payments.list', { kind: 'ad' })]); const g = (s) => ads.filter((a) => a.status === s).length;
      const secs = [['Active', ['active']], ['Pending approval', ['pending_approval', 'awaiting_verification']], ['Awaiting payment', ['awaiting_payment']], ['Rejected / suspended', ['rejected', 'suspended']], ['Expired', ['expired']]];
      el.innerHTML = `<div class="flex" style="margin-bottom:14px"><h3 style="font-size:20px">Advertising</h3><span class="sp"></span><a class="btn" href="pages/advertising.html">+ Create advertisement</a></div>
      <div class="stats"><div class="stat"><b>${g('active')}</b><span>Active ads</span></div><div class="stat"><b>${g('pending_approval') + g('awaiting_verification')}</b><span>Pending</span></div><div class="stat"><b>${ads.reduce((s, a) => s + a.clicks, 0)}</b><span>Total clicks</span></div><div class="stat"><b>${ads.reduce((s, a) => s + (a.inquiries || 0), 0)}</b><span>Ad inquiries</span></div></div>
      ${ads.length ? secs.map(([t, st]) => { const l = ads.filter((a) => st.includes(a.status)); return l.length ? `<div class="card"><h3>${t} (${l.length})</h3><div class="tblwrap"><table class="t"><tr><th>Product</th><th>Package</th><th>Placement</th><th>Status</th><th>Payment</th><th>Clicks</th><th>Inquiries</th><th>Runs</th><th></th></tr>${l.map((a) => { const p = pays.find((x) => x.id === a.paymentId) || {}; return `<tr><td>${esc(a.productTitle)}</td><td>${esc(a.packageName)}</td><td>${esc(a.placement)}</td><td>${U.pill(a.status)}${a.reason ? '<br><small class="muted">' + esc(a.reason) + '</small>' : ''}</td><td>${U.pill(p.status || '—')}<br><small>${p.amount ? API.money(p.amount, p.currency) : ''}</small></td><td>${a.clicks}</td><td>${a.inquiries || 0}</td><td>${a.endsAt ? U.day(a.startsAt) + ' → ' + U.day(a.endsAt) : a.days + ' days'}</td><td>${p.status === 'unpaid' ? `<button class="btn sm" data-pay="${esc(p.id)}">Pay now</button>` : p.id ? `<button class="btn sm ghost" data-rc="${esc(p.id)}">Receipt</button>` : ''}</td></tr>`; }).join('')}</table></div></div>` : ''; }).join('') : '<div class="state"><h3>No advertisements yet</h3><p>Promote an approved product to reach more buyers.</p><a class="btn" href="pages/advertising.html">Create your first ad</a></div>'}`;
      $$('[data-pay]', el).forEach((b) => (b.onclick = () => payModal(b.dataset.pay)));
      $$('[data-rc]', el).forEach((b) => (b.onclick = () => Pay.receipt(pays.find((x) => x.id === b.dataset.rc))));
    } catch (e) { U.error(el, e, redraw); }
  }
  if (document.body.dataset.page === 'advertising') pageInit();
  return { payModal, sellerTab, PL };
})();
