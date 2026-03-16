# 🥐 Pastry Shop — Full Stack Template (PostgreSQL)

Node.js + Express + PostgreSQL backend with online ordering, Stripe payments,
email notifications, and an admin dashboard.

---

## Stack
- **Frontend**: HTML / CSS / JS
- **Backend**: Node.js + Express
- **Database**: PostgreSQL (via `pg`)
- **Payments**: Stripe Checkout
- **Email**: Nodemailer (Gmail SMTP)
- **Hosting**: Render.com (Web Service + managed Postgres)

---

## Local Development

### Prerequisites
- Node.js 18+
- A local PostgreSQL instance (or use a free Render Postgres and connect remotely)

### Setup
```bash
npm install
cp .env.example .env       # fill in your values
npm run dev                # → http://localhost:3000
```

The app runs `CREATE TABLE IF NOT EXISTS` on startup — no manual migrations needed.

### Local Postgres (if you don't have it)
```bash
# macOS
brew install postgresql@16
brew services start postgresql@16
createdb pastryshop

# Ubuntu / WSL
sudo apt install postgresql
sudo service postgresql start
sudo -u postgres createdb pastryshop
```
Then set `DATABASE_URL=postgresql://postgres@localhost:5432/pastryshop` in `.env`.

---

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | Postgres connection string |
| `SESSION_SECRET` | Random string for session signing |
| `ADMIN_USERNAME` | Dashboard login username |
| `ADMIN_PASSWORD` | Dashboard login password |
| `STRIPE_SECRET_KEY` | From Stripe dashboard |
| `STRIPE_PUBLISHABLE_KEY` | From Stripe dashboard |
| `STRIPE_WEBHOOK_SECRET` | From `stripe listen` or Stripe dashboard |
| `EMAIL_HOST` | SMTP host (e.g. smtp.gmail.com) |
| `EMAIL_PORT` | 587 for TLS |
| `EMAIL_USER` | Your email address |
| `EMAIL_PASS` | Gmail App Password |
| `EMAIL_TO` | Where order notifications go |
| `EMAIL_FROM` | From display name + address |
| `BASE_URL` | Your public URL (for Stripe redirects) |

---

## Stripe Webhook (local)
```bash
npm install -g stripe
stripe login
stripe listen --forward-to localhost:3000/api/webhook
# Paste the whsec_... secret into .env as STRIPE_WEBHOOK_SECRET
```
Test card: `4242 4242 4242 4242`, any future date, any CVC.

---

## Deploy to Render

1. Push to GitHub (`.env` is gitignored)
2. Render dashboard → **New → Web Service** → connect repo
   - Build: `npm install`
   - Start: `node server.js`
3. Render dashboard → **New → PostgreSQL** → name it `pastry-shop-db`
   - Copy the **Internal Database URL** → add as `DATABASE_URL` env var on the web service
4. Add all other env vars in the web service's Environment tab
5. Set `BASE_URL` to your live Render URL
6. Add Stripe webhook in Stripe dashboard → `https://yourapp.onrender.com/api/webhook`

The `render.yaml` file automates steps 2–3 if you use Render's Blueprint feature.

---

## Admin Dashboard
Visit `/admin` and log in with your `ADMIN_USERNAME` / `ADMIN_PASSWORD`.

---

## Customize the Menu
Edit `public/js/products-data.js` — changes apply to both the storefront and server-side price validation automatically.
