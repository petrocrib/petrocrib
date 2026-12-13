# Order tracking rollout

1. Test on an isolated database with synthetic orders and a test sender. Apply the companion SQL migration before enabling the route. The existing checkout and orders tables do not need schema changes.
2. Configure `ORDER_TRACKING_SECRET` as a separate random secret of at least 32 bytes; keep it server-side on the admin Vercel project. Existing `DATABASE_URL`, `RESEND_API_KEY`, and `FROM_EMAIL` are required. Keep production secrets out of preview deployments.
3. Verify the sender and a single real code to an owner-controlled test inbox against a synthetic paid order before making the storefront link public. The public route checks the email saved on the individual order, not the mutable customer profile. It returns only reference, fulfillment status, courier, and tracking number/link. Order notes, address, payment details and contact details are not returned.
4. Codes expire in 10 minutes and are single-use with a five-attempt limit. Rate limits are shared across instances. Opportunistic pruning removes expired code digests and rate buckets. The separate demo preview must not be merged.
5. The order status reflects the latest record in Petrocrib Admin. Users follow the courier link for carrier scans; this does not install or assume a Printrove status sync.
