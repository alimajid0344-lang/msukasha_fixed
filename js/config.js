/* MSUKASHA frontend configuration.
 * mode: 'demo'  -> everything runs in the browser (localStorage) so the UI is fully testable.
 *       'live'  -> every API.call(name) is sent to your backend using the ENDPOINTS map below.
 * Adjust ENDPOINTS to match your REAL Express routes. Names not present in your backend are
 * listed in BACKEND_NEEDS.md. NEVER put secrets / gateway keys in this file. */
window.MSUKASHA_CONFIG = {
  API_BASE: "http://localhost:5000/api",
  BRAND: "MSUKASHA"}:
  siteName: 'SELLERMSUKASHA',
  slogan: 'Buy & Sell Easily on MSUKASHA',
  defaultUsdToPkr: 280,
  endpoints: {
    // name: [METHOD, path]  (":id" is replaced from params.id)
    'auth.register':   ['POST', '/auth/register'],
    'auth.login':      ['POST', '/auth/login'],
    'auth.me':         ['GET',  '/auth/me'],
    'products.list':   ['GET',  '/products'],
    'products.get':    ['GET',  '/products/:id'],
    'products.mine':   ['GET',  '/products/mine'],
    'products.create': ['POST', '/products'],
    'products.review': ['POST', '/admin/products/:id/review'],
    'products.pending':['GET',  '/admin/products/pending'],
    'categories.list': ['GET',  '/categories'],
    'categories.save': ['POST', '/admin/categories'],
    'sellers.featured':['GET',  '/sellers/featured'],
    'inquiries.create':['POST', '/inquiries'],
    'inquiries.list':  ['GET',  '/inquiries'],
    'inquiries.get':   ['GET',  '/inquiries/:id'],
    'inquiries.reply': ['POST', '/inquiries/:id/messages'],
    'inquiries.status':['PATCH','/inquiries/:id/status'],
    'notifications.list':['GET','/notifications'],
    'notifications.read':['POST','/notifications/read'],
    'ads.packages':    ['GET',  '/ads/packages'],
    'packages.save':   ['POST', '/admin/ads/packages'],
    'ads.create':      ['POST', '/ads'],
    'ads.mine':        ['GET',  '/ads/mine'],
    'ads.active':      ['GET',  '/ads/active'],
    'ads.click':       ['POST', '/ads/:id/click'],
    'ads.pending':     ['GET',  '/admin/ads'],
    'ads.review':      ['POST', '/admin/ads/:id/review'],
    'orders.create':   ['POST', '/orders'],
    'orders.list':     ['GET',  '/orders'],
    'orders.deliver':  ['POST', '/orders/:id/deliver'],
    'orders.cancel':   ['POST', '/orders/:id/cancel'],
    'payments.list':   ['GET',  '/payments'],
    'payments.submit': ['POST', '/payments/:id/submit'],
    'payments.confirm':['POST', '/admin/payments/:id/confirm'],
    'payments.fail':   ['POST', '/admin/payments/:id/fail'],
    'payments.refund': ['POST', '/admin/payments/:id/refund'],
    'payments.gatewayStart':['POST','/payments/:id/gateway-session'],
    'reports.create':  ['POST', '/reports'],
    'reports.list':    ['GET',  '/admin/reports'],
    'reports.resolve': ['POST', '/admin/reports/:id/resolve'],
    'admin.stats':     ['GET',  '/admin/stats'],
    'settings.get':    ['GET',  '/settings'],
    'settings.save':   ['POST', '/admin/settings'],
    'newsletter.subscribe':['POST','/newsletter']
  }
};
