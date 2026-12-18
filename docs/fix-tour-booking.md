# Live site fix: tours cannot be booked (Udawalawe safari box on every tour)

## Prashnaya
`ceg-booking-extras.php` eke **"CEG booking v2"** kotasa (Udawalawe safari booking box eka) hama product page ekakama run wenawa.
Udawalawe safari nowena tours 16 eke:
- date (Check in) saha guests fields hangenawa,
- "Safari: Not chosen yet", "Pick-up: Free pick-up in Udawalawe" wage safari text pennanawa,
- penne "Pay in full / Pay 50% now" saha "Book now" witharai, e nisa date ekak thoraganna widihak na.

2026-12-17 dinaye Ella, 14-day, Mirissa snorkeling tours check kala; hama ekakama ehemai.

## Fix eka
Aluth podi file ekak: `wordpress/mu-plugins/ceg-tour-form-fix.php` (me repo eke).
Eka Udawalawe safari (product 6066) **nowena** product pages walin "CEG booking v2" kotasa witharak ain karanawa.
`ceg-booking-extras.php` file eka wenas karanne na. Safari page eka wenas wenne na.
Ain karanna one nam file eka delete karanna; ita passe site eka kalin thibba widihatama yanawa.

## Steps (Namecheap cPanel)
1. cPanel → **File Manager** → `public_html/wp-content/mu-plugins/` folder ekata yanna.
2. **+ File** → nama `ceg-tour-form-fix.php` → Create.
3. Aluth file eka select karala **Edit** → `ceg-tour-form-fix.php` eke text ekkama copy karala paste karanna → **Save Changes**.
4. WordPress admin → uda bar eke **LiteSpeed Cache → Purge All**.
5. Check: https://ceylonexploreguide.com/product/colombo-to-ella-day-tour-nine-arch-bridge-ravana-falls-train-ride/
   - Booking box eke **Check in** (date), **Guests**, Full Payment / Pay Deposit, **Booking Now** penna one.
   - "Free pick-up in Udawalawe" penna epa.
   - https://ceylonexploreguide.com/product/udawalawe-safari/ kalin widihatama thiyenna one.

Site eka white page ekak unoth (PHP error): File Manager eken `ceg-tour-form-fix.php` delete karanna, site eka ayeth kalin widihata enawa.

## Danaganna
- Anith tours wala dan penne ova-brw plugin eke **original** booking form eka (live eke kalin thibba lassana style eka nemei).
  Ehema unath date, guests thoraganna puluwan, booking karanna puluwan.
- Aluth Next.js site eke (launch eken passe) hama tour ekakatama hariyana booking box ekak kalinma thiyenawa.
