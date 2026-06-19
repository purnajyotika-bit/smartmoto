# AGENTS.md — AutoParts Pro Architecture Guide

## Project Overview

AI-powered automotive parts marketplace built on TanStack Start + Netlify. The stack uses file-based routing, Netlify Functions for API and AI calls, and Netlify Database (Postgres) for all persistence.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start (React 19, TypeScript) |
| Styling | Tailwind CSS v4 (dark theme, orange accent) |
| Database | Netlify Database (Postgres) via Drizzle ORM @beta |
| AI | Anthropic Claude (claude-sonnet-4-6) via Netlify AI Gateway |
| Functions | Netlify Functions (.mts files) |
| Build | Vite + @netlify/vite-plugin-tanstack-start |

## Directory Structure

```
src/
  routes/              # TanStack file-based routes (auto-generates routeTree.gen.ts)
    __root.tsx          # Root layout with Navbar + Footer
    index.tsx           # Homepage — hero, AI features, categories, featured products
    products.tsx        # Product listing with search + category filters
    products.$productId.tsx  # Product detail with inline VIN checker
    ai-mechanic.tsx     # AI mechanic chatbot (calls /api/ai/mechanic)
    part-finder.tsx     # Image upload → AI vision analysis
    vin-check.tsx       # VIN decoder + part compatibility check
    maintenance.tsx     # Predictive maintenance form + results
    dashboard.tsx       # Analytics + AI insights dashboard
    cart.tsx            # Shopping cart (session-based)
    checkout/           # Stripe success/cancel pages
  components/
    Navbar.tsx          # Sticky navigation with mobile menu
    BuyButton.tsx       # Stripe checkout button (from template)
  data/
    products.ts         # Legacy static data (not used; DB is source of truth)
  lib/
    stripe.ts           # Stripe server functions
  styles.css            # Global styles + Tailwind v4 + custom CSS classes
  router.tsx            # Router setup (routeTree auto-imported)

db/
  schema.ts            # Drizzle ORM table definitions (source of truth)
  index.ts             # Drizzle client: drizzle({ schema }) — zero config

netlify/
  functions/           # Netlify serverless API endpoints
    products.mts        # GET /api/products — search, category, featured, pagination
    categories.mts      # GET /api/categories
    cart.mts            # GET/POST/DELETE /api/cart — session-based
    recommendations.mts # GET /api/recommendations — by category/productId
    analytics.mts       # GET /api/analytics — stats, 7-day forecast, top products
    seed.mts            # POST /api/seed — populate sample data (secret: "seed-autoparts-2024")
    ai-mechanic.mts     # POST /api/ai/mechanic — Claude chatbot with session history
    ai-analyze-image.mts # POST /api/ai/analyze-image — vision AI (vehicle/part/damage)
    ai-vin-check.mts    # POST /api/ai/vin-check — VIN decode + compatibility
    ai-maintenance.mts  # POST /api/ai/maintenance — predictive maintenance forecast
  database/
    migrations/         # Auto-generated SQL migrations (never edit manually)
```

## Key Architectural Decisions

### AI via Netlify AI Gateway
All AI calls use `new Anthropic()` with zero-config — Netlify injects `ANTHROPIC_API_KEY` automatically. Model: `claude-sonnet-4-6`. AI responses return JSON — extract with `text.match(/\{[\s\S]*\}/)` then `JSON.parse`.

### Database
- All schema changes: edit `db/schema.ts` → run `npx drizzle-kit generate`
- Never run DDL directly; never edit migration SQL files
- Migrations auto-applied by Netlify on deploy
- Cart identity: `x-session-id` header or `sessionId` query param (no auth)

### Routing
TanStack Router with file-based routes. Flat file style: `products.$productId.tsx` → `/products/:productId`. Do NOT mix directory style (`products/$productId.tsx`) with flat style for the same parent.

### Dark Theme
Slate-950 background, slate-100 text, orange-500 primary accent. Custom CSS classes: `.gradient-text`, `.ai-badge`, `.skeleton`, `.chat-bubble-user`, `.chat-bubble-ai`, `.card-hover`.

### API Conventions
- Functions: `.mts` files with named `config` export specifying `path`
- All JSON responses: `Response.json(data)`
- Session: `req.headers.get("x-session-id") || url.searchParams.get("sessionId")`
- AI imports: `../../db/index.js` (`.js` extension required for ESM)

## Sample Data

Hit `POST /api/seed` with `{"secret":"seed-autoparts-2024"}` to populate 10 categories and 12 products. The homepage also has a "Load Sample Products" button.

## Adding New AI Features

1. Create `netlify/functions/ai-[name].mts` with `path: "/api/ai/[name]"`
2. Use `new Anthropic()` and `model: "claude-sonnet-4-6"`
3. Prompt should request JSON output; parse with regex match
4. Save results to `ai_analysis_results` table for analytics
5. Add route `src/routes/[feature].tsx` and link from Navbar + homepage

## Database Schema Tables

- `categories` — product categories with icon + description
- `products` — full catalog with jsonb fields: specifications, compatibleVehicles, tags
- `cart_items` — session-based cart (no user accounts)
- `orders` — order records
- `chat_messages` — AI mechanic conversation history by sessionId
- `ai_analysis_results` — all AI analysis outputs (image, VIN, maintenance)
- `vin_lookups` — cached VIN decode results
- `reviews` — product reviews with sentiment field
- `wishlist_items` — session-based wishlist
- `vehicles` — vehicle reference data
