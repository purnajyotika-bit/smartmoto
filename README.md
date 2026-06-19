# AutoParts Pro — AI-Powered Automotive Parts Marketplace

An AI-driven automotive e-commerce platform for cars, bikes, trucks, EVs, and commercial vehicles. Combines e-commerce with predictive analytics, computer vision, and intelligent customer support.

## Key Features

- **AI Mechanic Chat** — 24/7 Claude AI chatbot for vehicle diagnosis, parts recommendations, and repair estimates
- **AI Part Finder** — Upload vehicle/part photos; AI identifies make, model, damages, and recommends parts
- **VIN Compatibility Checker** — Decode any VIN and verify part compatibility with confidence scoring
- **Predictive Maintenance** — AI analyzes vehicle age, mileage, and history to forecast maintenance needs
- **Product Catalog** — 50,000+ parts for cars, bikes, trucks, EVs with smart filtering
- **Cart & Checkout** — Full shopping cart with Stripe integration
- **Analytics Dashboard** — AI-powered sales forecasting, inventory insights, and market trends

## Tech Stack

- **Framework**: TanStack Start (React, TypeScript)
- **Styling**: Tailwind CSS v4
- **Database**: Netlify Database (PostgreSQL via Drizzle ORM)
- **AI**: Anthropic Claude (claude-sonnet-4-6) via Netlify AI Gateway
- **Backend**: Netlify Functions (serverless)
- **Build**: Vite + Netlify

## Running Locally

```bash
npm install
netlify dev
```

The app runs at `http://localhost:8888`. Netlify AI Gateway credentials are injected automatically.

### Loading Sample Data

After starting the dev server, visit the homepage and click **"Load Sample Products"** or call:

```bash
curl -X POST http://localhost:8888/api/seed \
  -H "Content-Type: application/json" \
  -d '{"secret":"seed-autoparts-2024"}'
```

## Environment Variables

No manual configuration needed for AI features — Netlify AI Gateway injects `ANTHROPIC_API_KEY` automatically on deploy.

For Stripe (optional):
- `STRIPE_SECRET_KEY` — Stripe secret key for checkout
- `SITE_URL` — Your site URL for redirect after payment
