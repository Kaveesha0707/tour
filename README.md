# ceylon-explore-guide-frontend

Next.js front-end for [ceylonexploreguide.com](https://ceylonexploreguide.com). WordPress + WooCommerce stays as the backend;
this app reads tours from the WooCommerce Store API (read-only). See `CLAUDE.md` for the full plan and rules.

## Run it on your computer

Needs Node.js (LTS) from nodejs.org.

1. Copy `.env.example` to `.env.local` (it holds the WordPress address).
2. Install packages (first time only): `npm install`
3. Start the preview: `npm run dev`
4. Open http://localhost:3000
