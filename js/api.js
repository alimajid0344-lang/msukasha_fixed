/* MSUKASHA data layer. API.call(name, params) -> Promise.
 * live mode: forwards to your backend. demo mode: runs the same business rules locally
 * (inquiry routing, ad approval, separate PK/INTL payments) so every flow can be tested. */
(function () {
  const CFG = window.MSUKASHA_CONFIG;
  const LS = window.localStorage;
  const DB_KEY = 'msk_db_v1', SES_KEY = 'msk_session';

  /* ---------- session ---------- */
  const Session = {
    get() { try { return JSON.parse(LS.getItem(SES_KEY)); } catch (e) { return null; } },
    set(s) { LS.setItem(SES_KEY, JSON.stringify(s)); },
    clear() { LS.removeItem(SES_KEY); }
  };

  /* ---------- placeholder images (no external assets) ---------- */
  function ph(label, hue, v) {
    const bg = `hsl(${hue},55%,${92 - (v || 0) * 4}%)`, fg = `hsl(${hue},55%,35%)`;
    const shape = [
      `<rect x="70" y="70" width="160" height="110" rx="14" fill="${fg}" opacity=".85"/><circle cx="150" cy="125" r="30" fill="${bg}"/>`,
      `<polygon points="150,55 235,190 65,190" fill="${fg}" opacity=".85"/><circle cx="150" cy="150" r="22" fill="${bg}"/>`,
      `<circle cx="150" cy="125" r="70" fill="${fg}" opacity=".85"/><rect x="120" y="105" width="60" height="40" rx="8" fill="${bg}"/>`
    ][(v || 0) % 3];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 240"><rect width="300" height="240" fill="${bg}"/>${shape}<text x="150" y="222" font-family="Arial" font-size="15" text-anchor="middle" fill="${fg}">${String(label).replace(/[<&>]/g, '').slice(0, 26)}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  /* ---------- seed ---------- */
  const uid = (p) => p + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
  const nowISO = () => new Date().toISOString();
  const DAY = 864e5;

  function seed() {
    const cats = [
      ['electronics', 'Electronics', 200], ['fashion', 'Fashion & Apparel', 20], ['home', 'Home & Garden', 150],
      ['machinery', 'Machinery & Tools', 30], ['food', 'Food & Agriculture', 100], ['textiles', 'Textiles & Fabrics', 330],
      ['sports', 'Sports & Outdoor', 260], ['beauty', 'Beauty & Health', 320]
    ].map((c) => ({ id: c[0], name: c[1], hue: c[2] }));
    const users = [
      { id: 'u_admin', role: 'admin', name: 'MSUKASHA Admin', email: 'admin@msukasha.com', password: 'admin123', phone: '', market: 'PK' },
      { id: 'u_s1', role: 'seller', name: 'Ali Raza', storeName: 'Sialkot Sports Export Co.', email: 'seller1@demo.com', password: 'seller123', phone: '+92 300 1111111', market: 'PK', location: 'Sialkot', verified: true, joined: '2025-12-20' },
      { id: 'u_s2', role: 'seller', name: 'Chen Wei', storeName: 'Shenzhen Smart Devices Ltd', email: 'seller2@demo.com', password: 'seller123', phone: '+86 755 000000', market: 'INTL', location: 'Shenzhen, China', verified: true, joined: '2026-01-05' },
      { id: 'u_s3', role: 'seller', name: 'Sana Malik', storeName: 'Lahore Home Decor', email: 'seller3@demo.com', password: 'seller123', phone: '+92 321 2222222', market: 'PK', location: 'Lahore', verified: false, joined: '2026-02-11' },
      { id: 'u_s4', role: 'seller', name: 'Imran Textiles', storeName: 'Faisalabad Fabric House', email: 'seller4@demo.com', password: 'seller123', phone: '+92 333 3333333', market: 'PK', location: 'Faisalabad', verified: true, joined: '2026-03-02' },
      { id: 'u_c1', role: 'customer', name: 'Demo Customer', email: 'customer@demo.com', password: 'customer123', phone: '+92 345 4444444', market: 'PK', location: 'Islamabad' },
      { id: 'u_c2', role: 'customer', name: 'John Buyer (USA)', email: 'buyer@demo.com', password: 'buyer123', phone: '+1 555 0100', market: 'INTL', location: 'Texas, USA' }
    ];
    const P = [];
    const add = (sellerId, cat, type, title, price, cur, loc, stock, extra) => {
      const h = cats.find((c) => c.id === cat).hue, n = P.length;
      P.push(Object.assign({
        id: 'p_' + (100 + n), sellerId, category: cat, type, title, price, currency: cur, location: loc, stock,
        description: `${title} — quality checked, ready to ship. Contact the seller through a product inquiry for samples, customisation and shipping options.`,
        images: [ph(title, h, 0), ph(title, h, 1), ph(title, h, 2)],
        specs: { Condition: 'New', Brand: 'Generic', Warranty: type === 'B2B' ? '12 months' : '7 days' },
        rating: +(3.8 + (n % 12) / 10).toFixed(1), reviews: 4 + n * 3, popularity: 100 - n * 3 + (n % 4) * 15,
        status: 'approved', created: new Date(Date.now() - n * 2 * DAY).toISOString()
      }, extra || {}));
    };
    add('u_s1', 'sports', 'B2B', 'Professional Match Football (Size 5)', 6.5, 'USD', 'Sialkot, Pakistan', 20000, { moq: 100, tiers: [{ min: 100, price: 6.5 }, { min: 500, price: 5.9 }, { min: 2000, price: 5.2 }] });
    add('u_s2', 'electronics', 'B2B', 'TWS Bluetooth 5.3 Earbuds', 8.9, 'USD', 'Shenzhen, China', 50000, { moq: 200, tiers: [{ min: 200, price: 8.9 }, { min: 1000, price: 7.6 }, { min: 5000, price: 6.8 }] });
    add('u_s2', 'electronics', 'B2B', '10000mAh Slim Power Bank', 5.2, 'USD', 'Shenzhen, China', 30000, { moq: 300, tiers: [{ min: 300, price: 5.2 }, { min: 2000, price: 4.6 }] });
    add('u_s4', 'textiles', 'B2B', 'Cotton Poplin Fabric 120GSM (per metre)', 1.8, 'USD', 'Faisalabad, Pakistan', 90000, { moq: 1000, tiers: [{ min: 1000, price: 1.8 }, { min: 10000, price: 1.55 }] });
    add('u_s1', 'sports', 'B2B', 'Custom Cricket Bat — English Willow', 38, 'USD', 'Sialkot, Pakistan', 800, { moq: 20, tiers: [{ min: 20, price: 38 }, { min: 100, price: 33 }] });
    add('u_s4', 'fashion', 'B2B', 'Men’s Cotton T-Shirt Blank (Bulk)', 2.4, 'USD', 'Faisalabad, Pakistan', 40000, { moq: 500, tiers: [{ min: 500, price: 2.4 }, { min: 3000, price: 2.0 }] });
    add('u_s2', 'machinery', 'B2B', 'Mini CNC Engraving Machine 3018', 185, 'USD', 'Shenzhen, China', 150, { moq: 5, tiers: [{ min: 5, price: 185 }, { min: 20, price: 168 }] });
    add('u_s4', 'food', 'B2B', 'Basmati Rice 1121 Sella (25kg bag)', 29, 'USD', 'Gujranwala, Pakistan', 5000, { moq: 100, tiers: [{ min: 100, price: 29 }, { min: 500, price: 27 }] });
    add('u_s3', 'home', 'C2C', 'Handmade Wooden Wall Clock', 4500, 'PKR', 'Lahore', 12, {});
    add('u_s3', 'home', 'C2C', 'Embroidered Cushion Covers (Set of 4)', 2800, 'PKR', 'Lahore', 30, {});
    add('u_s1', 'sports', 'C2C', 'Cricket Hard Ball (Pack of 6)', 3200, 'PKR', 'Sialkot', 60, {});
    add('u_s3', 'fashion', 'C2C', 'Ladies Lawn 3-Piece Suit (Unstitched)', 5900, 'PKR', 'Lahore', 25, {});
    add('u_s4', 'textiles', 'C2C', 'Premium Bedsheet King Size Cotton', 3900, 'PKR', 'Faisalabad', 40, {});
    add('u_s1', 'beauty', 'C2C', 'Organic Rose Water 250ml', 650, 'PKR', 'Sialkot', 100, {});
    add('u_s3', 'home', 'C2C', 'Ceramic Dinner Set 24 pcs', 8500, 'PKR', 'Lahore', 9, {});
    add('u_s4', 'food', 'C2C', 'Pure Desi Honey 1kg', 2400, 'PKR', 'Faisalabad', 55, {});
    add('u_s2', 'electronics', 'C2C', 'Smart Watch Series 8 (Imported)', 11500, 'PKR', 'Islamabad', 14, {});
    add('u_s3', 'home', 'C2C', 'Brass Decorative Lantern (pending demo)', 3500, 'PKR', 'Lahore', 6, { status: 'pending' });
    const packages = [
      { id: 'pk_basic', name: 'Basic Boost', priceUSD: 15, pricePKR: 4000, placements: ['category'], maxDays: 7, features: 'Top of category listing' },
      { id: 'pk_pro', name: 'Pro Spotlight', priceUSD: 45, pricePKR: 12500, placements: ['category', 'featured'], maxDays: 14, features: 'Featured on homepage + category' },
      { id: 'pk_prem', name: 'Premium Hero', priceUSD: 120, pricePKR: 33500, placements: ['hero', 'featured', 'category'], maxDays: 30, features: 'Homepage hero banner + all placements' }
    ];
    return {
      users, categories: cats, products: P, inquiries: [], messages: [], ads: [], packages, payments: [], orders: [],
      notifications: [], reports: [], newsletter: [],
      settings: { usdToPkr: CFG.defaultUsdToPkr, pk: { methods: { bank: true, jazzcash: true, easypaisa: true, cod: true }, bankDetails: 'Bank: (set in Admin → Settings) · Account title: MSUKASHA SMC-PRIVATE LIMITED' }, intl: { methods: { card: true, wire: true }, wireDetails: 'Beneficiary bank details are issued per order after verification.' } }
    };
  }
  function load() { try { const d = JSON.parse(LS.getItem(DB_KEY)); if (d && d.users) return d; } catch (e) {} const d = seed(); save(d); return d; }
  function save(d) { try { LS.setItem(DB_KEY, JSON.stringify(d)); } catch (e) { console.warn('storage full', e); } }

  /* ---------- helpers ---------- */
  const fail = (msg, code) => { const e = new Error(msg); e.code = code || 400; throw e; };
  const pub = (u) => u && ({ id: u.id, name: u.name, role: u.role, email: u.email, phone: u.phone, market: u.market, storeName: u.storeName, location: u.location });
  const pubSeller = (u) => u && ({ id: u.id, name: u.name, storeName: u.storeName || u.name, location: u.location, verified: !!u.verified, joined: u.joined });
  function decorate(db, p) { return Object.assign({}, p, { seller: pubSeller(db.users.find((u) => u.id === p.sellerId)) }); }
  function notify(db, userId, text, link) { db.notifications.unshift({ id: uid('n'), userId, text, link: link || '', read: false, at: nowISO() }); }
  function expireAds(db) { let ch = false; db.ads.forEach((a) => { if (a.status === 'active' && new Date(a.endsAt) < new Date()) { a.status = 'expired'; ch = true; } }); if (ch) save(db); }
  function money(n, cur) { return (cur === 'PKR' ? 'Rs. ' : '$') + Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 }); }
  function unitPrice(p, qty) { if (!p.tiers) return p.price; let pr = p.tiers[0].price; p.tiers.forEach((t) => { if (qty >= t.min) pr = t.price; }); return pr; }

  /* ---------- demo handlers ---------- */
  const H = {};
  const need = (me, ...roles) => { if (!me) fail('Please log in first.', 401); if (roles.length && !roles.includes(me.role)) fail('Not allowed for your account type.', 403); };

  H['auth.register'] = (db, p) => {
    if (!p.name || !p.email || !p.password) fail('Name, email and password are required.');
    if (p.password.length < 6) fail('Password must be at least 6 characters.');
    if (db.users.some((u) => u.email.toLowerCase() === p.email.toLowerCase())) fail('This email is already registered.');
    const role = p.role === 'seller' ? 'seller' : 'customer';
    const u = { id: uid('u'), role, name: p.name, email: p.email, password: p.password, phone: p.phone || '', market: p.market === 'INTL' ? 'INTL' : 'PK', location: p.location || '', storeName: role === 'seller' ? (p.storeName || p.name) : undefined, verified: false, joined: nowISO().slice(0, 10) };
    db.users.push(u); save(db); Session.set({ token: u.id, userId: u.id }); return { user: pub(u), token: u.id };
  };
  H['auth.login'] = (db, p) => {
    const u = db.users.find((x) => x.email.toLowerCase() === (p.email || '').toLowerCase() && x.password === p.password);
    if (!u) fail('Incorrect email or password.', 401);
    Session.set({ token: u.id, userId: u.id }); return { user: pub(u), token: u.id };
  };
  H['auth.me'] = (db, p, me) => ({ user: pub(me) });
  H['categories.list'] = (db) => db.categories;
  H['categories.save'] = (db, p, me) => { need(me, 'admin'); if (!p.name) fail('Name required'); const id = p.id || p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'); const ex = db.categories.find((c) => c.id === id); if (ex) ex.name = p.name; else db.categories.push({ id, name: p.name, hue: Math.floor(Math.random() * 360) }); save(db); return db.categories; };
  H['sellers.featured'] = (db) => db.users.filter((u) => u.role === 'seller').map((u) => Object.assign(pubSeller(u), { products: db.products.filter((p) => p.sellerId === u.id && p.status === 'approved').length })).filter((s) => s.products).sort((a, b) => b.verified - a.verified);
  H['settings.get'] = (db) => db.settings;
  H['settings.save'] = (db, p, me) => { need(me, 'admin'); Object.assign(db.settings, p); save(db); return db.settings; };
  H['newsletter.subscribe'] = (db, p) => { if (!/^\S+@\S+\.\S+$/.test(p.email || '')) fail('Enter a valid email.'); if (!db.newsletter.includes(p.email)) db.newsletter.push(p.email); save(db); return { ok: true }; };

  /* products */
  H['products.list'] = (db, p, me) => {
    let list = db.products.filter((x) => x.status === 'approved');
    if (p.q) { const q = p.q.toLowerCase(); list = list.filter((x) => (x.title + ' ' + x.description + ' ' + x.category).toLowerCase().includes(q) || (decorate(db, x).seller.storeName || '').toLowerCase().includes(q)); }
    if (p.category) list = list.filter((x) => x.category === p.category);
    if (p.type) list = list.filter((x) => x.type === p.type);
    if (p.seller) list = list.filter((x) => x.sellerId === p.seller);
    if (p.location) list = list.filter((x) => x.location.toLowerCase().includes(p.location.toLowerCase()));
    const toU = (x) => (x.currency === 'PKR' ? x.price / db.settings.usdToPkr : x.price);
    if (p.min) list = list.filter((x) => toU(x) >= p.min / (p.cur === 'PKR' ? db.settings.usdToPkr : 1));
    if (p.max) list = list.filter((x) => toU(x) <= p.max / (p.cur === 'PKR' ? db.settings.usdToPkr : 1));
    const s = p.sort || 'latest';
    list.sort((a, b) => s === 'price_asc' ? toU(a) - toU(b) : s === 'price_desc' ? toU(b) - toU(a) : s === 'popular' ? b.popularity - a.popularity : new Date(b.created) - new Date(a.created));
    const per = p.perPage || 12, page = Math.max(1, p.page || 1), total = list.length;
    return { items: list.slice((page - 1) * per, page * per).map((x) => decorate(db, x)), total, page, pages: Math.max(1, Math.ceil(total / per)) };
  };
  H['products.get'] = (db, p, me) => {
    const x = db.products.find((y) => y.id === p.id); if (!x) fail('Product not found.', 404);
    if (x.status !== 'approved' && !(me && (me.role === 'admin' || me.id === x.sellerId))) fail('This product is not available.', 404);
    x.popularity++; save(db); return decorate(db, x);
  };
  H['products.mine'] = (db, p, me) => { need(me, 'seller'); return db.products.filter((x) => x.sellerId === me.id).map((x) => decorate(db, x)); };
  H['products.create'] = (db, p, me) => {
    need(me, 'seller');
    if (!p.title || !p.category || !(p.price > 0)) fail('Title, category and a valid price are required.');
    const cat = db.categories.find((c) => c.id === p.category); if (!cat) fail('Unknown category.');
    const type = p.type === 'B2B' ? 'B2B' : 'C2C';
    const x = { id: uid('p'), sellerId: me.id, category: p.category, type, title: p.title, price: +p.price, currency: type === 'B2B' ? (p.currency || 'USD') : 'PKR', location: p.location || me.location || '', stock: +p.stock || 1, description: p.description || '', images: [ph(p.title, cat.hue, 0), ph(p.title, cat.hue, 1), ph(p.title, cat.hue, 2)], specs: p.specs || {}, rating: 0, reviews: 0, popularity: 0, status: 'pending', created: nowISO() };
    if (type === 'B2B') { x.moq = +p.moq || 1; x.tiers = p.tiers && p.tiers.length ? p.tiers : [{ min: x.moq, price: x.price }]; }
    db.products.push(x); notify(db, 'u_admin', `New product awaiting approval: ${x.title}`, 'pages/admin-dashboard.html#products'); save(db); return decorate(db, x);
  };
  H['products.pending'] = (db, p, me) => { need(me, 'admin'); return db.products.filter((x) => x.status === 'pending' || x.status === 'suspended').map((x) => decorate(db, x)); };
  H['products.review'] = (db, p, me) => {
    need(me, 'admin'); const x = db.products.find((y) => y.id === p.id); if (!x) fail('Not found', 404);
    x.status = { approve: 'approved', reject: 'rejected', suspend: 'suspended' }[p.decision]; if (!x.status) fail('Bad decision');
    notify(db, x.sellerId, `Your product "${x.title}" was ${x.status}.${p.reason ? ' Reason: ' + p.reason : ''}`, 'pages/seller-dashboard.html#products');
    if (x.status === 'suspended') db.ads.filter((a) => a.productId === x.id && a.status === 'active').forEach((a) => { a.status = 'suspended'; });
    save(db); return x;
  };

  /* inquiries — the seller is ALWAYS derived from the product, never from client input */
  H['inquiries.create'] = (db, p, me) => {
    need(me, 'customer', 'seller');
    if (!p.productId) fail('An inquiry must be linked to a product.');
    const prod = db.products.find((x) => x.id === p.productId); if (!prod || prod.status !== 'approved') fail('This product is not available for inquiries.', 404);
    if (prod.sellerId === me.id) fail('You cannot send an inquiry to your own product.');
    if (!p.message || p.message.trim().length < 10) fail('Please write a message of at least 10 characters.');
    let adId = null;
    if (p.adId) { const ad = db.ads.find((a) => a.id === p.adId); if (ad && ad.productId === prod.id) { adId = ad.id; ad.inquiries = (ad.inquiries || 0) + 1; } }
    const seller = db.users.find((u) => u.id === prod.sellerId);
    const inq = { id: uid('inq'), productId: prod.id, productName: prod.title, productImage: prod.images[0], sellerId: seller.id, sellerName: seller.storeName || seller.name, customerId: me.id, customerName: me.name, customerContact: { email: me.email, phone: me.phone }, type: p.type || 'General question', quantity: p.quantity || null, adId, status: 'open', createdAt: nowISO(), updatedAt: nowISO(), unreadSeller: 1, unreadCustomer: 0 };
    db.inquiries.unshift(inq);
    db.messages.push({ id: uid('m'), inquiryId: inq.id, from: me.id, fromRole: 'customer', text: p.message.trim(), at: nowISO() });
    notify(db, seller.id, `New inquiry about "${prod.title}" from ${me.name}`, 'pages/seller-dashboard.html#inquiries');
    save(db); return inq;
  };
  const visibleInq = (db, me) => db.inquiries.filter((i) => (me.role === 'seller' ? i.sellerId === me.id : i.customerId === me.id));
  H['inquiries.list'] = (db, p, me) => { need(me, 'customer', 'seller'); return visibleInq(db, me).filter((i) => !p.status || i.status === p.status); };
  H['inquiries.get'] = (db, p, me) => {
    need(me, 'customer', 'seller'); const i = visibleInq(db, me).find((x) => x.id === p.id); if (!i) fail('Inquiry not found.', 404);
    if (me.role === 'seller') i.unreadSeller = 0; else i.unreadCustomer = 0; save(db);
    return Object.assign({}, i, { messages: db.messages.filter((m) => m.inquiryId === i.id) });
  };
  H['inquiries.reply'] = (db, p, me) => {
    need(me, 'customer', 'seller'); const i = visibleInq(db, me).find((x) => x.id === p.id); if (!i) fail('Inquiry not found.', 404);
    if (i.status === 'closed') fail('This inquiry is closed.');
    if (!p.text || !p.text.trim()) fail('Write a message first.');
    db.messages.push({ id: uid('m'), inquiryId: i.id, from: me.id, fromRole: me.role, text: p.text.trim(), at: nowISO() });
    i.updatedAt = nowISO();
    if (me.role === 'seller') { i.unreadCustomer++; if (i.status === 'open') i.status = 'replied'; notify(db, i.customerId, `${i.sellerName} replied about "${i.productName}"`, 'pages/customer-dashboard.html#inquiries'); }
    else { i.unreadSeller++; if (i.status === 'replied') i.status = 'open'; notify(db, i.sellerId, `${i.customerName} sent a message about "${i.productName}"`, 'pages/seller-dashboard.html#inquiries'); }
    save(db); return { ok: true };
  };
  H['inquiries.status'] = (db, p, me) => {
    need(me, 'customer', 'seller'); const i = visibleInq(db, me).find((x) => x.id === p.id); if (!i) fail('Inquiry not found.', 404);
    if (!['open', 'replied', 'closed'].includes(p.status)) fail('Bad status'); if (me.role === 'customer' && p.status !== 'closed') fail('Customers can only close an inquiry.');
    i.status = p.status; i.updatedAt = nowISO(); save(db); return i;
  };
  H['notifications.list'] = (db, p, me) => { need(me); return db.notifications.filter((n) => n.userId === me.id).slice(0, 50); };
  H['notifications.read'] = (db, p, me) => { need(me); db.notifications.filter((n) => n.userId === me.id).forEach((n) => (n.read = true)); save(db); return { ok: true }; };

  /* advertising */
  H['ads.packages'] = (db) => db.packages;
  H['packages.save'] = (db, p, me) => { need(me, 'admin'); if (!p.name || !(p.priceUSD > 0) || !(p.pricePKR > 0)) fail('Name and prices required.'); const ex = db.packages.find((x) => x.id === p.id); if (ex) Object.assign(ex, p); else db.packages.push(Object.assign({ id: uid('pk'), placements: ['category'], maxDays: 7, features: '' }, p)); save(db); return db.packages; };
  H['ads.create'] = (db, p, me) => {
    need(me, 'seller');
    const prod = db.products.find((x) => x.id === p.productId); if (!prod) fail('Select a product to advertise.');
    if (prod.sellerId !== me.id) fail('You can only advertise your own products.', 403);
    if (prod.status !== 'approved') fail('Only approved products can be advertised.');
    const pkg = db.packages.find((x) => x.id === p.packageId); if (!pkg) fail('Select a package.');
    if (!pkg.placements.includes(p.placement)) fail('That placement is not included in the package.');
    const days = +p.days; if (!(days >= 1 && days <= pkg.maxDays)) fail(`Duration must be 1–${pkg.maxDays} days.`);
    const market = p.market === 'INTL' ? 'INTL' : 'PK';
    const ad = { id: uid('ad'), productId: prod.id, productTitle: prod.title, productImage: prod.images[0], sellerId: me.id, packageId: pkg.id, packageName: pkg.name, placement: p.placement, days, status: 'awaiting_payment', clicks: 0, inquiries: 0, createdAt: nowISO() };
    const pay = { id: uid('pay'), kind: 'ad', market, currency: market === 'PK' ? 'PKR' : 'USD', amount: market === 'PK' ? pkg.pricePKR : pkg.priceUSD, adId: ad.id, productId: prod.id, sellerId: me.id, customerId: me.id, method: null, reference: '', status: 'unpaid', txnId: (market === 'PK' ? 'PKTX-' : 'INTX-') + Math.random().toString(36).slice(2, 9).toUpperCase(), createdAt: nowISO(), history: [] };
    ad.paymentId = pay.id; db.ads.unshift(ad); db.payments.unshift(pay); save(db); return { ad, payment: pay };
  };
  H['ads.mine'] = (db, p, me) => { need(me, 'seller'); expireAds(db); return db.ads.filter((a) => a.sellerId === me.id); };
  H['ads.active'] = (db, p) => { expireAds(db); return db.ads.filter((a) => a.status === 'active' && (!p.placement || a.placement === p.placement)).map((a) => { const pr = db.products.find((x) => x.id === a.productId); return pr && pr.status === 'approved' ? Object.assign({ ad: a }, decorate(db, pr)) : null; }).filter(Boolean); };
  H['ads.click'] = (db, p) => { const a = db.ads.find((x) => x.id === p.id); if (a) { a.clicks++; save(db); } return { ok: true }; };
  H['ads.pending'] = (db, p, me) => { need(me, 'admin'); expireAds(db); return db.ads.map((a) => Object.assign({}, a, { payment: db.payments.find((x) => x.id === a.paymentId), seller: pubSeller(db.users.find((u) => u.id === a.sellerId)) })); };
  H['ads.review'] = (db, p, me) => {
    need(me, 'admin'); const a = db.ads.find((x) => x.id === p.id); if (!a) fail('Ad not found', 404);
    if (a.status !== 'pending_approval') fail('Only ads pending approval can be reviewed.');
    const pay = db.payments.find((x) => x.id === a.paymentId);
    if (p.decision === 'approve') {
      if (!pay || pay.status !== 'success') fail('Payment has not been verified as successful.');
      a.status = 'active'; a.startsAt = nowISO(); a.endsAt = new Date(Date.now() + a.days * DAY).toISOString();
      notify(db, a.sellerId, `Your ad for "${a.productTitle}" is now live until ${a.endsAt.slice(0, 10)}.`, 'pages/seller-dashboard.html#advertising');
    } else if (p.decision === 'reject') { a.status = 'rejected'; a.reason = p.reason || ''; notify(db, a.sellerId, `Your ad for "${a.productTitle}" was rejected. ${a.reason}`, 'pages/seller-dashboard.html#advertising'); }
    else fail('Bad decision');
    save(db); return a;
  };

  /* orders & payments (separate PK / INTL flows; ad payments kept apart via kind) */
  const PK_METHODS = ['bank', 'jazzcash', 'easypaisa', 'cod'], INTL_METHODS = ['card', 'wire'];
  H['orders.create'] = (db, p, me) => {
    need(me, 'customer', 'seller'); const market = p.market === 'INTL' ? 'INTL' : 'PK', cur = market === 'PK' ? 'PKR' : 'USD';
    if (!(market === 'PK' ? PK_METHODS : INTL_METHODS).includes(p.method)) fail('That payment method is not available for this market.');
    if (!db.settings[market === 'PK' ? 'pk' : 'intl'].methods[p.method]) fail('That payment method is currently disabled.');
    if (!p.items || !p.items.length) fail('Your cart is empty.');
    const a = p.address || {}; if (!a.name || !a.phone || !a.line1 || !a.city || (market === 'INTL' && !a.country)) fail('Please complete your delivery address.');
    const rate = db.settings.usdToPkr, bySeller = {};
    p.items.forEach((it) => {
      const pr = db.products.find((x) => x.id === it.productId); if (!pr || pr.status !== 'approved') fail('An item in your cart is no longer available.');
      if (pr.sellerId === me.id) fail('You cannot buy your own product.');
      const qty = Math.max(1, +it.qty || 1); if (pr.moq && qty < pr.moq) fail(`${pr.title}: minimum order is ${pr.moq}.`); if (qty > pr.stock) fail(`${pr.title}: only ${pr.stock} in stock.`);
      let unit = unitPrice(pr, qty); if (pr.currency !== cur) unit = pr.currency === 'USD' ? unit * rate : unit / rate;
      (bySeller[pr.sellerId] = bySeller[pr.sellerId] || []).push({ productId: pr.id, title: pr.title, image: pr.images[0], qty, unit: +unit.toFixed(2), line: +(unit * qty).toFixed(2) });
    });
    if (market === 'PK' && p.method === 'cod' && Object.values(bySeller).flat().some((i) => db.products.find((x) => x.id === i.productId).type === 'B2B')) fail('Cash on Delivery is not available for wholesale (B2B) items.');
    const orders = [];
    Object.entries(bySeller).forEach(([sellerId, items]) => {
      const total = +items.reduce((s, i) => s + i.line, 0).toFixed(2);
      const o = { id: uid('ord'), no: 'MSK-' + (1000 + db.orders.length + 1), market, currency: cur, exchangeRate: rate, customerId: me.id, customerName: me.name, sellerId, items, total, address: a, status: 'awaiting_payment', createdAt: nowISO() };
      const pay = { id: uid('pay'), kind: 'order', market, currency: cur, amount: total, orderId: o.id, productId: items[0].productId, sellerId, customerId: me.id, method: p.method, reference: '', status: 'unpaid', txnId: (market === 'PK' ? 'PKTX-' : 'INTX-') + Math.random().toString(36).slice(2, 9).toUpperCase(), createdAt: nowISO(), history: [] };
      if (p.method === 'cod') { pay.status = 'pending'; o.status = 'processing'; pay.history.push({ at: nowISO(), note: 'COD — payment due on delivery' }); }
      o.paymentId = pay.id; db.orders.unshift(o); db.payments.unshift(pay); orders.push(o);
      notify(db, sellerId, `New order ${o.no} from ${me.name}`, 'pages/seller-dashboard.html#orders');
    });
    save(db); return { orders, payments: orders.map((o) => db.payments.find((x) => x.id === o.paymentId)) };
  };
  H['orders.list'] = (db, p, me) => { need(me, 'customer', 'seller', 'admin'); return db.orders.filter((o) => me.role === 'admin' || (me.role === 'seller' ? o.sellerId === me.id : o.customerId === me.id)).map((o) => Object.assign({}, o, { payment: db.payments.find((x) => x.id === o.paymentId) })); };
  H['orders.deliver'] = (db, p, me) => {
    need(me, 'seller'); const o = db.orders.find((x) => x.id === p.id && x.sellerId === me.id); if (!o) fail('Order not found', 404);
    const pay = db.payments.find((x) => x.id === o.paymentId);
    if (o.status !== 'processing') fail('Order must be paid / confirmed (or COD) before delivery.');
    o.status = 'delivered'; if (pay.method === 'cod' && pay.status === 'pending') { pay.status = 'success'; pay.history.push({ at: nowISO(), note: 'COD collected on delivery (seller confirmed)' }); }
    notify(db, o.customerId, `Order ${o.no} was marked delivered.`, 'pages/customer-dashboard.html#orders'); save(db); return o;
  };
  H['orders.cancel'] = (db, p, me) => {
    need(me, 'customer', 'seller', 'admin'); const o = db.orders.find((x) => x.id === p.id); if (!o || (me.role !== 'admin' && o.customerId !== me.id && o.sellerId !== me.id)) fail('Order not found', 404);
    if (['delivered', 'cancelled'].includes(o.status)) fail('This order can no longer be cancelled.'); const pay = db.payments.find((x) => x.id === o.paymentId);
    o.status = 'cancelled'; if (pay.status === 'success') pay.refundStatus = 'refund_requested'; else if (pay.status !== 'refunded') pay.status = 'cancelled'; pay.history.push({ at: nowISO(), note: 'Order cancelled by ' + me.role }); save(db); return o;
  };
  H['payments.list'] = (db, p, me) => { need(me); return db.payments.filter((x) => me.role === 'admin' || x.customerId === me.id || x.sellerId === me.id).filter((x) => !p.market || x.market === p.market).filter((x) => !p.kind || x.kind === p.kind); };
  H['payments.submit'] = (db, p, me) => {
    need(me); const pay = db.payments.find((x) => x.id === p.id && x.customerId === me.id); if (!pay) fail('Payment not found', 404);
    if (pay.status !== 'unpaid') fail('This payment was already submitted.');
    if (p.method && p.method !== pay.method) H['payments.setMethod'](db, { id: p.id, method: p.method }, me);
    if (!['bank', 'jazzcash', 'easypaisa', 'wire'].includes(pay.method)) fail('This method is paid through the provider, not by reference.');
    if (!p.reference || p.reference.trim().length < 4) fail('Enter the transfer / transaction reference from your bank or wallet.');
    pay.reference = p.reference.trim(); pay.status = 'pending'; pay.history.push({ at: nowISO(), note: 'Reference submitted — awaiting verification' });
    const ad = pay.adId && db.ads.find((a) => a.id === pay.adId); if (ad) ad.status = 'awaiting_verification';
    notify(db, 'u_admin', `Payment ${pay.txnId} needs verification`, 'pages/admin-dashboard.html#payments'); save(db); return pay;
  };
  H['payments.setMethod'] = (db, p, me) => { need(me); const pay = db.payments.find((x) => x.id === p.id && x.customerId === me.id); if (!pay) fail('Payment not found', 404); if (pay.status !== 'unpaid') fail('Already submitted'); if (!(pay.market === 'PK' ? ['bank', 'jazzcash', 'easypaisa'] : ['card', 'wire']).includes(p.method)) fail('Method not available for this market.'); pay.method = p.method; save(db); return pay; };
  H['payments.gatewayStart'] = (db, p, me) => {
    if (p.method) H['payments.setMethod'](db, { id: p.id, method: p.method }, me);
    // LIVE: backend must create a hosted-checkout session with the real provider and return {url}. Card data never touches this site.
    need(me); const pay = db.payments.find((x) => x.id === p.id && x.customerId === me.id); if (!pay) fail('Payment not found', 404);
    pay.status = 'pending'; pay.history.push({ at: nowISO(), note: 'Redirected to hosted card gateway (DEMO)' }); save(db); return { demo: true, paymentId: pay.id };
  };
  H['payments.demoGatewayResult'] = (db, p, me) => { // DEMO ONLY: stands in for the provider's signed webhook
    need(me); const pay = db.payments.find((x) => x.id === p.id && x.customerId === me.id); if (!pay || pay.method !== 'card') fail('Not a card payment', 400);
    applyPayment(db, pay, p.ok ? 'success' : 'failed', 'DEMO gateway webhook'); save(db); return pay;
  };
  function applyPayment(db, pay, status, note) {
    pay.status = status; pay.history.push({ at: nowISO(), note: note + ' → ' + status });
    if (pay.orderId) { const o = db.orders.find((x) => x.id === pay.orderId); if (o && status === 'success') { o.status = 'processing'; o.items.forEach((it) => { const pr = db.products.find((x) => x.id === it.productId); if (pr) pr.stock = Math.max(0, pr.stock - it.qty); }); notify(db, o.sellerId, `Order ${o.no} is paid — prepare to ship.`, 'pages/seller-dashboard.html#orders'); notify(db, o.customerId, `Payment received for order ${o.no}.`, 'pages/customer-dashboard.html#payments'); } if (o && status === 'failed') o.status = 'awaiting_payment'; }
    if (pay.adId) { const a = db.ads.find((x) => x.id === pay.adId); if (a && a.status !== 'active') { a.status = status === 'success' ? 'pending_approval' : 'awaiting_payment'; if (status === 'success') notify(db, 'u_admin', `Ad "${a.productTitle}" is paid and waiting for approval.`, 'pages/admin-dashboard.html#ads'); } }
  }
  H['payments.confirm'] = (db, p, me) => { need(me, 'admin'); const pay = db.payments.find((x) => x.id === p.id); if (!pay) fail('Not found', 404); if (pay.status !== 'pending') fail('Only pending payments can be confirmed.'); if (!pay.reference && pay.method !== 'cod' && pay.method !== 'card') fail('No reference to verify.'); if (pay.method === 'cod') fail('COD is confirmed by the seller on delivery.'); if (pay.method === 'card') fail('Card payments are confirmed by the gateway, not manually.'); applyPayment(db, pay, 'success', 'Verified by admin against ' + (p.proof || 'bank/wallet statement')); save(db); return pay; };
  H['payments.fail'] = (db, p, me) => { need(me, 'admin'); const pay = db.payments.find((x) => x.id === p.id); if (!pay) fail('Not found', 404); if (pay.status !== 'pending') fail('Only pending payments can be rejected.'); applyPayment(db, pay, 'failed', p.reason || 'Not found in statement'); pay.status = 'unpaid'; pay.reference = ''; pay.history.push({ at: nowISO(), note: 'Reset so customer can resubmit' }); save(db); return pay; };
  H['payments.refund'] = (db, p, me) => {
    need(me, 'admin'); const pay = db.payments.find((x) => x.id === p.id); if (!pay || pay.status !== 'success') fail('Only successful payments can be refunded.');
    const r = { id: uid('pay'), kind: 'refund', market: pay.market, currency: pay.currency, amount: pay.amount, refOf: pay.id, orderId: pay.orderId, adId: pay.adId, productId: pay.productId, sellerId: pay.sellerId, customerId: pay.customerId, method: pay.method, status: 'success', txnId: 'RF-' + Math.random().toString(36).slice(2, 8).toUpperCase(), createdAt: nowISO(), history: [{ at: nowISO(), note: 'Refund issued by admin' }] };
    pay.status = 'refunded'; pay.refundStatus = 'refunded'; db.payments.unshift(r); save(db); return r;
  };

  /* reports & admin */
  H['reports.create'] = (db, p, me) => { need(me); if (!p.targetId || !p.reason) fail('Reason required.'); db.reports.unshift({ id: uid('rep'), targetType: p.targetType || 'product', targetId: p.targetId, reason: p.reason, by: me.id, status: 'open', at: nowISO() }); notify(db, 'u_admin', 'New report received', 'pages/admin-dashboard.html#reports'); save(db); return { ok: true }; };
  H['reports.list'] = (db, p, me) => { need(me, 'admin'); return db.reports.map((r) => Object.assign({}, r, { target: r.targetType === 'ad' ? db.ads.find((a) => a.id === r.targetId) : db.products.find((x) => x.id === r.targetId) })); };
  H['reports.resolve'] = (db, p, me) => { need(me, 'admin'); const r = db.reports.find((x) => x.id === p.id); if (!r) fail('Not found', 404); r.status = p.action === 'suspend' ? 'actioned' : 'dismissed'; if (p.action === 'suspend') { if (r.targetType === 'ad') { const a = db.ads.find((x) => x.id === r.targetId); if (a) a.status = 'suspended'; } else H['products.review'](db, { id: r.targetId, decision: 'suspend', reason: 'Policy report' }, me); } save(db); return r; };
  H['admin.stats'] = (db, p, me) => {
    need(me, 'admin'); expireAds(db); const ok = db.payments.filter((x) => x.status === 'success');
    const sum = (arr, cur) => arr.filter((x) => x.currency === cur).reduce((s, x) => s + x.amount, 0);
    const orderPays = ok.filter((x) => x.kind === 'order'), adPays = ok.filter((x) => x.kind === 'ad');
    return { users: db.users.length, sellers: db.users.filter((u) => u.role === 'seller').length, products: db.products.length, pendingProducts: db.products.filter((x) => x.status === 'pending').length, inquiries: db.inquiries.length, orders: db.orders.length, activeAds: db.ads.filter((a) => a.status === 'active').length, pendingAds: db.ads.filter((a) => a.status === 'pending_approval').length, pendingPayments: db.payments.filter((x) => x.status === 'pending').length, openReports: db.reports.filter((r) => r.status === 'open').length, orderRevenue: { PKR: sum(orderPays, 'PKR'), USD: sum(orderPays, 'USD') }, adRevenue: { PKR: sum(adPays, 'PKR'), USD: sum(adPays, 'USD') } };
  };

  /* ---------- public API ---------- */
  function currentUser(db) { const s = Session.get(); return s ? db.users.find((u) => u.id === s.userId) : null; }
  async function live(name, params) {
    const ep = CFG.endpoints[name]; if (!ep) fail(`"${name}" is not available on the backend yet (see BACKEND_NEEDS.md).`, 501);
    let path = ep[1].replace(/:(\w+)/g, (m, k) => encodeURIComponent((params || {})[k])), opt = { method: ep[0], headers: { 'Content-Type': 'application/json' } };
    const s = Session.get(); if (s && s.token) opt.headers.Authorization = 'Bearer ' + s.token;
    if (ep[0] === 'GET') { const q = new URLSearchParams(); Object.entries(params || {}).forEach(([k, v]) => { if (v !== '' && v != null && !ep[1].includes(':' + k)) q.append(k, v); }); if ([...q].length) path += '?' + q; } else opt.body = JSON.stringify(params || {});
    const r = await fetch(CFG.apiBase + path, opt); let data = null; try { data = await r.json(); } catch (e) {}
    if (!r.ok) fail((data && (data.message || data.error)) || 'Request failed (' + r.status + ')', r.status);
    if ((name === 'auth.login' || name === 'auth.register') && data) Session.set({ token: data.token, userId: data.user && (data.user.id || data.user._id) });
    return data;
  }
  window.API = {
    mode: CFG.mode,
    session: Session,
    ph, unitPrice, money,
    async call(name, params) {
      params = params || {};
      if (CFG.mode === 'live') return live(name, params);
      await new Promise((r) => setTimeout(r, 120)); // simulate latency so loading states are visible
      const db = load(), h = H[name]; if (!h) fail('Unknown API call ' + name, 501);
      return JSON.parse(JSON.stringify(h(db, params, currentUser(db))));
    },
    logout() { Session.clear(); },
    resetDemo() { LS.removeItem(DB_KEY); Session.clear(); }
  };
})();
