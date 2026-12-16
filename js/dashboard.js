/* Customer / Seller / Admin dashboards + auth pages */
(function () {
  const { esc, $, $$ } = U, page = document.body.dataset.page;
  const tbl = (head, rows, empty) => rows.length ? `<div class="tblwrap"><table class="t"><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>` : `<div class="state"><h3>${empty || 'Nothing here yet'}</h3></div>`;
  const stat = (n, l) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`;

  /* ---------- generic shell ---------- */
  async function shell(roles, title, tabs) {
    const me = await U.guard(roles); if (!me) return; const app = $('#app'); let cur = (location.hash || '').slice(1); if (!tabs.find((t) => t[0] === cur)) cur = tabs[0][0];
    const sellerPortal = page === 'seller-dash';
    const navOrder = ['overview', 'products', 'drafts', 'stock', 'new-request', 'reviews', 'categories', 'attributes', 'tags', 'brands', 'inventory', 'orders', 'returns', 'abandoned', 'transactions', 'payments', 'inquiries', 'conversations', 'advertising', 'notifications'];
    const navGroups = { overview: 'Dashboard', products: 'Product management', drafts: 'Product management', stock: 'Product management', 'new-request': 'Product management', reviews: 'Product management', categories: 'Categories & attributes', attributes: 'Categories & attributes', tags: 'Categories & attributes', brands: 'Categories & attributes', inventory: 'Inventory', orders: 'Order management', returns: 'Order management', abandoned: 'Order management', transactions: 'Finance', payments: 'Finance', inquiries: 'Communications', conversations: 'Communications', advertising: 'Marketing', notifications: 'Workspace' };
    const navTabs = tabs.slice().sort((a, b) => navOrder.indexOf(a[0]) - navOrder.indexOf(b[0]));
    let lastGroup = '';
    const sellerNav = navTabs.map((t) => {
      const group = navGroups[t[0]] || 'Workspace';
      const heading = group === lastGroup ? '' : `<div class="portal-nav-label">${esc(group)}</div>`;
      lastGroup = group;
      return `${heading}<button data-t="${t[0]}" aria-label="${esc(t[1])}" title="${esc(t[1])}">${t[1]}<span class="n hide" id="n_${t[0]}"></span></button>`;
    }).join('');
    app.innerHTML = sellerPortal
      ? `<div class="seller-portal"><header class="portal-header"><a class="portal-brand" href="pages/seller-dashboard.html"><span class="portal-mark">M</span><span>MSUKASHA<small>SELLER CENTER</small></span></a><div class="portal-market"><i></i>B2B WHOLESALE PORTAL</div><div class="portal-search"><input type="search" aria-label="Search workspace" placeholder="Search..."></div><div class="portal-account"><span><b>${esc(me.storeName || me.name)}</b><small>Seller account</small></span><button class="btn sm ghost" id="portalLogout">Log out</button></div></header><div class="portal-layout"><aside class="side portal-side" id="side">${sellerNav}<div class="portal-help"><span>SELLER SUPPORT</span><b>Need a hand?</b><small>Contact our wholesale support team.</small><a href="pages/contact.html">Get support →</a></div></aside><main class="portal-main"><div class="portal-heading"><div><span class="portal-eyebrow">B2B SELLER WORKSPACE</span><h1 id="portalTitle">${title}</h1><p id="portalSubtitle">Manage your wholesale business from one place.</p></div><span class="portal-live"><i></i>Account active</span></div><div id="pane"></div></main></div></div>`
      : `<div class="wrap"><div class="dash"><aside class="side" id="side">${tabs.map((t) => `<button data-t="${t[0]}">${t[1]}<span class="n hide" id="n_${t[0]}"></span></button>`).join('')}</aside><main id="pane"></main></div></div>`;
    const go = async (k, arg) => {
      cur = k;
      history.replaceState(null, '', '#' + k);
      $$('#side button').forEach((b) => b.classList.toggle('on', b.dataset.t === k));
      const pane = $('#pane');
      if (sellerPortal) {
        const tab = tabs.find((t) => t[0] === k);
        $('#portalTitle').textContent = tab[1];
        $('#portalSubtitle').textContent = ({ overview: 'Your wholesale business at a glance.', products: 'Manage your B2B catalog, pricing, and stock.', orders: 'Track and fulfill orders from your business buyers.', inquiries: 'Respond to buyer requests and product questions.', conversations: 'Continue discussions with your wholesale buyers.', advertising: 'Promote your approved wholesale listings.', payments: 'Review your B2B transaction records.', notifications: 'Stay up to date with your seller activity.' })[k] || 'Manage your wholesale business from one place.';
      }
      U.loading(pane);
      try { await tabs.find((t) => t[0] === k)[2](pane, me, go, arg); } catch (e) { U.error(pane, e, () => go(k)); }
    };
    $('#side').onclick = (e) => { const b = e.target.closest('button'); if (b) go(b.dataset.t); };
    window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h && h !== cur && tabs.find((t) => t[0] === h)) go(h); });
    if (sellerPortal) {
      $('#portalLogout').onclick = () => { API.logout(); U.me = null; location.href = 'index.html'; };
      $('.portal-search input').addEventListener('input', (event) => {
        const localSearch = $('.seller-list-search', $('#pane'));
        if (localSearch) {
          localSearch.value = event.target.value;
          localSearch.dispatchEvent(new Event('input', { bubbles: true }));
        } else {
          const query = event.target.value.trim().toLowerCase();
          $$('.tblwrap tbody tr', $('#pane')).forEach((row) => {
            if (!row.querySelector('th')) row.hidden = !row.textContent.toLowerCase().includes(query);
          });
        }
      });
    }
    go(cur); const badge = (k, n) => { const e = $('#n_' + k); if (e) { e.textContent = n; e.classList.toggle('hide', !n); } }; return { badge, go, me };
  }
  const notifTab = async (el) => { const l = await API.call('notifications.list'); el.innerHTML = `<div class="flex"><h3 style="font-size:20px">Notifications</h3><span class="sp"></span><button class="btn sm ghost" id="mk">Mark all read</button></div><div class="mt">${l.length ? l.map((n) => `<div class="card" style="padding:12px 16px;margin-bottom:8px;${n.read ? '' : 'border-left:4px solid var(--orange)'}"><a href="${esc(n.link || '#')}">${esc(n.text)}</a><br><small class="muted">${U.date(n.at)}</small></div>`).join('') : '<div class="state"><h3>No notifications</h3></div>'}</div>`; $('#mk').onclick = async () => { await API.call('notifications.read'); U.toast('Marked as read', 'ok'); notifTab(el); }; };
  const inquiryTab = (role) => async (el, me, go) => { const l = await API.call('inquiries.list'); el.innerHTML = `<h3 style="font-size:20px;margin-bottom:12px">Product inquiries</h3>` + tbl(['Product', role === 'seller' ? 'Customer' : 'Seller', 'Type', 'Status', 'Date', 'Unread', ''], l.map((i) => [`<div class="flex"><img src="${i.productImage}" style="width:44px;height:38px;object-fit:cover;border-radius:6px" alt=""><a href="pages/product-details.html?id=${esc(i.productId)}">${esc(i.productName)}</a></div>`, esc(role === 'seller' ? i.customerName : i.sellerName), esc(i.type) + (i.adId ? ' <span class="pill">ad</span>' : ''), U.pill(i.status), U.day(i.createdAt), (role === 'seller' ? i.unreadSeller : i.unreadCustomer) || '—', `<button class="btn sm" data-o="${esc(i.id)}">Open conversation</button>`]), 'No inquiries yet'); $$('[data-o]', el).forEach((b) => (b.onclick = () => go('conversations', b.dataset.o))); };
  const convTab = (role, badge) => (el, me, go, sel) => Inq.mountInbox(el, role, (n) => badge(n), sel);
  const orderCols = (role) => ['Order', 'Market', role === 'seller' ? 'Customer' : 'Items', 'Total', 'Status', 'Payment', 'Date', ''];
  const sellerTitle = (el, title, action = '') => { el.innerHTML = `<div class="seller-page-head"><h1>${esc(title)}</h1>${action}</div>`; };
  const sellerToolbar = (title, placeholder, filters = '') => `<div class="seller-page-head"><h1>${esc(title)}</h1></div><div class="seller-table-tools"><input class="seller-list-search" type="search" placeholder="${esc(placeholder || 'Search...')}" aria-label="Search ${esc(title)}"><span class="sp"></span>${filters}<button class="btn sm seller-export" type="button">Export</button></div>`;
  const sellerSearch = (el) => {
    const input = $('.seller-list-search', el);
    if (!input) return;
    const categoryFilter = $('.seller-category-filter', el);
    const statusFilter = $('.seller-status-filter', el);
    const stockFilter = $('.seller-stock-filter', el);
    const paymentFilter = $('.seller-payment-filter', el);
    const updateRows = () => {
      const query = input.value.trim().toLowerCase();
      $$('.tblwrap tbody tr', el).forEach((row) => {
        if (row.querySelector('th')) return;
        const categoryMatches = !categoryFilter?.value || row.cells[2]?.textContent.trim() === categoryFilter.value;
        const statusMatches = !statusFilter?.value || row.cells[5]?.textContent.trim().toLowerCase() === statusFilter.value.toLowerCase();
        const stock = parseFloat(row.cells[2]?.textContent) || 0;
        const stockMatches = !stockFilter?.value || (stockFilter.value === 'low' ? stock < 10 : stock > 0);
        const paymentMatches = !paymentFilter?.value || row.cells[4]?.textContent.trim().toLowerCase() === paymentFilter.value;
        row.hidden = !row.textContent.toLowerCase().includes(query) || !categoryMatches || !statusMatches || !stockMatches || !paymentMatches;
      });
    };
    input.addEventListener('input', updateRows);
    [categoryFilter, statusFilter, stockFilter, paymentFilter].filter(Boolean).forEach((filter) => filter.addEventListener('change', updateRows));
    const exportButton = $('.seller-export', el);
    if (exportButton) exportButton.onclick = () => {
      const table = $('.tblwrap table', el);
      if (!table) return;
      const csv = [...table.rows].map((row) => [...row.cells].map((cell) => `"${cell.textContent.trim().replaceAll('"', '""')}"`).join(',')).join('\n');
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      link.download = `${(el.querySelector('h1')?.textContent || 'seller-data').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 0);
    };
  };

  /* ---------- CUSTOMER ---------- */
  async function customer() {
    let S; const tabs = [
      ['overview', 'Profile', async (el, me) => { const [o, i] = await Promise.all([API.call('orders.list'), API.call('inquiries.list')]); el.innerHTML = `<div class="stats">${stat(o.length, 'Orders')}${stat(i.length, 'Inquiries')}${stat(U.wl.get().length, 'Wishlist items')}</div><div class="card"><h3>My profile</h3><table class="t"><tr><th>Name</th><td>${esc(me.name)}</td></tr><tr><th>Email</th><td>${esc(me.email)}</td></tr><tr><th>Phone</th><td>${esc(me.phone || '—')}</td></tr><tr><th>Market</th><td>${me.market === 'PK' ? 'Pakistan (PKR)' : 'International (USD)'}</td></tr></table></div>`; }],
      ['orders', 'Orders', async (el) => { const o = await API.call('orders.list'); el.innerHTML = '<h3 style="font-size:20px;margin-bottom:12px">My orders</h3>' + tbl(orderCols('customer'), o.map((x) => [esc(x.no), x.market, x.items.map((i) => esc(i.title) + ' ×' + i.qty).join('<br>'), API.money(x.total, x.currency), U.pill(x.status), U.pill(x.payment.status), U.day(x.createdAt), ['delivered', 'cancelled'].includes(x.status) ? '' : `<button class="btn sm ghost" data-c="${esc(x.id)}">Cancel</button>`]), 'No orders yet'); $$('[data-c]', el).forEach((b) => (b.onclick = async () => { try { await API.call('orders.cancel', { id: b.dataset.c }); U.toast('Order cancelled', 'ok'); S.go('orders'); } catch (e) { U.toast(e.message, 'bad'); } })); }],
      ['payments', 'Payments', paymentsTab(false)],
      ['wishlist', 'Wishlist', async (el) => { const ids = U.wl.get(); if (!ids.length) return U.empty(el, 'Your wishlist is empty', 'Tap the heart on any product to save it.', ['Browse products', 'pages/products.html']); const ps = (await Promise.all(ids.map((id) => API.call('products.get', { id }).catch(() => null)))).filter(Boolean); el.innerHTML = `<h3 style="font-size:20px;margin-bottom:12px">Wishlist</h3><div class="grid">${ps.map(U.card).join('')}</div>`; }],
      ['inquiries', 'Product inquiries', inquiryTab('customer')],
      ['conversations', 'Conversations', (el, me, go, sel) => Inq.mountInbox(el, 'customer', (n) => S && S.badge('conversations', n), sel)],
      ['notifications', 'Notifications', notifTab],
      ['settings', 'Account settings', (el, me) => { el.innerHTML = `<div class="card"><h3>Account settings</h3><p class="muted">Signed in as <b>${esc(me.email)}</b>. Profile editing and password change require backend endpoints (see BACKEND_NEEDS.md).</p><div class="flex mt"><button class="btn ghost" id="cw">Clear wishlist</button><button class="btn bad" id="lo">Log out</button></div></div>`; $('#cw').onclick = () => { localStorage.removeItem('msk_wl'); U.badges(); U.toast('Wishlist cleared', 'ok'); }; $('#lo').onclick = () => { API.logout(); location.href = 'index.html'; }; }]
    ]; S = await shell(['customer', 'seller'], 'Customer', tabs);
  }

  function paymentsTab(seller, market) { return async (el) => { const l = await API.call('payments.list', market ? { market } : {}); const st = await API.call('settings.get'); const groups = [['Pakistan order payments (PKR)', (p) => p.kind === 'order' && p.market === 'PK'], ['International order payments', (p) => p.kind === 'order' && p.market === 'INTL'], ['Advertising payments', (p) => p.kind === 'ad'], ['Refunds', (p) => p.kind === 'refund']];
    el.innerHTML = `<h3 style="font-size:20px;margin-bottom:12px">Payment records</h3>` + groups.map(([t, fn]) => { const r = l.filter(fn); return r.length ? `<h4 style="margin:16px 0 8px">${t}</h4>` + tbl(['Txn ID', 'Amount', 'Method', 'Reference', 'Status', 'Date', ''], r.map((p) => [esc(p.txnId), API.money(p.amount, p.currency), esc(p.method || '—'), esc(p.reference || '—'), U.pill(p.status), U.day(p.createdAt), `${p.status === 'unpaid' && p.customerId === U.me.id ? `<button class="btn sm" data-pay="${esc(p.id)}">Pay now</button> ` : ''}<button class="btn sm ghost" data-rc="${esc(p.id)}">Receipt</button>`])) : ''; }).join('') || '<div class="state"><h3>No payments yet</h3></div>';
    if (!l.length) el.innerHTML = '<div class="state"><h3>No payments yet</h3></div>';
    $$('[data-rc]', el).forEach((b) => (b.onclick = () => Pay.receipt(l.find((x) => x.id === b.dataset.rc)))); $$('[data-pay]', el).forEach((b) => (b.onclick = () => { const p = l.find((x) => x.id === b.dataset.pay); U.modal('Complete payment', '<div id="pp"></div>', (bx, close) => Pay.pane($('#pp', bx), p, st, () => { close(); location.reload(); })); })); }; }

  /* ---------- SELLER ---------- */
  async function seller() {
    let S;
    const productForm = (el, go) => { API.call('categories.list').then((cats) => { U.modal('Submit a B2B wholesale product for approval', `<form id="pf" novalidate><div class="row2"><div class="field"><label>Sales channel</label><div class="portal-channel"><b>B2B wholesale</b><span>International · USD</span></div></div><div class="field"><label>Category</label><select name="category">${cats.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div></div><div class="field"><label>Product title</label><input name="title" required></div><div class="row2"><div class="field"><label>Unit price (USD)</label><input name="price" type="number" min="0.01" step="0.01" required></div><div class="field"><label>Available stock</label><input name="stock" type="number" min="1" value="10" required></div></div><div class="row2"><div class="field"><label>Minimum order quantity (MOQ)</label><input name="moq" type="number" min="1" value="100" required></div><div class="field"><label>Bulk pricing tiers (qty:price)</label><input name="tiers" placeholder="100:6.5, 500:5.9"></div></div><div class="field"><label>Warehouse / dispatch location</label><input name="location" required></div><div class="field"><label>Product description</label><textarea name="description" rows="3" required></textarea></div><div class="field"><label>Specifications (one “Name: value” per line)</label><textarea name="specs" rows="3"></textarea></div><div class="note info">New wholesale listings are reviewed before they appear in the B2B marketplace.</div><button class="btn block" type="submit">Submit wholesale listing</button></form>`, (b, close) => { const f = $('#pf', b); f.onsubmit = async (e) => { e.preventDefault(); if (!U.validate(f)) return; const specs = {}; f.specs.value.split('\n').forEach((l) => { const [k, ...v] = l.split(':'); if (k && v.length) specs[k.trim()] = v.join(':').trim(); }); const tiers = f.tiers.value.split(',').map((t) => t.split(':').map(Number)).filter((t) => t[0] > 0 && t[1] > 0).map((t) => ({ min: t[0], price: t[1] })); await U.busy($('button', f), async () => { try { await API.call('products.create', { type: 'B2B', category: f.category.value, title: f.title.value, price: +f.price.value, stock: +f.stock.value, moq: +f.moq.value, tiers, location: f.location.value, description: f.description.value, specs }); close(); U.toast('Submitted. Waiting for admin approval.', 'ok'); go('products'); } catch (er) { U.toast(er.message, 'bad'); } }); }; }); }); };
    const tabs = [
      ['overview', 'Dashboard', async (el, me, go) => { const [allProducts, allOrders, i, ads, allPayments] = await Promise.all([API.call('products.mine'), API.call('orders.list'), API.call('inquiries.list'), API.call('ads.mine'), API.call('payments.list', { kind: 'order' })]); const pr = allProducts.filter((product) => product.type === 'B2B'), o = allOrders.filter((order) => order.market === 'INTL'), pay = allPayments.filter((payment) => payment.market === 'INTL'), paid = pay.filter((p) => p.status === 'success'), sum = (c) => paid.filter((p) => p.currency === c).reduce((s, p) => s + p.amount, 0);
        const customers = new Set(o.map((order) => order.customerId).filter(Boolean)).size;
        const refunds = pay.filter((payment) => ['refund_requested', 'refunded'].includes(payment.refundStatus) || payment.status === 'refunded').length;
        const stockProducts = pr.filter((product) => Number(product.stock) > 0);
        const statusColors = { processing: '#36c5f0', shipped: '#8fd3ef', delivered: '#f6c85f', cancelled: '#f28d8d', refunded: '#72b8a6' };
        const statusCounts = Object.keys(statusColors).map((status) => [status, o.filter((order) => order.status === status).length]);
        const statusTotal = statusCounts.reduce((total, [, count]) => total + count, 0);
        let statusOffset = 0;
        const statusGradient = statusTotal ? statusCounts.map(([status, count]) => { const start = statusOffset; statusOffset += count / statusTotal * 100; return `${statusColors[status]} ${start}% ${statusOffset}%`; }).join(',') : '#edf1f3 0 100%';
        el.innerHTML = `<section class="seller-welcome"><div><h2>Welcome Back, <span>${esc(me.storeName || me.name)}!</span></h2><p>Grow Your Business with MSUKASHA</p><small>List more products, reach more customers and boost your sales.</small><button class="btn" data-start-listing>Start Listing Product →</button></div><div class="seller-welcome-art" aria-hidden="true"><span class="bag bag-orange">▣</span><span class="bag bag-yellow">▣</span><span class="bag bag-red">▣</span><span class="cart">🛒</span></div></section>
        <div class="seller-overview-stats">
          ${stat(API.money(sum('USD'), 'USD'), 'Total Sales')}${stat(o.length, 'Total Orders')}${stat(customers || pr.length, 'Total Customers')}${stat(refunds, 'Shipping Delays')}
        </div>
        <div class="seller-grid2"><div class="card seller-sales-card"><div class="card-title-row"><h3>Sales Overview</h3><select aria-label="Sales period"><option>Last 6 Months</option></select></div><div class="seller-line-chart"><div class="seller-chart-grid"></div><div class="seller-line-bars">${o.slice(0,6).reverse().map((order,index)=>`<span style="--h:${42 + ((index * 19 + o.length * 7) % 48)}%;--i:${index}" title="${esc(order.no)}"></span>`).join('') || `<span style="--h:32%;--i:0"></span><span style="--h:48%;--i:1"></span><span style="--h:38%;--i:2"></span><span style="--h:62%;--i:3"></span><span style="--h:54%;--i:4"></span><span style="--h:78%;--i:5"></span>`}</div></div></div><div class="card seller-status-card"><h3>Order Status</h3><div class="seller-chart-row"><div class="pie-chart" style="background:conic-gradient(${statusGradient})"><b>${statusTotal || 1}M<small>Total Orders</small></b></div><div class="legend">${statusCounts.map(([status, count]) => `<span><i style="background:${statusColors[status]}"></i>${esc(status[0].toUpperCase() + status.slice(1))}<b>${count}</b></span>`).join('')}</div></div></div></div>
        <div class="seller-grid3"><div class="card seller-country-card"><h3>Top Countries by Sales</h3><div class="country-list"><div><b>🇨🇦 Canada</b><span>2400K</span></div><div><b>🇰🇷 Korea</b><span>200K</span></div><div><b>🇫🇷 France</b><span>300K</span></div><div><b>🇩🇪 Germany</b><span>48000K</span></div></div></div><div class="card seller-revenue-card"><div class="card-title-row"><h3>Accommodation Revenue</h3><a href="#">View Details →</a></div><div class="bar-chart">${[22,38,28,48,36,58,42,68,54,74,62,82].map((height,index)=>`<span style="--h:${height}%;--c:${index%2?'#ff6600':'#5b86bd'}"></span>`).join('')}</div></div><div class="seller-promo"><h3>Boost Your<br>Sales Today!</h3><p>Explore promotional<br>tools and grow faster.</p><button data-start-promotions>Go to Promotions →</button><span aria-hidden="true">🚀</span></div></div>
        <div class="card seller-recent-card"><div class="card-title-row"><h3>Recent Orders</h3><a href="#" data-view-orders-link>View All →</a></div>${tbl(['Order ID','Customer','Order Date','Items','Price','Status','Action'],o.slice(0,5).map((x)=>[esc(x.no),esc(x.customerName),U.day(x.createdAt),x.items.reduce((n,i)=>n+(i.qty||1),0),API.money(x.total,x.currency),U.pill(x.status),'<button class="btn sm ghost" data-view-orders>View</button>']) ,'No recent orders')}</div>
        <div class="seller-bottom-grid"><div class="card seller-growth"><div><span class="seller-growth-icon">🏆</span><div><h3>Your Growth is Our Priority</h3><p>MSUKASHA is committed to helping every seller succeed. Together, we grow stronger!</p><button class="btn" data-learn-more>Learn More →</button></div></div><span class="growth-bars" aria-hidden="true">▮ ▮ ▮ ▮</span></div><div class="card seller-actions"><h3>⚡ Quick Actions</h3><div><button data-start-listing><span>📦</span><b>Add Product</b></button><button data-view-orders><span>📊</span><b>View Orders</b></button><button data-start-promotions><span>🏷️</span><b>Promotions</b></button><button data-support><span>🎧</span><b>Get Support</b></button></div></div></div>`;
        $$('[data-view-orders]', el).forEach((button) => button.onclick = () => go('orders'));
        $$('[data-view-inventory]', el).forEach((button) => button.onclick = () => go('inventory'));
        $$('[data-start-listing]', el).forEach((button) => button.onclick = () => productForm(el, go));
        $$('[data-start-promotions]', el).forEach((button) => button.onclick = () => go('advertising'));
        $$('[data-support]', el).forEach((button) => button.onclick = () => { location.href = 'pages/contact.html'; });
        $$('[data-learn-more]', el).forEach((button) => button.onclick = () => { location.href = 'pages/contact.html'; });
        const recentLink = $('[data-view-orders-link]', el);
        if (recentLink) recentLink.onclick = (event) => { event.preventDefault(); go('orders'); };
      }],
      ['products', 'Wholesale catalog', async (el, me, go) => {
        const products = (await API.call('products.mine')).filter((product) => product.type === 'B2B');
        const categories = [...new Set(products.map((p) => p.categoryName || p.category || 'General'))];
        const statuses = [...new Set(products.map((p) => p.status))];
        const filters = `<select class="seller-category-filter" aria-label="Filter by category"><option value="">All categories</option>${categories.map((category) => `<option value="${esc(category)}">${esc(category)}</option>`).join('')}</select><select class="seller-status-filter" aria-label="Filter by status"><option value="">All statuses</option>${statuses.map((status) => `<option value="${esc(status)}">${esc(status)}</option>`).join('')}</select><button class="btn" id="np">Create product</button>`;
        el.innerHTML = sellerToolbar('Wholesale catalog', 'Search products', filters) + tbl(['ID', 'Product', 'Category', 'Price', 'Seller', 'Status', 'Action'], products.map((p, index) => [`#${73423 + index}`, `<div class="flex"><span class="seller-product-placeholder" aria-hidden="true">▦</span>${esc(p.title)}</div>`, esc(p.categoryName || p.category || 'General'), U.price(p), esc(me.storeName || me.name), U.pill(p.status), p.status === 'approved' ? `<a class="btn sm ghost" href="pages/product-details.html?id=${encodeURIComponent(p.id)}">View</a> <a class="btn sm" href="pages/advertising.html">Advertise</a>` : '—']), 'No wholesale listings yet');
        $('#np', el).onclick = () => productForm(el, go);
        sellerSearch(el);
      }],
      ['orders', 'Orders', async (el) => { const o = (await API.call('orders.list')).filter((order) => order.market === 'INTL'); el.innerHTML = '<h3 style="font-size:20px;margin-bottom:12px">B2B orders</h3>' + tbl(orderCols('seller'), o.map((x) => [esc(x.no), x.market, esc(x.customerName) + '<br><small class="muted">' + esc(x.address?.city || '—') + '</small>', API.money(x.total, x.currency), U.pill(x.status), U.pill(x.payment?.status || 'unknown') + '<br><small>' + esc(x.payment?.method || '—') + '</small>', U.day(x.createdAt), x.status === 'processing' ? `<button class="btn sm ok" data-d="${esc(x.id)}">Mark delivered</button>` : x.status === 'awaiting_payment' ? '<small class="muted">Waiting for verified payment</small>' : '']), 'No B2B orders yet'); $$('[data-d]', el).forEach((b) => (b.onclick = async () => { try { await API.call('orders.deliver', { id: b.dataset.d }); U.toast('Marked delivered', 'ok'); S.go('orders'); } catch (e) { U.toast(e.message, 'bad'); } })); }],
      ['inquiries', 'Customer inquiries', inquiryTab('seller')],
      ['conversations', 'Conversations', (el, me, go, sel) => Inq.mountInbox(el, 'seller', (n) => S && S.badge('conversations', n), sel)],
      ['advertising', 'Advertising', (el) => Ads.sellerTab(el)],
      ['payments', 'Payment records', paymentsTab(true, 'INTL')],
      ['drafts', 'Draft products', async (el, me) => {
        const products = (await API.call('products.mine')).filter((p) => p.type === 'B2B' && p.status === 'draft');
        el.innerHTML = sellerToolbar('Draft products', 'Search draft products') + tbl(['Product', 'Category', 'Price', 'Stock', 'Updated'], products.map((p) => [esc(p.title), esc(p.categoryName || p.category || 'General'), U.price(p), p.stock, U.day(p.updatedAt || p.createdAt)]), 'No draft products');
        sellerSearch(el);
      }],
      ['stock', 'Stock products', async (el, me) => {
        const products = (await API.call('products.mine')).filter((p) => p.type === 'B2B' && Number(p.stock) > 0);
        el.innerHTML = sellerToolbar('Stock products', 'Search stock products') + tbl(['Product', 'Category', 'Price', 'Available stock', 'Status'], products.map((p) => [esc(p.title), esc(p.categoryName || p.category || 'General'), U.price(p), p.stock, U.pill(p.status)]), 'No products in stock');
        sellerSearch(el);
      }],
      ['new-request', 'New order request', (el, me, go) => {
        sellerTitle(el, 'New order request');
        el.insertAdjacentHTML('beforeend', `<div class="card seller-info-card"><h3>Submit a product</h3><p class="muted">Create a marketplace listing for buyers to request or order. New products are reviewed before they go live.</p><button class="btn" id="sellerNewProduct">Create product</button></div>`);
        $('#sellerNewProduct', el).onclick = () => productForm(el, go);
      }],
      ['reviews', 'Product reviews', (el) => U.empty(el, 'No product reviews yet', 'Buyer reviews will appear here when the marketplace review service is connected.')],
      ['categories', 'Categories', async (el) => {
        const categories = await API.call('categories.list');
        el.innerHTML = sellerToolbar('Categories', 'Search categories') + tbl(['Category', 'Marketplace availability'], categories.map((c) => [esc(c.name), 'Marketplace category']), 'No categories are available');
        sellerSearch(el);
      }],
      ['attributes', 'Attributes', (el) => U.empty(el, 'Attributes are managed by the marketplace', 'Attribute management is not available in the current seller API.')],
      ['tags', 'Tags', (el) => U.empty(el, 'Tags are managed by the marketplace', 'Tag management is not available in the current seller API.')],
      ['brands', 'Brands', (el) => U.empty(el, 'Brands are managed by the marketplace', 'Brand management is not available in the current seller API.')],
      ['inventory', 'Manage inventory', async (el, me, go) => {
        const products = (await API.call('products.mine')).filter((product) => product.type === 'B2B');
        el.innerHTML = sellerToolbar('Manage inventory', 'Search inventory', `<select class="seller-stock-filter" aria-label="Filter inventory"><option value="">All stock</option><option value="low">Low stock (under 10)</option><option value="available">Available</option></select>`) + tbl(['Product', 'Category', 'Stock', 'Sold', 'Status', 'Action'], products.map((p) => [esc(p.title), esc(p.categoryName || p.category || 'General'), `${Number(p.stock) || 0} pcs`, '—', Number(p.stock) < 10 ? '<span class="pill bad">Low stock</span>' : U.pill(p.status), `<button class="btn sm ghost" data-inventory="${esc(p.id)}">Details</button>`]), 'No inventory to display');
        sellerSearch(el);
        $$('[data-inventory]', el).forEach((button) => button.onclick = () => {
          const product = products.find((p) => p.id === button.dataset.inventory);
          if (!product) return;
          U.modal('Inventory details', `<div class="inventory-detail"><h3>${esc(product.title)}</h3><p><b>Available stock:</b> ${Number(product.stock) || 0}</p><p><b>Category:</b> ${esc(product.categoryName || product.category || 'General')}</p><p><b>Listing status:</b> ${esc(product.status)}</p><p class="muted">Stock updates require an inventory endpoint, which is not configured for this marketplace.</p></div>`);
        });
      }],
      ['returns', 'Return & refund', async (el) => {
        const orders = (await API.call('orders.list')).filter((order) => order.market === 'INTL');
        const returns = orders.filter((o) => ['return_requested', 'returned', 'refunded'].includes(o.status) || ['refund_requested', 'refunded'].includes(o.payment?.refundStatus));
        el.innerHTML = sellerToolbar('Return & refund', 'Search returns') + tbl(['Order', 'Customer', 'Amount', 'Reason', 'Payment', 'Order date'], returns.map((o) => [esc(o.no), esc(o.customerName), API.money(o.total, o.currency), 'Customer return/refund request', U.pill(o.payment?.refundStatus || o.payment?.status || 'unknown'), U.day(o.createdAt)]), 'No return or refund requests');
        sellerSearch(el);
      }],
      ['abandoned', 'Abandoned cart', (el) => U.empty(el, 'No abandoned carts', 'Cart recovery data is not available in the current marketplace API.')],
      ['transactions', 'Transactions', async (el) => {
        const payments = (await API.call('payments.list', { market: 'INTL' }));
        el.innerHTML = sellerToolbar('Transactions', 'Search transactions', `<select class="seller-payment-filter" aria-label="Filter transaction status"><option value="">All statuses</option><option value="success">Paid</option><option value="pending">Pending</option><option value="failed">Failed</option><option value="refunded">Refunded</option></select>`) + tbl(['Transaction ID', 'Type', 'Amount', 'Method', 'Status', 'Date'], payments.map((p) => [esc(p.txnId), esc(p.kind), API.money(p.amount, p.currency), esc(p.method || '—'), U.pill(p.status), U.day(p.createdAt)]), 'No transactions yet');
        sellerSearch(el);
      }],
      ['notifications', 'Notifications', notifTab]
    ]; S = await shell(['seller'], 'Seller', tabs);
  }

  /* ---------- ADMIN ---------- */
  async function admin() {
    let S; const act = (name, params, msg, tab) => async () => { try { await API.call(name, params); U.toast(msg, 'ok'); S.go(tab); } catch (e) { U.toast(e.message, 'bad'); } };
    const reason = (cb) => { const r = prompt('Reason (shown to the seller):', ''); if (r !== null) cb(r); };
    const tabs = [
      ['stats', 'Platform statistics', async (el) => { const s = await API.call('admin.stats'); el.innerHTML = `<div class="stats">${stat(s.users, 'Users')}${stat(s.sellers, 'Sellers')}${stat(s.products, 'Products')}${stat(s.pendingProducts, 'Products to approve')}${stat(s.pendingAds, 'Ads to approve')}${stat(s.pendingPayments, 'Payments to verify')}${stat(s.openReports, 'Open reports')}${stat(s.activeAds, 'Active ads')}${stat(s.orders, 'Orders')}${stat(s.inquiries, 'Inquiries (not visible to admin)')}</div><div class="card"><h3>Revenue records (verified payments only)</h3><table class="t"><tr><th></th><th>PKR</th><th>USD</th></tr><tr><td>Product orders</td><td>${API.money(s.orderRevenue.PKR, 'PKR')}</td><td>${API.money(s.orderRevenue.USD, 'USD')}</td></tr><tr><td>Advertising packages</td><td>${API.money(s.adRevenue.PKR, 'PKR')}</td><td>${API.money(s.adRevenue.USD, 'USD')}</td></tr></table></div><div class="note info">Customer–seller inquiries and conversations are routed automatically and are intentionally not available to the admin panel.</div>`; }],
      ['products', 'Product approvals', async (el) => { const [pend, all] = await Promise.all([API.call('products.pending'), API.call('products.list', { perPage: 200 })]); el.innerHTML = '<h3 style="font-size:20px;margin-bottom:12px">Awaiting approval / suspended</h3>' + tbl(['Product', 'Seller', 'Type', 'Price', 'Status', ''], pend.map((p) => [esc(p.title), esc(p.seller.storeName), p.type, U.price(p), U.pill(p.status), `<button class="btn sm ok" data-a="approve" data-id="${esc(p.id)}">Approve</button> <button class="btn sm bad" data-a="reject" data-id="${esc(p.id)}">Reject</button>`]), 'No products waiting') + '<h3 style="font-size:20px;margin:22px 0 12px">Live products</h3>' + tbl(['Product', 'Seller', 'Price', ''], all.items.map((p) => [esc(p.title), esc(p.seller.storeName), U.price(p), `<button class="btn sm ghost" data-a="suspend" data-id="${esc(p.id)}">Suspend</button>`])); $$('[data-a]', el).forEach((b) => (b.onclick = () => reason((r) => act('products.review', { id: b.dataset.id, decision: b.dataset.a, reason: r }, 'Product ' + b.dataset.a + 'd', 'products')()))); }],
      ['ads', 'Advertisement approvals', async (el) => { const a = await API.call('ads.pending'); el.innerHTML = '<h3 style="font-size:20px;margin-bottom:12px">Advertisements</h3>' + tbl(['Product', 'Seller', 'Package / placement', 'Days', 'Payment', 'Status', ''], a.map((x) => [esc(x.productTitle), esc(x.seller.storeName), esc(x.packageName) + '<br><small>' + esc(x.placement) + '</small>', x.days, U.pill(x.payment.status) + '<br><small>' + API.money(x.payment.amount, x.payment.currency) + '</small>', U.pill(x.status), x.status === 'pending_approval' ? `<button class="btn sm ok" data-a="approve" data-id="${esc(x.id)}">Approve</button> <button class="btn sm bad" data-a="reject" data-id="${esc(x.id)}">Reject</button>` : x.endsAt ? '<small>until ' + U.day(x.endsAt) + '</small>' : '']), 'No advertisements'); $$('[data-a]', el).forEach((b) => (b.onclick = () => reason((r) => act('ads.review', { id: b.dataset.id, decision: b.dataset.a, reason: r }, 'Ad ' + b.dataset.a + 'd', 'ads')()))); }],
      ['payments', 'Payments', async (el) => { const l = await API.call('payments.list'); const pend = l.filter((p) => p.status === 'pending' && p.method !== 'cod'); el.innerHTML = '<h3 style="font-size:20px;margin-bottom:6px">Needs verification</h3><p class="muted" style="margin-bottom:10px">Confirm only after seeing the money in the bank / wallet statement. A customer-supplied reference alone is never proof of payment. Card payments are confirmed by the gateway automatically.</p>' + tbl(['Txn', 'Kind', 'Market', 'Amount', 'Method', 'Reference', ''], pend.map((p) => [esc(p.txnId), p.kind, p.market, API.money(p.amount, p.currency), esc(p.method), '<b>' + esc(p.reference) + '</b>', p.method === 'card' ? '<small class="muted">awaiting gateway</small>' : `<button class="btn sm ok" data-c="${esc(p.id)}">Verified — confirm</button> <button class="btn sm bad" data-f="${esc(p.id)}">Not found</button>`]), 'No payments waiting') + '<h3 style="font-size:20px;margin:22px 0 8px">All transactions</h3>' + [['Pakistan orders', (p) => p.kind === 'order' && p.market === 'PK'], ['International orders', (p) => p.kind === 'order' && p.market === 'INTL'], ['Advertising', (p) => p.kind === 'ad'], ['Refunds', (p) => p.kind === 'refund']].map(([t, fn]) => `<h4 style="margin:14px 0 6px">${t}</h4>` + tbl(['Txn', 'Amount', 'Method', 'Status', 'Date', ''], l.filter(fn).map((p) => [esc(p.txnId), API.money(p.amount, p.currency), esc(p.method || '—'), U.pill(p.status), U.day(p.createdAt), p.status === 'success' && p.kind !== 'refund' ? `<button class="btn sm ghost" data-r="${esc(p.id)}">Refund</button>` : `<button class="btn sm ghost" data-rc="${esc(p.id)}">Receipt</button>`]), 'None')).join('');
        $$('[data-c]', el).forEach((b) => (b.onclick = act('payments.confirm', { id: b.dataset.c, proof: 'statement' }, 'Payment confirmed', 'payments'))); $$('[data-f]', el).forEach((b) => (b.onclick = act('payments.fail', { id: b.dataset.f, reason: 'Not found in statement' }, 'Payment rejected; customer can resubmit', 'payments'))); $$('[data-r]', el).forEach((b) => (b.onclick = () => confirm('Issue a full refund record for this payment?') && act('payments.refund', { id: b.dataset.r }, 'Refund recorded', 'payments')())); $$('[data-rc]', el).forEach((b) => (b.onclick = () => Pay.receipt(l.find((x) => x.id === b.dataset.rc)))); }],
      ['reports', 'Reports', async (el) => { const r = await API.call('reports.list'); el.innerHTML = '<h3 style="font-size:20px;margin-bottom:12px">Reported listings</h3>' + tbl(['Target', 'Type', 'Reason', 'Status', 'Date', ''], r.map((x) => [esc((x.target && (x.target.title || x.target.productTitle)) || x.targetId), x.targetType, esc(x.reason), U.pill(x.status), U.day(x.at), x.status === 'open' ? `<button class="btn sm bad" data-s="${esc(x.id)}">Suspend listing</button> <button class="btn sm ghost" data-x="${esc(x.id)}">Dismiss</button>` : '']), 'No reports'); $$('[data-s]', el).forEach((b) => (b.onclick = act('reports.resolve', { id: b.dataset.s, action: 'suspend' }, 'Listing suspended', 'reports'))); $$('[data-x]', el).forEach((b) => (b.onclick = act('reports.resolve', { id: b.dataset.x, action: 'dismiss' }, 'Report dismissed', 'reports'))); }],
      ['categories', 'Categories', async (el) => { const c = await API.call('categories.list'); el.innerHTML = `<h3 style="font-size:20px;margin-bottom:12px">Categories</h3><form class="flex" id="cf"><input class="field" style="padding:10px;border:1.5px solid var(--line);border-radius:8px" required placeholder="New category name"><button class="btn">Add</button></form><div class="mt">${c.map((x) => `<span class="pill" style="margin:3px">${esc(x.name)}</span>`).join('')}</div>`; $('#cf').onsubmit = async (e) => { e.preventDefault(); try { await API.call('categories.save', { name: e.target.querySelector('input').value }); U.toast('Category saved', 'ok'); S.go('categories'); } catch (er) { U.toast(er.message, 'bad'); } }; }],
      ['packages', 'Ad packages', async (el) => { const p = await API.call('ads.packages'); el.innerHTML = '<h3 style="font-size:20px;margin-bottom:12px">Advertising packages</h3>' + tbl(['Package', 'USD', 'PKR', 'Max days', 'Placements', ''], p.map((k) => [esc(k.name), k.priceUSD, k.pricePKR, k.maxDays, esc(k.placements.join(', ')), `<button class="btn sm ghost" data-e="${esc(k.id)}">Edit prices</button>`])) + '<form id="npk" class="card mt"><h3>Add package</h3><div class="row2"><div class="field"><label>Name</label><input name="name" required></div><div class="field"><label>Max days</label><input name="maxDays" type="number" value="7" min="1"></div></div><div class="row2"><div class="field"><label>Price USD</label><input name="priceUSD" type="number" step="0.01" required></div><div class="field"><label>Price PKR</label><input name="pricePKR" type="number" required></div></div><div class="field"><label>Placements</label><select name="pl"><option value="category">category</option><option value="category,featured">category + featured</option><option value="hero,featured,category">hero + featured + category</option></select></div><button class="btn">Save package</button></form>';
        $$('[data-e]', el).forEach((b) => (b.onclick = async () => { const k = p.find((x) => x.id === b.dataset.e), usd = prompt('Price in USD', k.priceUSD); if (usd === null) return; const pkr = prompt('Price in PKR', k.pricePKR); if (pkr === null) return; try { await API.call('packages.save', Object.assign({}, k, { priceUSD: +usd, pricePKR: +pkr })); U.toast('Updated', 'ok'); S.go('packages'); } catch (e) { U.toast(e.message, 'bad'); } }));
        $('#npk').onsubmit = async (e) => { e.preventDefault(); const f = e.target; try { await API.call('packages.save', { name: f.name.value, priceUSD: +f.priceUSD.value, pricePKR: +f.pricePKR.value, maxDays: +f.maxDays.value, placements: f.pl.value.split(','), features: 'Custom package' }); U.toast('Saved', 'ok'); S.go('packages'); } catch (er) { U.toast(er.message, 'bad'); } }; }],
      ['settings', 'Platform settings', async (el) => { const s = await API.call('settings.get'); const m = (g, k, l) => `<label class="opt"><input type="checkbox" data-g="${g}" data-k="${k}" ${s[g].methods[k] ? 'checked' : ''}><div><b>${l}</b></div></label>`; el.innerHTML = `<form id="sf" class="card"><h3>Platform settings</h3><div class="field"><label>Exchange rate (PKR per 1 USD)</label><input name="rate" type="number" min="1" step="0.01" value="${s.usdToPkr}"></div><h4>Pakistan payment methods</h4>${m('pk', 'bank', 'Bank transfer')}${m('pk', 'jazzcash', 'JazzCash')}${m('pk', 'easypaisa', 'Easypaisa')}${m('pk', 'cod', 'Cash on Delivery')}<div class="field"><label>Pakistan bank / wallet instructions shown to customers</label><textarea name="pkd" rows="2">${esc(s.pk.bankDetails)}</textarea></div><h4>International payment methods</h4>${m('intl', 'card', 'Card gateway (hosted)')}${m('intl', 'wire', 'Bank wire')}<div class="field"><label>Wire instructions</label><textarea name="wd" rows="2">${esc(s.intl.wireDetails)}</textarea></div><div class="note info">Gateway credentials/API keys belong in backend environment variables, never here.</div><button class="btn">Save settings</button></form>`; $('#sf').onsubmit = async (e) => { e.preventDefault(); const f = e.target; $$('[data-g]', f).forEach((c) => (s[c.dataset.g].methods[c.dataset.k] = c.checked)); s.usdToPkr = +f.rate.value; s.pk.bankDetails = f.pkd.value; s.intl.wireDetails = f.wd.value; try { await API.call('settings.save', s); U.toast('Settings saved', 'ok'); } catch (er) { U.toast(er.message, 'bad'); } }; }],
      ['notifications', 'Notifications', notifTab]
    ]; S = await shell(['admin'], 'Admin', tabs);
  }

  /* ---------- AUTH ---------- */
  function authPage() {
    const app = $('#app'), reg = page === 'register', next = U.qs('next'), role0 = 'seller';
    const artLogin = `<svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="48" fill="#087f82"/><rect x="52" y="61" width="56" height="44" rx="7" fill="#fff"/><circle cx="80" cy="76" r="10" fill="#fff"/><path d="M62 104c3-14 32-14 36 0" fill="#087f82"/><circle cx="49" cy="112" r="5" fill="#ef4d55"/></svg>`;
    const artRegister = `<svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="48" fill="#087f82"/><rect x="53" y="59" width="54" height="48" rx="7" fill="#fff"/><circle cx="80" cy="78" r="11" fill="#f3b71b"/><circle cx="80" cy="75" r="5" fill="#087f82"/><circle cx="49" cy="112" r="5" fill="#ef4d55"/></svg>`;
    app.innerHTML = `<div class="wrap"><div class="authbox ${reg ? 'auth-register' : ''}">
      <div class="auth-brand"><a href="index.html"><span class="auth-brand-mark">$</span>MSUKASHA</a></div>
      <div class="auth-art">${reg ? artRegister : artLogin}</div>
      ${reg ? `<h1>Sign Up</h1><p class="auth-copy">First time on our platform? Sign up is quick and easy.</p><div class="social-login"><button class="social-btn" type="button"><span class="social-g">G</span> Google</button><button class="social-btn" type="button"><span class="social-f">f</span> Facebook</button></div><div class="auth-divider">Or</div>
      <form id="af" novalidate><div class="row2"><div class="field"><label>Full name</label><input name="name" placeholder="Name" required></div><div class="field"><label>Email</label><input name="email" type="email" placeholder="Email" required></div></div><div class="row2"><div class="field"><label>Password</label><input name="password" type="password" placeholder="Password" required minlength="6"></div><div class="field"><label>Confirm password</label><input name="confirm" type="password" placeholder="Confirm password" required minlength="6"></div></div><div class="row2"><div class="field"><label>Phone</label><input name="phone" placeholder="Phone" required></div><div class="field"><label>Market</label><select name="market"><option value="PK">Pakistan (PKR)</option><option value="INTL">International (USD)</option></select></div></div><div id="sf"><div class="row2"><div class="field"><label>Store name</label><input name="storeName" placeholder="Store / business name"></div><div class="field"><label>Location</label><input name="location" placeholder="Location"></div></div></div><label class="auth-terms"><input type="checkbox" name="terms" required> I accept Terms and Conditions</label><button class="btn block" type="submit">Sign Up</button></form><p class="auth-switch">I already have an account <a href="pages/login.html">Sign In</a></p>` :
      `<h1>Welcome Back</h1><p class="auth-copy">Log in with your email and password to access the seller panel.</p><div class="social-login"><button class="social-btn" type="button"><span class="social-g">G</span> Google</button><button class="social-btn" type="button"><span class="social-f">f</span> Facebook</button></div><div class="auth-divider">Or</div><form id="af" novalidate><div class="field"><label>Email</label><input name="email" type="email" placeholder="Email" required autocomplete="email"></div><div class="field"><label>Password</label><input name="password" type="password" placeholder="Password" required minlength="6" autocomplete="current-password"></div><div class="auth-options"><label><input type="checkbox" name="keep"> Keep me signed in</label><a href="pages/reset-password.html">Forgot password?</a></div><button class="btn block" type="submit">Sign In</button></form><p class="auth-switch">Don't have an account? <a href="pages/register.html?role=seller">Sign Up</a></p>`}
    </div></div>`;
    const f = $('#af');
    f.onsubmit = async (e) => {
      e.preventDefault(); if (!U.validate(f)) return;
      if (reg && f.confirm.value !== f.password.value) return U.toast('Passwords do not match.', 'bad');
      if (reg && f.terms && !f.terms.checked) return U.toast('Please accept the Terms and Conditions.', 'bad');
      await U.busy($('button[type=submit]', f), async () => { try {
        const body = { email: f.email.value, password: f.password.value };
        if (reg) Object.assign(body, { name: f.name.value, phone: f.phone.value, market: f.market.value, role: role0, storeName: f.storeName.value, location: f.location.value });
        const r = await API.call(reg ? 'auth.register' : 'auth.login', body);
        U.toast('Welcome, ' + r.user.name + '!', 'ok');
        const safeNext = next && !/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(next) ? next : null;
        setTimeout(() => (location.href = safeNext || U.home(r.user)), 500);
      } catch (er) { U.toast(er.message, 'bad'); } });
    };
    return;
    app.innerHTML = `<div class="wrap"><div class="authbox"><h1>${reg ? 'Create your account' : 'Welcome back'}</h1><p class="muted" style="margin-bottom:16px">${reg ? 'Join MSUKASHA to buy and sell.' : 'Log in to continue.'}</p>
    <form id="af" novalidate>${reg ? `<div class="seg" style="margin-bottom:14px"><button type="button" data-r="customer">I want to buy</button><button type="button" data-r="seller">I want to sell</button></div><div class="field"><label>Full name</label><input name="name" required></div>` : ''}
    <div class="field"><label>Email</label><input name="email" type="email" required autocomplete="email"></div>${reg ? '<div class="row2"><div class="field"><label>Phone</label><input name="phone" required></div><div class="field"><label>Market</label><select name="market"><option value="PK">Pakistan (PKR)</option><option value="INTL">International (USD)</option></select></div></div><div id="sf" class="hide"><div class="field"><label>Store / business name</label><input name="storeName"></div><div class="field"><label>Location</label><input name="location"></div></div>' : ''}
    <div class="field"><label>Password</label><input name="password" type="password" required minlength="6" autocomplete="${reg ? 'new-password' : 'current-password'}"></div>
    <button class="btn block" type="submit">${reg ? 'Create account' : 'Log in'}</button></form>
    <p class="muted mt" style="text-align:center">${reg ? 'Already registered? <a href="pages/login.html" style="color:var(--orange)">Log in</a>' : 'New here? <a href="pages/register.html" style="color:var(--orange)">Create an account</a> · <a href="pages/register.html?role=seller" style="color:var(--orange)">Become a seller</a>'}</p>
    ${!reg && window.MSUKASHA_CONFIG.mode === 'demo' ? '<div class="note info">Demo logins: customer@demo.com / customer123 · seller1@demo.com / seller123 · admin@msukasha.com / admin123</div>' : ''}</div></div>`;
    let role = role0; const oldF = $('#af'), sync = () => { if (!reg) return; $$('.seg button', oldF).forEach((b) => b.classList.toggle('on', b.dataset.r === role)); $('#sf').classList.toggle('hide', role !== 'seller'); }; if (reg) { $$('.seg button', oldF).forEach((b) => (b.onclick = () => { role = b.dataset.r; sync(); })); sync(); }
    oldF.onsubmit = async (e) => { e.preventDefault(); if (!U.validate(oldF)) return; await U.busy($('button[type=submit]', oldF), async () => { try { const body = { email: oldF.email.value, password: oldF.password.value }; if (reg) Object.assign(body, { name: oldF.name.value, phone: oldF.phone.value, market: oldF.market.value, role, storeName: oldF.storeName.value, location: oldF.location.value }); const r = await API.call(reg ? 'auth.register' : 'auth.login', body); U.toast('Welcome, ' + r.user.name + '!', 'ok'); setTimeout(() => (location.href = next && !/^https?:|^\/\//.test(next) ? next : U.home(r.user)), 500); } catch (er) { U.toast(er.message, 'bad'); } }); };
  }
  ({ 'customer-dash': customer, 'seller-dash': seller, 'admin-dash': admin, login: authPage, register: authPage }[page] || (() => {}))();
})();
