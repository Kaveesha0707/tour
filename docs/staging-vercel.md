# Aluth site eka new.ceylonexploreguide.com eke live balanna (Vercel, Hobby – free)

Live site eka (ceylonexploreguide.com) **wenas wenne na**. Aluth Next.js site eka Vercel eke run wenawa, eya `new.` sub-domain ekata connect karanawa.
Next.js Namecheap shared hosting eke run karanna ba – e nisa Vercel.

> Vercel Hobby plan eka free, eth eka hobby/test walata. Launch weddi (May 2027) **Pro ($20/month)** ekata yanna one (business site ekak nisa).

## 1. Vercel account eka (5 min)
1. https://vercel.com/signup → **Hobby** → **Continue with GitHub** (`topguidesrilanka-bit` account eken).
2. GitHub eka "Install Vercel" ahuwoth: **Only select repositories** → `ceylon-explore-guide-frontend` → Install.

## 2. Project eka import karanna
1. Vercel dashboard → **Add New… → Project** → `ceylon-explore-guide-frontend` → **Import**.
2. Framework: **Next.js** (auto). Root Directory: `./`. Build settings wenas karanna epa.
3. **Environment Variables** open karala me 3 add karanna:

   | Key | Value |
   |---|---|
   | `WP_API_URL` | `https://ceylonexploreguide.com` |
   | `NEXT_PUBLIC_TRACKING` | `off` |
   | `NEXT_PUBLIC_META_PIXEL_ID` | `2362602244579119` |

4. **Deploy** → minithu 2–4k inna. Iwara unama `ceylon-explore-guide-frontend-xxxx.vercel.app` wage link ekak enawa. Eka open karala balanna.

## 3. new.ceylonexploreguide.com connect karanna
1. Vercel → project eka → **Settings → Domains** → `new.ceylonexploreguide.com` type karala **Add**.
   (Vercel "redirect www" wage deyak ahuwoth epa kiyanna – sub-domain eka witharai.)
2. Vercel eka **CNAME** record ekak pennanawa: Name `new`, Value `....vercel-dns-....com` wage ekak. **Value eka copy karaganna.**
3. DNS record eka danna – oyage domain eke DNS thiyena thana anuwa **eka ekak** witharak:
   - **cPanel eke (Namecheap hosting)** – domain eka hosting nameservers (`dns1.namecheaphosting.com`) use karanawa nam:
     cPanel → **Zone Editor** → `ceylonexploreguide.com` → **+ CNAME Record** → Name: `new` → Record: Vercel value eka → Save.
   - **Namecheap account eke** – nameservers "Namecheap BasicDNS" nam:
     namecheap.com → Domain List → **Manage** → **Advanced DNS** → **Add New Record** → CNAME, Host: `new`, Value: Vercel value eka, TTL Automatic → ✓.
   - Kohenda danne nathnam: Namecheap → Domain List → Manage → **Nameservers** kotasa balanna.
4. Minithu 5–30 inna. Vercel Domains eke **Valid Configuration** ✓ awama https://new.ceylonexploreguide.com wada (SSL auto).
5. **Live site eke A record, `@`, `www` records wenas karanna epa.** Aluth `new` CNAME eka witharai.

## 4. Iwara unata passe
- GitHub `main` ekata push karana hama wenasakma Vercel eka auto deploy karanawa (minithu 2–3).
- Site eka Google eken hoyanna ba (noindex + robots.txt). Tracking off.
- **Book now** eka visitor wa **live** product page ekata yawanawa (payment live WordPress eke). E nisa meken real bookings enna puluwan.
  Udawalawe nowena tours wala live booking box eka hadanna `docs/fix-tour-booking.md` eke fix eka danna.

## Ain karanna one nam
Vercel → project → Settings → Domains → `new.ceylonexploreguide.com` Remove, saha DNS eken `new` CNAME eka delete karanna.
