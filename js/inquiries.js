/* Product-linked Inquiry Communication Gateway.
 * The client only ever sends productId (+ optional adId). The seller is resolved by the BACKEND from the product. */
window.Inq = (function () {
  const { esc, $ } = U;
  const TYPES = ['Price / quotation', 'Request sample', 'Bulk / wholesale order', 'Customisation', 'Shipping & delivery', 'Availability', 'General question'];

  async function open(productId, opts) {
    opts = opts || {};
    await U.ready;
    if (!U.me) { U.toast('Please log in to send an inquiry.'); setTimeout(() => (location.href = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search)), 700); return; }
    if (U.me.role === 'admin') { U.toast('Admin accounts cannot send product inquiries.', 'bad'); return; }
    let p; try { p = await API.call('products.get', { id: productId }); } catch (e) { U.toast(e.message, 'bad'); return; }
    const b2b = p.type === 'B2B';
    U.modal('Send Inquiry', `<div class="linkcard"><img src="${p.images[0]}" alt=""><div><b>${esc(p.title)}</b><br><small>Seller: ${esc(p.seller.storeName)} · ${U.price(p)}</small></div></div>
    <p class="muted" style="font-size:13px;margin-bottom:12px">This inquiry is automatically linked to this product and delivered directly to its seller.</p>
    <form id="inqf" novalidate><div class="row2"><div class="field"><label>Inquiry type</label><select name="type">${TYPES.map((t, i) => `<option ${b2b && i === 2 ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
    <div class="field"><label>Quantity ${b2b ? '(MOQ ' + p.moq + ')' : '(optional)'}</label><input name="quantity" type="number" min="1" value="${b2b ? p.moq : ''}"></div></div>
    <div class="field"><label>Your message</label><textarea name="message" rows="4" required placeholder="Describe what you need…"></textarea></div>
    <div class="note info">Sent with your contact details: ${esc(U.me.email)}${U.me.phone ? ' · ' + esc(U.me.phone) : ''}</div>
    <button class="btn block" type="submit">Send Inquiry</button></form>`, (box, close) => {
      $('#inqf', box).onsubmit = async (e) => {
        e.preventDefault(); const f = e.target; if (!U.validate(f)) return;
        await U.busy($('button', f), async () => {
          try { await API.call('inquiries.create', { productId: p.id, adId: opts.adId || undefined, type: f.type.value, quantity: +f.quantity.value || null, message: f.message.value });
            close(); U.toast('Inquiry sent to ' + p.seller.storeName, 'ok'); }
          catch (er) { U.toast(er.message, 'bad'); }
        });
      };
    });
  }

  /* Inbox used by both customer and seller dashboards */
  async function mountInbox(el, role, onChange, selectId) {
    el.innerHTML = '<div class="spin"></div>'; let list, cur = selectId || null, filter = '';
    const draw = async () => {
      try { list = await API.call('inquiries.list', filter ? { status: filter } : {}); } catch (e) { return U.error(el, e, draw); }
      const unread = list.reduce((s, i) => s + (role === 'seller' ? i.unreadSeller : i.unreadCustomer), 0); if (onChange) onChange(unread);
      el.innerHTML = `<div class="flex" style="margin-bottom:12px"><div class="seg" style="max-width:420px">${['', 'open', 'replied', 'closed'].map((s) => `<button data-f="${s}" class="${s === filter ? 'on' : ''}">${s || 'All'}</button>`).join('')}</div></div>
      <div class="inbox"><div class="ilist">${list.length ? list.map((i) => { const u = role === 'seller' ? i.unreadSeller : i.unreadCustomer; return `<div class="ii ${u ? 'unread' : ''} ${cur === i.id ? 'on' : ''}" data-id="${esc(i.id)}"><img src="${i.productImage}" alt=""><div><b>${esc(i.productName)}</b><small>${esc(role === 'seller' ? i.customerName : i.sellerName)} · ${U.day(i.updatedAt)}</small>${U.pill(i.status)}</div>${u ? `<span class="u">${u}</span>` : ''}</div>`; }).join('') : '<div class="state" style="border:0">No inquiries yet.</div>'}</div><div class="conv" id="conv"><div class="state" style="border:0;margin:auto">Select an inquiry to view the conversation.</div></div></div>`;
      el.querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => { filter = b.dataset.f; cur = null; draw(); }));
      el.querySelectorAll('.ii').forEach((n) => (n.onclick = () => { cur = n.dataset.id; show(); }));
      if (cur) show(true);
    };
    const show = async (keepList) => {
      const c = $('#conv', el); c.innerHTML = '<div class="spin"></div>';
      try {
        const i = await API.call('inquiries.get', { id: cur }); el.querySelectorAll('.ii').forEach((n) => { n.classList.toggle('on', n.dataset.id === cur); if (n.dataset.id === cur) { n.classList.remove('unread'); const u = n.querySelector('.u'); if (u) u.remove(); } });
        const who = role === 'seller' ? i.customerName : i.sellerName;
        c.innerHTML = `<div class="ch"><div class="flex"><img src="${i.productImage}" style="width:54px;height:46px;object-fit:cover;border-radius:8px" alt=""><div><a href="product-details.html?id=${esc(i.productId)}"><b>${esc(i.productName)}</b></a><br><small class="muted">${role === 'seller' ? 'Customer' : 'Seller'}: ${esc(who)} · ${esc(i.type)}${i.quantity ? ' · Qty ' + i.quantity : ''}${i.adId ? ' · via advertisement' : ''}</small></div><span class="sp"></span>${U.pill(i.status)}</div>
        ${role === 'seller' ? `<small class="muted">Contact: ${esc(i.customerContact.email || '')} ${esc(i.customerContact.phone || '')}</small>` : ''}
        <div class="flex mt" style="margin-top:8px">${i.status !== 'closed' ? '<button class="btn sm ghost" id="cl">Close inquiry</button>' : role === 'seller' ? '<button class="btn sm ghost" id="ro">Reopen</button>' : ''}${role === 'customer' ? '<button class="btn sm ghost" id="rp">Report</button>' : ''}</div></div>
        <div class="msgs" id="msgs">${i.messages.map((m) => `<div class="m ${m.fromRole === role ? 'me' : ''}">${esc(m.text)}<small>${m.fromRole === 'seller' ? 'Seller' : 'Customer'} · ${U.date(m.at)}</small></div>`).join('')}</div>
        ${i.status !== 'closed' ? `<form class="reply" id="rf"><textarea rows="2" placeholder="Write a reply…" required></textarea><button class="btn" type="submit">Send</button></form>` : '<div class="note" style="margin:12px">This inquiry is closed.</div>'}`;
        const ms = $('#msgs', c); ms.scrollTop = ms.scrollHeight;
        const rf = $('#rf', c); if (rf) rf.onsubmit = async (e) => { e.preventDefault(); const t = rf.querySelector('textarea'); if (!t.value.trim()) return; await U.busy(rf.querySelector('button'), async () => { try { await API.call('inquiries.reply', { id: cur, text: t.value }); await draw(); } catch (er) { U.toast(er.message, 'bad'); } }); };
        const st = (s) => async () => { try { await API.call('inquiries.status', { id: cur, status: s }); await draw(); } catch (er) { U.toast(er.message, 'bad'); } };
        if ($('#cl', c)) $('#cl', c).onclick = st('closed'); if ($('#ro', c)) $('#ro', c).onclick = st('open');
        if ($('#rp', c)) $('#rp', c).onclick = () => U.modal('Report this product', '<form id="rpf"><div class="field"><label>Reason</label><textarea required rows="3"></textarea></div><button class="btn block">Submit report</button></form>', (b, close) => { b.querySelector('form').onsubmit = async (e) => { e.preventDefault(); try { await API.call('reports.create', { targetType: 'product', targetId: i.productId, reason: b.querySelector('textarea').value }); close(); U.toast('Report sent to the platform safety team.', 'ok'); } catch (er) { U.toast(er.message, 'bad'); } }; });
      } catch (e) { c.innerHTML = ''; U.error(c, e); }
    };
    draw();
  }
  return { open, mountInbox };
})();
