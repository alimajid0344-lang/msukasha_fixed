const $ = (s, r = document) => r.querySelector(s);
const esc = (s = "") =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const money = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(n || 0));
function header() {
  return `<header class="topbar"><div class="container topbar-inner"><a class="brand" href="index.html"><img src="#" onerror="this.style.display='none'"><span>MS <em>Ukasha</em></span></a><nav class="navlinks"><a href="index.html">Home</a><a href="index.html#benefits">Why MSUKASHA</a><a href="index.html#how">How it works</a><a href="contact-us.html">Contact Us</a></nav><div class="actions"><button class="btn btn-outline btn-sm hamburger" id="mobileMenu">☰</button><a class="btn btn-outline btn-sm" href="login.html">Supplier Login</a><a class="btn btn-primary btn-sm" href="register.html">Join as Supplier</a></div></div></header>`;
}
function footer() {
  return `<footer class="footer"><div class="container"><div class="footer-grid"><div><a class="brand" href="index.html" style="color:#fff"><img src="assets/brand/logo-white.png" onerror="this.style.display='none'"><span>MS <em>Ukasha</em></span></a><p>MSUKASHA International Supplier Portal helps manufacturers, wholesalers and exporters build their digital presence and connect with global trade opportunities.</p></div><div><b>Supplier Portal</b><p><a href="register.html">Become a Supplier</a><br><a href="login.html">Supplier Login</a><br><a href="index.html#how">How it works</a><br><a href="contact-us.html">Contact Us</a></p></div></div><small>© ${new Date().getFullYear()} MSUKASHA. International B2B Supplier Portal.</small></div></footer>`;
}
function side(active) {
  const links = [
    ["dashboard.html", "▦", "Overview"],
    ["products.html", "□", "My Products"],
    ["add-product.html", "+", "Add Product"],
    ["inquiries.html", "✉", "Buyer Inquiries"],
    ["orders.html", "▤", "Orders"],
    ["company-profile.html", "◉", "Company Profile"],
    ["settings.html", "⚙", "Settings"],
  ];
  return `<aside class="sidebar" id="sidebar"><div class="side-brand"><strong>MSUKASHA SUPPLIER</strong><span>International B2B Portal</span></div><div class="side-label">Workspace</div><nav class="side-nav">${links.map(([href, ico, label]) => `<a class="${active === href ? "active" : ""}" href="${href}"><span class="nav-ico">${ico}</span>${label}</a>`).join("")}<div class="side-label">Account</div><button id="logoutBtn"><span class="nav-ico">↪</span>Sign out</button></nav></aside>`;
}
function dashFrame(active, title, subtitle, content) {
  const u = MSU.currentUser() || {};
  document.body.innerHTML =
    header() +
    `<div class="dashboard-shell">${side(active)}<main class="dash-main"><div class="dash-top"><div><h1>${title}</h1><p>${subtitle}</p></div><div class="welcome-chip">Welcome, <b>${esc(u.firstName || u.name || "Supplier")}</b></div></div>${content}</main></div>` +
    footer();
  $("#logoutBtn")?.addEventListener("click", MSU.logout);
  $("#mobileMenu")?.addEventListener("click", () =>
    $("#sidebar")?.classList.toggle("open"),
  );
}
function showMessage(el, msg) {
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
}
function renderHome() {
  document.body.innerHTML =
    header() +
    `<section class="hero"><div class="container hero-grid"><div><div class="eyebrow">International B2B Supplier Network</div><h1>Take your business to the world.</h1><p>Join MSUKASHA as a manufacturer, wholesaler or exporter. Create your digital supplier presence, publish wholesale products and manage global buyer inquiries from one dedicated portal.</p><div class="hero-actions"><a class="btn btn-primary" href="register.html">Become a Supplier →</a><a class="btn btn-outline" href="login.html" style="background:transparent;color:#fff;border-color:#71839a">Supplier Login</a></div></div><div class="hero-panel"><h3>Your international trade workspace</h3><div class="metric-grid"><div class="metric"><strong>01</strong><span>Build your company profile</span></div><div class="metric"><strong>02</strong><span>List wholesale products</span></div><div class="metric"><strong>03</strong><span>Receive buyer inquiries</span></div><div class="metric"><strong>04</strong><span>Manage trade orders</span></div></div></div></div></section><section class="section" id="benefits"><div class="container"><div class="section-head"><div><div class="kicker">Built for suppliers</div><h2>Everything your export business needs</h2><p>A focused workspace for international wholesale trade.</p></div></div><div class="feature-grid"><article class="feature-card"><div class="feature-icon">▣</div><h3>Digital Company Store</h3><p>Present your company, capabilities, location and product range in one professional supplier profile.</p></article><article class="feature-card"><div class="feature-icon">◇</div><h3>Wholesale Product Listings</h3><p>Publish product specifications, pricing, minimum order quantities, origin and product photos.</p></article><article class="feature-card"><div class="feature-icon">✉</div><h3>Buyer Communication</h3><p>Keep buyer conversations and order activity organised in your supplier workspace.</p></article></div></div></section><section class="section" id="how" style="background:#edf1f5"><div class="container"><div class="section-head"><div><div class="kicker">Get started</div><h2>Start selling in four steps</h2><p>Set up your supplier presence and prepare your wholesale catalogue.</p></div></div><div class="steps"><div class="step"><b>1</b><h3>Create supplier account</h3><p>Register with your business and contact details.</p></div><div class="step"><b>2</b><h3>Complete company profile</h3><p>Add your company introduction and location.</p></div><div class="step"><b>3</b><h3>Publish products</h3><p>Add wholesale pricing, MOQ and product images.</p></div><div class="step"><b>4</b><h3>Manage trade activity</h3><p>Track inquiries, orders and product status.</p></div></div></div></section><section class="section"><div class="container"><div class="cta"><div><h2>Ready to join the MSUKASHA supplier network?</h2><p>Create your supplier account and set up your international business profile.</p></div><a class="btn btn-primary" href="register.html">Join MSUKASHA →</a></div></div></section>` +
    footer();
}
function initRegister() {
  const form = $("#registerForm");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("#formMessage");
    msg.classList.remove("show");
    const d = Object.fromEntries(new FormData(form).entries());
    try {
      await MSU.sellerRegister(d);
      location.href = "dashboard.html";
    } catch (err) {
      showMessage(msg, err.message);
    }
  });
}
function initLogin() {
  const form = $("#loginForm");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("#formMessage");
    msg.classList.remove("show");
    const d = Object.fromEntries(new FormData(form).entries());
    try {
      await MSU.sellerLogin(d.email, d.password);
      location.href = "dashboard.html";
    } catch (err) {
      showMessage(msg, err.message);
    }
  });
}
async function initDashboard() {
  const u = MSU.requireSeller();
  if (!u) return;
  dashFrame(
    "dashboard.html",
    "Supplier overview",
    "Your international business at a glance.",
    `<div class="notice">Your supplier workspace is ready. Complete your company profile and add wholesale products to build your digital store. Product listings may require moderation before appearing publicly.</div><div class="stats-grid"><div class="stat-card"><div class="stat-top">Active products <span>□</span></div><strong id="statProducts">—</strong><small>Products in your catalogue</small></div><div class="stat-card"><div class="stat-top">Orders <span>▤</span></div><strong id="statOrders">—</strong><small>Trade orders received</small></div><div class="stat-card"><div class="stat-top">Pending orders <span>◷</span></div><strong id="statPending">—</strong><small>Need your attention</small></div><div class="stat-card"><div class="stat-top">Revenue <span>$</span></div><strong id="statRevenue">—</strong><small>Non-cancelled order value</small></div></div><div class="panel"><div class="panel-head"><div><h2>Quick actions</h2><p>Keep your supplier account up to date.</p></div></div><div class="toolbar"><a class="btn btn-primary" href="add-product.html">＋ Add a product</a><a class="btn btn-outline" href="company-profile.html">Edit company profile</a><a class="btn btn-outline" href="products.html">Manage catalogue</a></div></div><div class="panel"><div class="panel-head"><div><h2>Recent products</h2><p>Your latest wholesale listings.</p></div><a class="btn btn-outline btn-sm" href="products.html">View all</a></div><div id="recentProducts" class="empty">Loading your products…</div></div>`,
  );
  try {
    const [s, p] = await Promise.all([
      MSU.request("/api/seller/stats"),
      MSU.request("/api/products/my"),
    ]);
    const x = s.stats || {};
    $("#statProducts").textContent = x.products ?? 0;
    $("#statOrders").textContent = x.orders ?? 0;
    $("#statPending").textContent = x.pendingOrders ?? 0;
    $("#statRevenue").textContent = money(x.revenue);
    const rows = (p.products || []).slice(0, 5);
    $("#recentProducts").innerHTML = rows.length
      ? `<div class="table-wrap"><table><thead><tr><th>Product</th><th>Price</th><th>MOQ</th><th>Review</th></tr></thead><tbody>${rows.map((v) => `<tr><td>${esc(v.name)}</td><td>${money(v.price)} / ${esc(v.unit || "unit")}</td><td>${esc(v.moq || 1)}</td><td><span class="status ${esc(v.moderationStatus || "pending")}">${esc(v.moderationStatus || "pending")}</span></td></tr>`).join("")}</tbody></table></div>`
      : `<div class="empty"><b>No products yet</b>Add your first wholesale product to start building your catalogue.</div>`;
  } catch (e) {
    $("#recentProducts").textContent = e.message;
  }
}
async function initProducts() {
  if (!MSU.requireSeller()) return;
  dashFrame(
    "products.html",
    "My products",
    "Manage your international wholesale catalogue.",
    `<div class="panel"><div class="panel-head"><div><h2>Product catalogue</h2><p>Only B2B wholesale listings belong in this supplier portal.</p></div><a class="btn btn-primary btn-sm" href="add-product.html">＋ Add product</a></div><div id="productsTable" class="empty">Loading products…</div></div>`,
  );
  try {
    const d = await MSU.request("/api/products/my");
    const arr = d.products || [];
    $("#productsTable").innerHTML = arr.length
      ? `<div class="table-wrap"><table><thead><tr><th>Product</th><th>Wholesale price</th><th>MOQ</th><th>Stock</th><th>Moderation</th><th>Status</th></tr></thead><tbody>${arr.map((p) => `<tr><td><b>${esc(p.name)}</b><br><small>${esc(p.cat || "Uncategorised")}</small></td><td>${money(p.price)} / ${esc(p.unit || "unit")}</td><td>${esc(p.moq || 1)}</td><td>${esc(p.stock || 0)}</td><td><span class="status ${esc(p.moderationStatus || "pending")}">${esc(p.moderationStatus || "pending")}</span></td><td><span class="status ${esc(p.status || "active")}">${esc(p.status || "active")}</span></td></tr>`).join("")}</tbody></table></div>`
      : `<div class="empty"><b>Your catalogue is empty</b>Add your first product to get started.</div>`;
  } catch (e) {
    $("#productsTable").textContent = e.message;
  }
}
async function initAddProduct() {
  if (!MSU.requireSeller()) return;
  dashFrame(
    "add-product.html",
    "Add a wholesale product",
    "Provide clear trade details for international buyers.",
    `<div class="panel product-form"><form id="productForm"><div class="form-grid"><div class="field full"><label>Product name *</label><input name="name" required maxlength="200" placeholder="e.g. Premium Cotton Yarn"></div><div class="field"><label>Category</label><input name="cat" placeholder="Textiles"></div><div class="field"><label>Brand</label><input name="brand" placeholder="Brand name"></div><div class="field"><label>Wholesale price (USD) *</label><input name="price" type="number" min="0" step="0.01" required></div><div class="field"><label>Price unit</label><select name="unit"><option value="pc">Per piece</option><option value="kg">Per kg</option><option value="ton">Per ton</option><option value="set">Per set</option><option value="box">Per box</option><option value="meter">Per meter</option></select></div><div class="field"><label>Minimum order quantity (MOQ) *</label><input name="moq" type="number" min="1" value="1" required></div><div class="field"><label>Available stock</label><input name="stock" type="number" min="0" value="0"></div><div class="field"><label>Country of origin</label><input name="originCountry" placeholder="Pakistan"></div><div class="field"><label>Supply location</label><input name="location" placeholder="City, Country"></div><div class="field full"><label>Short summary</label><input name="short" maxlength="100" placeholder="Brief product summary"></div><div class="field full"><label>Product description</label><textarea name="description" maxlength="5000" placeholder="Specifications, materials, packaging, capacity, certifications…"></textarea></div><div class="field full"><label>Product photo (JPG, PNG or WebP, max 2 MB)</label><input name="productPhoto" type="file" accept="image/jpeg,image/png,image/webp"><span class="hint">Upload a clear photo of the wholesale product.</span></div><div class="field full"><label>Product image URL (optional)</label><input name="img" type="url" placeholder="https://example.com/product.jpg"></div><div class="field full"><label>Product / catalogue link (optional)</label><input name="sourceUrl" type="url" placeholder="https://your-company.com/product"></div></div><div id="formMessage" class="form-message"></div><button class="btn btn-primary" type="submit">Submit product for review →</button></form></div>`,
  );
  $("#productForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const photo = fd.get("productPhoto");
    const d = Object.fromEntries(fd.entries());
    delete d.productPhoto;
    d.type = "b2b";
    d.price = Number(d.price);
    d.moq = Number(d.moq);
    d.stock = Number(d.stock);
    try {
      const created = await MSU.request("/api/products", {
        method: "POST",
        body: JSON.stringify(d),
      });
      const product = created.product;
      if (photo && photo.size) {
        if (photo.size > 2 * 1024 * 1024)
          throw new Error("Product photo must be 2 MB or smaller.");
        await MSU.request(`/api/products/${product.id}/image`, {
          method: "PUT",
          headers: { "Content-Type": photo.type },
          body: photo,
        });
      }
      location.href = "products.html";
    } catch (err) {
      showMessage($("#formMessage"), err.message);
    }
  });
}
async function initInquiries() {
  if (!MSU.requireSeller()) return;
  dashFrame(
    "inquiries.html",
    "Buyer inquiries",
    "Review conversations with buyers and trade partners.",
    `<div class="panel"><div class="panel-head"><div><h2>Inbox</h2><p>Open a conversation to read and reply.</p></div></div><div id="inbox" class="empty">Loading conversations…</div></div><div class="panel" id="conversationPanel" style="display:none"><div class="panel-head"><div><h2 id="conversationTitle">Conversation</h2><p>Buyer communication</p></div></div><div id="threadMessages" style="display:grid;gap:10px;margin-bottom:16px"></div><form id="replyForm"><div class="field"><label>Your reply</label><textarea name="text" required maxlength="2000" placeholder="Write a message…"></textarea></div><button class="btn btn-primary">Send reply</button></form></div>`,
  );
  let active = null;
  let participant = null;
  try {
    const d = await MSU.request("/api/messages");
    const rows = d.conversations || [];
    $("#inbox").innerHTML = rows.length
      ? `<div class="table-wrap"><table><thead><tr><th>Contact</th><th>Last message</th><th>Updated</th><th></th></tr></thead><tbody>${rows.map((c, i) => `<tr><td><b>${esc(c.participant?.name || "Buyer")}</b></td><td>${esc(c.lastMessage?.text || "")}</td><td>${c.lastMessage?.createdAt ? new Date(c.lastMessage.createdAt).toLocaleString() : "—"}</td><td><button class="btn btn-outline btn-sm" data-conversation="${esc(c.conversationId)}" data-participant="${esc(c.participant?.id || "")}" data-name="${esc(c.participant?.name || "Buyer")}">Open</button></td></tr>`).join("")}</tbody></table></div>`
      : `<div class="empty"><b>No inquiries yet</b>Buyer conversations will appear here when buyers contact you through the platform.</div>`;
    $("#inbox")
      .querySelectorAll("[data-conversation]")
      .forEach((btn) =>
        btn.addEventListener("click", async () => {
          active = btn.dataset.conversation;
          participant = btn.dataset.participant;
          $("#conversationTitle").textContent = btn.dataset.name;
          $("#conversationPanel").style.display = "block";
          $("#threadMessages").innerHTML = "Loading…";
          try {
            const t = await MSU.request(
              "/api/messages/" + encodeURIComponent(active),
            );
            const me = MSU.currentUser()?.id || MSU.currentUser()?.uid;
            $("#threadMessages").innerHTML =
              (t.messages || [])
                .map(
                  (m) =>
                    `<div style="padding:12px 14px;border-radius:12px;background:${String(m.sender) === String(me) ? "#fff0e6" : "#f1f4f7"};max-width:85%;${String(m.sender) === String(me) ? "margin-left:auto" : ""}"><div>${esc(m.text)}</div><small style="color:#788596">${m.createdAt ? new Date(m.createdAt).toLocaleString() : ""}</small></div>`,
                )
                .join("") || "No messages in this conversation.";
            $("#conversationPanel").scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          } catch (err) {
            $("#threadMessages").textContent = err.message;
          }
        }),
      );
    $("#replyForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!active || !participant) return;
      const textValue = new FormData(e.currentTarget).get("text");
      try {
        await MSU.request("/api/messages", {
          method: "POST",
          body: JSON.stringify({
            receiverId: participant,
            conversationId: active,
            text: textValue,
          }),
        });
        e.currentTarget.reset();
        const t = await MSU.request(
          "/api/messages/" + encodeURIComponent(active),
        );
        $("#threadMessages").innerHTML = (t.messages || [])
          .map(
            (m) =>
              `<div style="padding:12px 14px;border-radius:12px;background:#f1f4f7;max-width:85%"><div>${esc(m.text)}</div><small style="color:#788596">${m.createdAt ? new Date(m.createdAt).toLocaleString() : ""}</small></div>`,
          )
          .join("");
      } catch (err) {
        alert(err.message);
      }
    });
  } catch (e) {
    $("#inbox").textContent = e.message;
  }
}
async function initOrders() {
  if (!MSU.requireSeller()) return;
  dashFrame(
    "orders.html",
    "Trade orders",
    "Track and update orders containing your products.",
    `<div class="panel"><div class="panel-head"><div><h2>Orders</h2><p>Order line items assigned to your supplier account.</p></div></div><div id="ordersTable" class="empty">Loading orders…</div></div>`,
  );
  try {
    const d = await MSU.request("/api/orders/seller");
    const rows = d.orders || [];
    $("#ordersTable").innerHTML = rows.length
      ? `<div class="table-wrap"><table><thead><tr><th>Order</th><th>Products</th><th>Order value</th><th>Status</th><th>Placed</th></tr></thead><tbody>${rows.map((o) => `<tr><td><b>${esc(o.orderNumber || o.id || "Order")}</b></td><td>${(o.items || []).map((i) => esc(i.name) + " × " + esc(i.qty)).join("<br>")}</td><td>${money(o.total)}</td><td><span class="status ${esc(o.status || "pending")}">${esc(o.status || "pending")}</span></td><td>${o.createdAt ? new Date(o.createdAt).toLocaleDateString() : "—"}</td></tr>`).join("")}</tbody></table></div>`
      : `<div class="empty"><b>No trade orders yet</b>Orders containing your products will be listed here.</div>`;
  } catch (e) {
    $("#ordersTable").textContent = e.message;
  }
}
async function initProfile() {
  const u = MSU.requireSeller();
  if (!u) return;
  dashFrame(
    "company-profile.html",
    "Company profile",
    "Manage the information buyers see about your business.",
    `<div class="panel"><form id="profileForm"><div class="profile-grid"><div class="field"><label>Contact name</label><input name="name" value="${esc(u.name || "")}" required></div><div class="field"><label>Company name</label><input name="companyName" value="${esc(u.companyName || "")}" required></div><div class="field"><label>Business email</label><input value="${esc(u.email || "")}" disabled></div><div class="field"><label>Phone / WhatsApp</label><input name="phone" value="${esc(u.phone || "")}"></div><div class="field"><label>City</label><input name="city" value="${esc(u.city || "")}"></div><div class="field"><label>Country</label><input name="country" value="${esc(u.country || "")}"></div><div class="field"><label>Business address</label><input name="address" value="${esc(u.profile?.address || "")}"></div><div class="field full"><label>Company introduction</label><textarea name="about">${esc(u.profile?.about || "")}</textarea></div></div><div id="formMessage" class="form-message"></div><button class="btn btn-primary">Save company profile</button></form></div>`,
  );
  $("#profileForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const r = await MSU.request("/api/profile", {
        method: "PUT",
        body: JSON.stringify({
          name: d.name,
          companyName: d.companyName,
          phone: d.phone,
          city: d.city,
          country: d.country,
          profile: { about: d.about, address: d.address },
        }),
      });
      localStorage.setItem("msukasha_user", JSON.stringify(r.user));
      showMessage($("#formMessage"), "Company profile saved successfully.");
    } catch (err) {
      showMessage($("#formMessage"), err.message);
    }
  });
}
async function initSettings() {
  if (!MSU.requireSeller()) return;
  dashFrame(
    "settings.html",
    "Account settings",
    "Manage your supplier portal access.",
    `<div class="panel" style="max-width:650px"><h2 style="margin-top:0">Change password</h2><form id="passwordForm"><div class="field"><label>Current password</label><input name="currentPassword" type="password" required></div><div class="field"><label>New password</label><input name="newPassword" type="password" minlength="8" required></div><div id="formMessage" class="form-message"></div><button class="btn btn-primary">Update password</button></form></div>`,
  );
  $("#passwordForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      await MSU.request("/api/password", {
        method: "PUT",
        body: JSON.stringify(d),
      });
      showMessage($("#formMessage"), "Password updated.");
    } catch (err) {
      showMessage($("#formMessage"), err.message);
    }
  });
}
document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  (
    ({
      home: renderHome,
      register: initRegister,
      login: initLogin,
      dashboard: initDashboard,
      products: initProducts,
      "add-product": initAddProduct,
      inquiries: initInquiries,
      orders: initOrders,
      "company-profile": initProfile,
      settings: initSettings,
    })[page] || (() => {})
  )();
});
