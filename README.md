# Ember & Crust

A responsive pizza ordering and restaurant operations app built with React, Vite, Express, MongoDB/Mongoose and Socket.IO.

## Run locally

1. Install Node.js 20+.
2. Run `npm install` from the project folder.
3. Copy `.env.example` to `.env` and set a long, private `JWT_SECRET` and an `ADMIN_PASSWORD`.
4. Run `npm run dev`. Vite serves the site at `http://localhost:5173`; the API listens on `http://localhost:5000`.

MongoDB is optional for a visual/local demo. Without `MONGODB_URI`, the API runs in memory mode; data disappears when the server restarts. The demo admin login in this mode is `admin@emberandcrust.test` / `Test@12345`. Change these values in `.env` before sharing or deploying. With MongoDB enabled, create a team admin using the `Admin` model or a one-off seed script; customer registration never creates admins.

## Optional integrations

- **MongoDB:** Set `MONGODB_URI`. Customer accounts, products, orders, inventory and expiring email tokens use Mongoose models.
- **Email:** Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, and `ADMIN_NOTIFICATION_EMAIL`. Verification links and order/low-stock emails are sent only when SMTP is configured. The forgot-password request is intentionally generic to avoid exposing whether an account exists.
- **Razorpay:** Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`. `/api/payments/create-order` creates a server-side Razorpay order and `/api/payments/verify` checks the HMAC signature. Never put the secret in Vite variables. When both keys are configured, checkout opens Razorpay Checkout, creates the payment order on the server, verifies the HMAC signature and fetches the payment status before saving a paid order. The server also recalculates each menu and custom pizza price, tax, and delivery from the cart. Without keys, the site labels checkout as local demo pay-on-delivery.
- **Real-time orders:** Socket.IO emits `order:created` and `order:status` events. The customer tracking page and admin order queue listen for live order events; kitchen status changes are broadcast over Socket.IO.
- **Inventory:** The demo seeds ingredient stock in portions. Each menu recipe and custom pizza checks its required ingredients before checkout and deducts them when an order is accepted. MongoDB stock deduction and order creation use a transaction; MongoDB must run as a replica set (Atlas does this by default). If a paid order cannot be safely saved after payment capture, the server requests a full Razorpay refund.
- **Coupons:** Checkout accepts `FIRE10` (10% off, up to ₹150, on ₹500+) and `FIRST50` (₹50 off on ₹299+). The server validates eligibility and recalculates tax, delivery and final total.

## Main routes

Customer: `/`, `/menu`, `/pizza-builder`, `/cart`, `/checkout`, `/login`, `/register`, `/forgot-password`, `/dashboard`, `/my-orders`, `/track-order/:id`.

Restaurant team: `/admin/login`, `/admin/dashboard` (sidebar sections are within the admin shell).

## Notes for deployment

Serve the Vite build and Express API behind HTTPS, set a unique `JWT_SECRET`, replace demo admin credentials, configure a MongoDB replica set and SMTP, restrict `CLIENT_ORIGIN`, and configure Razorpay test credentials before enabling online payment. The six starter pizzas are sample catalog entries in the frontend; products added in Menu Management are stored through the admin API and appear on the customer menu. Update the starter recipes and portion quantities to match the restaurant before using the seeded inventory as real stock. Paid order creation is blocked on the direct COD endpoint whenever Razorpay keys are configured.

### Vercel

The root `api/backend.js` function and `vercel.json` rewrite route all Vercel `/api/*` requests to the Express API, including nested routes such as `/api/auth/login`. Deploy this repository from its root with the Vite framework preset, build command `npm run build`, and output directory `dist`. Set `MONGODB_URI` and a private `JWT_SECRET` in the Vercel project environment before using customer accounts; serverless memory storage does not persist reliably between requests. Redeploy after changing environment variables.
