# MIO — Social & Business Platform

Mio branding is retained. The website entry point is `index.html`.

## Upload the website
Read `UPLOAD-TO-NETLIFY.txt`. Netlify Drop accepts a ZIP file or folder and gives you a public `netlify.app` address.

## Project contents
- `index.html` — responsive Mio web frontend
- `admin.html` — admin interface (requires admin database setup)
- `supabase/migrations/` — database SQL migrations; these are NOT run by website hosting
- `supabase/functions/create-checkout/` — fail-closed checkout Edge Function scaffold
- `android/` — Android Studio Kotlin WebView starter
- `src/lib/mio-e2ee.js` — experimental 1:1 browser encryption helper
- `docs/` — setup and implementation notes

## Important release status
This is a working development foundation, not a finished or audited Facebook-scale product. Several features are database scaffolding or placeholders. Real payment processing, native calls, iOS, robust moderation, and audited Signal-protocol messaging are not complete. See `docs/IMPLEMENTATION_STATUS.md` and `docs/E2EE-SETUP.md`.

Never put Supabase service-role keys, payment API secrets, or webhook secrets in browser files. Back up and test the Supabase database before applying migrations.
