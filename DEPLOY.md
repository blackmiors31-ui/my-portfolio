# Mio — implementation package

This package preserves the Mio name and existing Supabase project configuration.

## Included
- `index.html`: responsive Mio social/business frontend. Promotion requests create pending review records.
- `admin.html`: protected admin console for overview, business approval, promotion review, and user reports.
- `supabase/migrations/202612230002_mio_social_business_marketplace.sql`: base social/business/marketplace schema.
- `supabase/migrations/202612230003_mio_security_admin_orders.sql`: admin allow-list, audit log, reports, server-owned payment ledger, protected order-creation RPC, admin RPCs, and stricter product visibility.
- `supabase/functions/create-checkout/index.ts`: authenticated, fail-closed checkout endpoint. It will not pretend to collect money or mark an order paid.
- `supabase/ADMIN_BOOTSTRAP.sql`: one-time manual instruction to grant the first administrator.

## Apply and deploy
1. Back up the Supabase project first.
2. In Supabase SQL Editor, review and apply migrations `...0002...sql` then `...0003...sql`. Confirm the existing `profiles`, `posts`, `likes`, and `comments` schema matches the assumptions in migration 0002.
3. Register your administrator account in Mio. In Supabase Authentication > Users, copy that user's UUID. Replace the placeholder in `supabase/ADMIN_BOOTSTRAP.sql` and run it once.
4. Deploy the `create-checkout` Edge Function with Supabase CLI. It currently returns HTTP 503 until a real provider adapter is configured.
5. Upload `index.html` and `admin.html` to the GitHub Pages repository. Keep only the Supabase publishable key in browser code; never add service-role keys or payment secrets to HTML.
6. Test with separate personal, business, buyer, seller, and administrator accounts before public launch.

## Payment integration — remaining external dependency
Airtel Africa's official developer portal is https://developers.airtel.africa/developer. Airtel merchant onboarding and production credentials are required before live collection. TNM Mpamba merchant/API access must likewise be arranged with TNM or an authorized payment gateway. No merchant credentials, webhook signing details, or provider account contract were supplied, so this package deliberately fails closed instead of simulating payments.
A real provider adapter must be built against the exact account-specific API contract, then tested for success, pending, failure, duplicate webhook, timeout, refund, and reconciliation flows before launch.

## Other owner/provider decisions still required
- Payout and refund policy, seller verification/KYC, fees/commissions, legal terms/privacy jurisdiction, support contact, and moderation policy.
- Configure domain, email sender, SMS provider, and file-storage limits.
- Review Storage bucket `media` policies and file size/type limits before public uploads.

## Security reminders
- Never publish a Supabase service-role key.
- Do not trust client-side payment success callbacks.
- Only a verified server-side provider webhook may change payment status to paid.
- Keep `mio_admins` inaccessible to browser roles; bootstrap the first admin manually.
- GitHub Pages is static hosting; use Supabase Edge Functions for privileged operations.
