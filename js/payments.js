/* Payments: shared payment pane + cart + SEPARATE Pakistan / International checkouts.
 * Security: no card number / CVV field exists anywhere. Card payments go to the provider's HOSTED page (backend creates the session).
 * A customer-submitted reference never marks anything paid: status stays "pending" until the provider (webhook) or an admin verifies it. */
window.Pay = (function () {
  const { esc, $, $$ } = U;
  const LABEL = { bank: ['🏦 Pakistani Bank Transfer', 'Transfer to the MSUKASHA account, then submit your transfer reference.'], jazzcash: ['📲 JazzCash', 'Send via JazzCash and submit the transaction ID.'], easypaisa: ['📲 Easypaisa', 'Send via Easypaisa and submit the transaction ID.'], cod: ['💵 Cash on Delivery', 'Pay the seller when your order arrives (retail items only).'], card: ['💳 International Card (secure hosted page)', 'You will be redirected to the payment provider. Card details are never entered on or stored by MSUKASHA.'], wire: ['🏛️ Bank Wire Transfer', 'For eligible wholesale orders. Submit your wire reference after sending.'] };
  const methodsFor = (market, st, includeCod) => Object.keys(LABEL).filter((m) => (market === 'PK' ? ['bank', 'jazzcash', 'easypaisa', 'cod'] : ['card', 'wire']).includes(m) && (st[market === 'PK' ? 'pk' : 'intl'].methods[m]) && (m !== 'cod' || includeCod));
  const methodList = (ms, sel, name) => ms.map((m) => `<label class="opt ${m === sel ? 'on' : ''}"><input type="radio" name="${name}" value="${m}" ${m === sel ? 'checked' : ''}><div><b>${LABEL[m][0]}</b><small>${LABEL[m][1]}</small></div></label>`).join('');
  const bindOpts = (root) => root.addEventListener('change', (e) => { if (e.target.type === 'radio') $$('.opt', root).forEach((o) => o.classList.toggle('on', o.querySelector('input').checked)); });

  /* Pay a created payment record (ad or order). */
  async function pane(el, pay, st, done) {
    const ms = methodsFor(pay.market, st, false), cur = pay.method && ms.includes(pay.method) ? pay.method : ms[0];
    if (!ms.length) { U.empty(el, 'No payment methods enabled', 'Please contact support.'); return; }
    el.innerHTML = `<div class="mkt ${pay.market === 'PK' ? 'pk' : 'intl'}">${pay.market === 'PK' ? '🇵🇰 Pakistan payment' : '🌍 International payment'} · Amount due: ${API.money(pay.amount, pay.currency)} · Ref ${esc(pay.txnId)}</div><form id="pform"><div id="ml">${methodList(ms, cur, 'pm')}</div><div id="minfo"></div><button class="btn block mt" type="submit"></button></form>`;
    const f = $('#pform', el), info = $('#minfo', el), btn = $('button', f); bindOpts(f);
    const upd = () => { const m = f.pm.value; btn.textContent = m === 'card' ? 'Continue to secure card gateway' : 'Submit payment reference';
      info.innerHTML = m === 'card' ? '<div class="note info">You will complete payment on the provider’s hosted page. Your order is only marked paid when the provider confirms it.</div>' : `<div class="note info">${esc(pay.market === 'PK' ? st.pk.bankDetails : st.intl.wireDetails)}</div><div class="field"><label>${m === 'wire' || m === 'bank' ? 'Transfer reference / receipt no.' : 'Wallet transaction ID'}</label><input name="ref" required placeholder="e.g. TID123456789"></div><div class="note">Submitting a reference does <b>not</b> mark the order paid. It is verified against the actual bank / wallet statement first.</div>`; };
    f.addEventListener('change', (e) => { if (e.target.name === 'pm') upd(); }); upd();
    f.onsubmit = async (e) => { e.preventDefault(); const m = f.pm.value;
      if (m !== 'card' && !U.validate(f)) return;
      await U.busy(btn, async () => { try {
        if (m === 'card') { await API.call('payments.gatewayStart', { id: pay.id, method: 'card' }); gatewayDemo(el, pay, done); }
        else { await API.call('payments.submit', { id: pay.id, method: m, reference: f.ref.value }); U.toast('Reference submitted. Awaiting verification.', 'ok'); done && done('pending'); }
      } catch (er) { U.toast(er.message, 'bad'); } });
    };
  }
  function gatewayDemo(el, pay, done) {
    el.innerHTML = `<div class="state"><h3>Secure card gateway</h3><p>In production the customer is redirected to the payment provider’s hosted page and the provider confirms the result to your backend by signed webhook.</p><div class="note">DEMO ONLY — simulate the provider’s webhook result:</div><div class="flex" style="justify-content:center;margin-top:12px"><button class="btn ok" id="gok">Provider: payment succeeded</button><button class="btn bad" id="gno">Provider: payment failed</button></div></div>`;
    const go = (ok) => async () => { try { await API.call('payments.demoGatewayResult', { id: pay.id, ok }); U.toast(ok ? 'Payment confirmed by gateway' : 'Payment failed', ok ? 'ok' : 'bad'); done && done(ok ? 'success' : 'failed'); } catch (e) { U.toast(e.message, 'bad'); } };
    $('#gok', el).onclick = go(true); $('#gno', el).onclick = go(false);
  }
  function receipt(p) {
    U.modal('Payment receipt', `<div id="rc"><div class="flex"><b>MSUKASHA</b><span class="sp"></span>${U.pill(p.status)}</div><table class="t"><tr><th>Transaction ID</th><td>${esc(p.txnId)}</td></tr><tr><th>Type</th><td>${esc(p.kind)}</td></tr><tr><th>Market</th><td>${p.market === 'PK' ? 'Pakistan (PKR)' : 'International (' + esc(p.currency) + ')'}</td></tr><tr><th>Amount</th><td><b>${API.money(p.amount, p.currency)}</b></td></tr><tr><th>Method</th><td>${esc(p.method || '—')}</td></tr><tr><th>Provider / bank reference</th><td>${esc(p.reference || '—')}</td></tr><tr><th>Order / Ad</th><td>${esc(p.orderId || p.adId || '—')}</td></tr><tr><th>Date</th><td>${U.date(p.createdAt)}</td></tr></table><h4 style="margin:14px 0 6px">History</h4>${(p.history || []).map((h) => `<div class="muted" style="font-size:13px">${U.date(h.at)} — ${esc(h.note)}</div>`).join('') || '<div class="muted">—</div>'}<button class="btn ghost mt" onclick="window.print()">Print receipt</button></div>`);
  }

  /* ---------- cart ---------- */
  async function cartPage() {
    const app = $('#app'); U.loading(app);
    const draw = async () => {
      const cart = U.cart.get(); if (!cart.length) return U.empty(app, 'Your cart is empty', 'Browse products and add them to your cart.', ['Start shopping', 'pages/products.html']);
      try {
        const [st, ...ps] = await Promise.all([API.call('settings.get'), ...cart.map((c) => API.call('products.get', { id: c.productId }).catch(() => null))]);
        const rows = cart.map((c, i) => ({ c, p: ps[i] })).filter((r) => r.p); if (rows.length !== cart.length) U.cart.set(rows.map((r) => r.c));
        const unit = (r) => API.unitPrice(r.p, r.c.qty), toCur = (v, from, to) => from === to ? v : from === 'USD' ? v * st.usdToPkr : v / st.usdToPkr;
        const tot = (cur) => rows.reduce((s, r) => s + toCur(unit(r) * r.c.qty, r.p.currency, cur), 0);
        app.innerHTML = `<div class="wrap"><div class="crumbs"><a href="index.html">Home</a> / Cart</div><div class="pk-intl"><div class="tblwrap"><table class="t"><tr><th>Product</th><th>Unit</th><th>Qty</th><th>Subtotal</th><th></th></tr>${rows.map((r) => `<tr><td><div class="flex"><img src="${r.p.images[0]}" style="width:56px;height:46px;object-fit:cover;border-radius:6px" alt=""><a href="pages/product-details.html?id=${esc(r.p.id)}"><b>${esc(r.p.title)}</b></a></div><small class="muted">${esc(r.p.type)}${r.p.moq ? ' · MOQ ' + r.p.moq : ''}</small></td><td>${API.money(unit(r), r.p.currency)}</td><td><input type="number" min="${r.p.moq || 1}" value="${r.c.qty}" data-q="${esc(r.p.id)}" style="width:80px;padding:6px;border:1.5px solid var(--line);border-radius:6px"></td><td>${API.money(unit(r) * r.c.qty, r.p.currency)}</td><td><button class="btn sm ghost" data-rm="${esc(r.p.id)}">Remove</button></td></tr>`).join('')}</table></div>
        <div class="card"><h3>Order summary</h3><p class="muted">Choose where you are paying from. Pakistan and International checkouts are separate.</p><div class="mkt pk">🇵🇰 Pakistan · ${API.money(tot('PKR'), 'PKR')}</div><a class="btn block" href="pages/pakistan-checkout.html">Checkout — Pakistan (PKR)</a><div class="mkt intl mt">🌍 International · ${API.money(tot('USD'), 'USD')}</div><a class="btn navy block" href="pages/international-checkout.html">Checkout — International (USD)</a><p class="muted mt" style="font-size:12px">Rate used: 1 USD = Rs. ${st.usdToPkr}. Final prices are recalculated by the server at checkout.</p></div></div></div>`;
        $$('[data-q]', app).forEach((i) => (i.onchange = () => { const c = U.cart.get(), x = c.find((k) => k.productId === i.dataset.q); x.qty = Math.max(+i.value || 1, +i.min || 1); U.cart.set(c); draw(); }));
        $$('[data-rm]', app).forEach((b) => (b.onclick = () => { U.cart.remove(b.dataset.rm); draw(); }));
      } catch (e) { U.error(app, e, draw); }
    };
    draw();
  }

  /* ---------- checkout (market = 'PK' | 'INTL') ---------- */
  async function checkout(market) {
    const app = $('#app'); const me = await U.guard(['customer', 'seller']); if (!me) return;
    const cart = U.cart.get(); if (!cart.length) return U.empty(app, 'Your cart is empty', '', ['Start shopping', 'pages/products.html']);
    U.loading(app); const cur = market === 'PK' ? 'PKR' : 'USD';
    try {
      const [st, ...ps] = await Promise.all([API.call('settings.get'), ...cart.map((c) => API.call('products.get', { id: c.productId }))]);
      const rows = cart.map((c, i) => ({ c, p: ps[i] })), conv = (v, from) => from === cur ? v : from === 'USD' ? v * st.usdToPkr : v / st.usdToPkr;
      const total = rows.reduce((s, r) => s + conv(API.unitPrice(r.p, r.c.qty), r.p.currency) * r.c.qty, 0), hasB2B = rows.some((r) => r.p.type === 'B2B');
      const ms = methodsFor(market, st, !hasB2B);
      app.innerHTML = `<div class="wrap"><div class="crumbs"><a href="pages/cart.html">Cart</a> / ${market === 'PK' ? 'Pakistan' : 'International'} checkout</div>
      <div class="mkt ${market === 'PK' ? 'pk' : 'intl'}">${market === 'PK' ? '🇵🇰 Pakistan checkout — all prices in PKR (Rs.)' : '🌍 International checkout — all prices in USD ($)'} <a href="pages/${market === 'PK' ? 'international' : 'pakistan'}-checkout.html" style="text-decoration:underline;float:right;font-weight:400">Switch to ${market === 'PK' ? 'International' : 'Pakistan'}</a></div>
      <div class="steps"><div class="on" id="st1">1 · Delivery &amp; payment method</div><div id="st2">2 · Pay</div><div id="st3">3 · Confirmation</div></div>
      <div class="pk-intl"><div id="main"><form id="cf" class="card" novalidate><h3>Delivery details</h3><div class="row2"><div class="field"><label>Full name</label><input name="name" required value="${esc(me.name)}"></div><div class="field"><label>Phone</label><input name="phone" required value="${esc(me.phone || '')}"></div></div><div class="field"><label>Address</label><input name="line1" required></div><div class="row2"><div class="field"><label>City</label><input name="city" required></div>${market === 'INTL' ? '<div class="field"><label>Country</label><input name="country" required></div>' : '<div class="field"><label>Province</label><select name="province"><option>Punjab</option><option>Sindh</option><option>KPK</option><option>Balochistan</option><option>Islamabad</option><option>AJK</option><option>Gilgit-Baltistan</option></select></div>'}</div>
      <h3 style="margin-top:8px">Payment method</h3>${ms.length ? methodList(ms, ms[0], 'pm') : '<div class="note">No payment method is currently enabled for this market.</div>'}${market === 'PK' && hasB2B ? '<div class="note info">Cash on Delivery is not offered for wholesale (B2B) items.</div>' : ''}<button class="btn block mt" type="submit" ${ms.length ? '' : 'disabled'}>Place order</button></form></div>
      <div class="card"><h3>Order summary</h3>${rows.map((r) => `<div class="flex" style="margin-bottom:8px"><img src="${r.p.images[0]}" style="width:44px;height:38px;object-fit:cover;border-radius:6px" alt=""><div style="flex:1;font-size:13px">${esc(r.p.title)}<br><span class="muted">${r.c.qty} × ${API.money(conv(API.unitPrice(r.p, r.c.qty), r.p.currency), cur)}</span></div><b>${API.money(conv(API.unitPrice(r.p, r.c.qty), r.p.currency) * r.c.qty, cur)}</b></div>`).join('')}<hr style="border:0;border-top:1px solid var(--line);margin:12px 0"><div class="flex"><b>Total</b><span class="sp"></span><b class="price">${API.money(total, cur)}</b></div><p class="muted" style="font-size:12px;margin-top:8px">${rows.some((r) => r.p.currency !== cur) ? 'Some items are converted at 1 USD = Rs. ' + st.usdToPkr + '. ' : ''}The final amount is calculated and locked by the server.</p></div></div></div>`;
      const cf = $('#cf'); bindOpts(cf);
      cf.onsubmit = async (e) => { e.preventDefault(); if (!U.validate(cf)) return;
        await U.busy($('button[type=submit]', cf), async () => { try {
          const r = await API.call('orders.create', { market, method: cf.pm.value, items: U.cart.get(), address: { name: cf.name.value, phone: cf.phone.value, line1: cf.line1.value, city: cf.city.value, country: cf.country ? cf.country.value : 'Pakistan', province: cf.province ? cf.province.value : '' } });
          U.cart.clear(); payStep(r, st);
        } catch (er) { U.toast(er.message, 'bad'); } });
      };
      function payStep(r, st) {
        const main = $('#main'); $('#st1').classList.remove('on'); const pays = r.payments.filter((p) => p.status === 'unpaid'); const finish = (note) => { $('#st2').classList.remove('on'); $('#st3').classList.add('on'); main.innerHTML = `<div class="card"><h3>✅ Order placed</h3>${r.orders.map((o, i) => `<div class="box"><b>${esc(o.no)}</b> · ${API.money(o.total, o.currency)}<br>${U.pill(o.status)} <span class="muted">Payment ${esc(r.payments[i].txnId)}</span><div class="flex mt"><button class="btn sm ghost" data-rc="${i}">View receipt</button></div></div>`).join('')}<div class="note ${note === 'success' ? 'ok' : 'info'}">${note === 'success' ? 'Payment confirmed by the provider.' : note === 'failed' ? 'Payment failed. You can retry from My Dashboard → Payments.' : note === 'cod' ? 'Cash on Delivery: pay the seller on delivery.' : 'Your payment is awaiting verification. You will be notified once it is confirmed — your order is not marked paid until then.'}</div><a class="btn" href="pages/customer-dashboard.html#orders">View my orders</a></div>`; $$('[data-rc]', main).forEach((b) => (b.onclick = async () => { const l = await API.call('payments.list', {}); receipt(l.find((x) => x.id === r.payments[+b.dataset.rc].id)); })); };
        if (!pays.length) return finish('cod');
        $('#st2').classList.add('on'); let i = 0; const next = (res) => { if (res === 'failed') return finish('failed'); i++; if (i >= pays.length) finish(res); else show(); };
        const show = () => { main.innerHTML = `<div class="card"><h3>Pay for order ${i + 1} of ${pays.length}</h3><div id="pp"></div></div>`; pane($('#pp'), pays[i], st, next); }; show();
      }
    } catch (e) { U.error(app, e, () => checkout(market)); }
  }
  const pg = document.body.dataset.page;
  if (pg === 'cart') cartPage(); if (pg === 'pk-checkout') checkout('PK'); if (pg === 'intl-checkout') checkout('INTL');
  return { pane, receipt, methodsFor, LABEL };
})();
