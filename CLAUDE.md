# Ceylon Explore Guide – Next.js front-end

## What this project is
A new Next.js front-end for https://ceylonexploreguide.com (Sri Lanka tours, safaris and day trips for foreign travellers).
The live site is WordPress + WooCommerce. We are building a **headless** front-end: WordPress stays as the backend,
Next.js renders the pages. The live site must keep running untouched until launch (target: May 2027, low season).

## Architecture (do not change without asking)
- Front-end: Next.js (App Router) + TypeScript + Tailwind CSS, hosted on Vercel.
- Backend: existing WordPress on Namecheap shared hosting.
  - Today it lives at https://ceylonexploreguide.com ; at launch it moves to `cms.ceylonexploreguide.com`.
- Data comes from:
  - WooCommerce Store API: `/wp-json/wc/store/v1/products`, `/wp-json/wc/store/v1/cart` (prices are in USD by default).
  - WordPress REST API: `/wp-json/wp/v2/posts`, `/wp-json/wp/v2/pages`, `/wp-json/wp/v2/media`.
- Phase 1: checkout and payment stay on WordPress (WooCommerce checkout + PayHere plugin, "Hold on Card").
  "Book now" adds the booking to the WooCommerce cart and sends the visitor to the WordPress checkout.
- Bookings use the ova-brw (BRW) plugin. Custom PHP lives in the mu-plugin `wp-content/mu-plugins/ceg-booking-extras.php`
  (transfer fee, drop-off, 24h free cancellation + PayHere auto-capture, LKR/USD switch, order email details, Meta pixel).
  New endpoints we will add there (not built yet):
  - `GET  /wp-json/ceg/v1/availability?product=6066&date=YYYY-MM-DD` → open start times
  - `POST /wp-json/ceg/v1/add-booking` → validates with ova-brw and adds the cart item

## Rules
- Never write to the live WordPress site or its database from this project. Read-only API calls only, unless I ask.
- Keep every existing URL path the same (e.g. `/product/udawalawe-safari/`, blog post slugs, `/about-us/`, `/privacy-policy/`),
  with trailing slashes. Anything that must change gets a 301 redirect in `next.config`.
- Staging must be `noindex` until launch.
- Never put API keys, PayHere secrets or passwords in the code or in git. Use `.env.local` (git-ignored).
- Mobile first. Target mobile PageSpeed 90+. Use `next/image`.
- Ask before adding paid services or large dependencies.

## Pages to build (Phase 1)
1. Home: hero, tour cards (price "From …", USD default), popular activities.
2. Product / tour page: photos, details, FAQ, booking box.
3. Udawalawe safari booking form (product ID 6066): private/shared jeep, 3/4/7 hours, guests (adults, children 5–11,
   under 5 free), date + start time, meal, park entry tickets, shared-jeep option, pick-up location + transfer estimate,
   drop-off, pay in full / 50% deposit, "Get a quote on WhatsApp" (+94 76 271 9699), mobile sticky "Check availability" bar.
4. Blog list + blog post.
5. About us, Privacy Policy, contact.
6. Header, footer, WhatsApp button, cookie banner (Accept / Reject; Reject = no tracking).
7. Currency picker: USD (default), EUR, GBP, AUD, LKR (1 USD = LKR 330 on the live site).

## Tracking
- Meta pixel ID 2362602244579119: PageView (on every route change), ViewContent, AddToCart, InitiateCheckout, Contact
  (WhatsApp quote), Purchase (fired by WordPress on the order-received page).
- GA4 via `next/script`.

## Brand
- Name: Ceylon Explore Guide. Main green `#13b48a`, dark green `#06241d`, accent yellow `#ffd166`.
- Font: Poppins. Logo: https://ceylonexploreguide.com/wp-content/uploads/2026/12/ceylon-explore-guide-logo-v2.png

## How I like to work
- I read and write in Singlish (Sinhala in Latin letters). Explain steps simply; I am not a professional developer.
- Show me what you plan to do before big changes, and tell me how to preview it (`npm run dev` → http://localhost:3000).
