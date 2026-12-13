# MSUKASHA — connecting the frontend to your real backend

The frontend was built WITHOUT access to your existing Express/MongoDB code, so no backend endpoint was assumed to exist.
Every data call goes through one function, `API.call(name, params)` (`js/api.js`), and every name maps to a route in `js/config.js → endpoints`.

## Go live
1. Open `js/config.js`, set `mode: 'live'` and `apiBase` (e.g. `/api`).
2. For each name in `endpoints`, point it to your REAL route, or leave it and build the route below.
   Names with no route return a clear "not available on the backend yet" error instead of failing silently.
3. Auth: login/register must return `{ user:{id,name,role,email,phone,market,storeName}, token }`. The token is sent as `Authorization: Bearer <token>`.

## Rules the BACKEND must enforce (the demo layer in api.js is the reference implementation)
- **Inquiries**: client sends only `productId` (+ optional `adId`). Backend loads the product and sets `sellerId` from it. Reject unlinked inquiries, non-approved products, own-product inquiries. Customer and seller only see their own inquiries. Admin has NO inquiry access.
- **Products**: new listings are `pending`; only admin may approve/reject/suspend. Public list returns `approved` only.
- **Ads**: ad requires `productId` owned by the seller and approved; creates a separate `ad` payment record. Admin approval allowed only when payment `success`. On approval set `startsAt/endsAt`; expire automatically (cron or on-read). Suspended products deactivate their ads.
- **Payments**: separate records with `kind: order | ad | refund` and `market: PK | INTL` (PKR / USD). Server recalculates prices from DB (never trust client prices) and stores the exchange rate used.
  - Bank/JazzCash/Easypaisa/wire: customer reference -> `pending`; only an admin (verified against statement) or provider webhook sets `success`.
  - Card: backend creates a hosted-checkout session with the real provider and returns `{url}`; the provider's SIGNED WEBHOOK sets success/failed. No card data ever touches this site or MongoDB.
  - COD: pending until seller marks delivered. Not allowed for B2B.
  - `payments.setMethod` and `payments.demoGatewayResult` exist only in demo mode; do not implement the latter in production.
- Keep gateway keys in Vercel environment variables only.

## Endpoints probably missing in your backend (verify against your repo)
Inquiries + messages + read/unread, notifications, ads + packages + admin review, orders + payments (PK/INTL), reports, settings (exchange rate, enabled methods), categories admin, featured sellers, newsletter. Add MongoDB collections: inquiries, messages, notifications, ads, adpackages, payments, orders, reports, settings (additive only; do not alter existing collections).

## Demo mode
`mode:'demo'` stores everything in the browser (localStorage) so all flows can be tested. Logins: admin@msukasha.com/admin123, seller1@demo.com/seller123, customer@demo.com/customer123, buyer@demo.com/buyer123. Demo passwords are plain text locally by design — never use demo mode in production. Footer "Demo mode" link resets data.

## Deploy on Vercel
Static files work as-is (put them in the project's public/root folder). Rename conflicts carefully with your existing `index.html`/`style.css`/`main.js`/`api.js` — this build uses `js/` and `css/` subfolders to avoid overwriting.
