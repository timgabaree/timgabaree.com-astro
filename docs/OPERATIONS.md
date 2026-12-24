# Astro operations guide

> December 23, 2026. The current route inventory includes nine executive mandates. Review the role topic, milestone copy, contact routing and crawler rules with each release. [Design notes](SITE.md) · [Page guide](PAGES.md)

Account, deployment, and email-event identifiers, origin addresses, and machine-specific paths are shown as placeholders where applicable. Use your own configuration and backup records for actual values; placeholders are not deployable values.

Release procedures reviewed December 23, 2026 using repository configuration
and recorded launch evidence. See the [README](../README.md) for project architecture,
development, and deployment. Historical website versions and test results remain in the
[archived launch record](history/2026-10-27-launch-record.md).

## Environments and release boundaries

| Environment | Configuration | Purpose |
| --- | --- | --- |
| Local | `wrangler.jsonc` with preview overrides | Loopback-only preview; no email |
| Staging | `wrangler.jsonc` | Separate workers.dev site, Basic Auth and noindex |
| Production | `wrangler.production.jsonc` | Apex/www Custom Domains; `PRODUCTION_ENABLED=true`; workers.dev/preview URLs disabled |

Staging: <https://timgabaree-com-astro-staging.timgabaree-com-astro.workers.dev>.
Production and staging have separate contact-security state and email credentials.

All site requests pass through the Worker, including assets and form endpoints.
Staging requires `STAGING_USER` and `STAGING_PASSWORD`, fails closed without them,
and sends private/no-store/noindex responses. Credentials are in Cloudflare
secrets and the ignored local `.dev.vars`, never documentation.

Source publication and deployment are separate approvals. Confirm the intended
Cloudflare account and configuration before upload. Updating staging does not
update production. Do not attach production domains to staging or enable automatic
deployments as an incidental change.

## Validation and deployment

Select `.nvmrc` with `nvm use`; install lockfile dependencies with `npm ci`.

| Command | Scope / side effects |
| --- | --- |
| `npm run check` | Astro and Worker TypeScript diagnostics |
| `npm test` | Unit tests; provider calls mocked |
| `npm run build` | Default staging-safe build in `dist/`; generated image derivatives |
| `npm run test:integration` | Isolated local Worker on port 8791; temporary test state |
| `npm run prepare:production` | Checks/tests, production build/checks and deployment dry run; no upload/DNS/email |
| `npm run test:live` | Read-only public endpoint checks; no form submission |
| `npm run test:staging` | Authenticated online checks using `.dev.vars`; no message submission with email enabled |
| `npm run deploy:staging` | Checks/build/local integration tests, then staging upload; requires deployment approval |

After an approved production upload, run the read-only live suite and inspect
changed pages. A Git commit or successful build does not prove a version is live.
Real contact tests and `npm run test:staging -- --send-email` require explicit
approval for the recipient and purpose.

Normal builds strip Apache configuration and reject PHP/unexpected hidden files;
`.assetsignore` adds upload protection. AVIF derivatives in
`public/media/optimized/`, `dist/`, `dist-production/` and `worker-build/` are
generated and excluded from Git. Original WebP assets remain fallbacks.
`build:legacy-php` and `preview:legacy-php` are local comparison tools only.
Never serve that output through a generic static server: it contains PHP source.
Rebuild with the normal Cloudflare build before Cloudflare upload.

## Contact email and privacy

Resend sends from `website@forms.timgabaree.com` to the fixed server-side recipient
`tim@timgabaree.com`. Visitor email is Reply-To, not a recipient override. Each
environment has a separate sending-only API key restricted to `forms.timgabaree.com`.
`RESEND_API_KEY`, `CONTACT_FROM` and `CONTACT_TO` are Cloudflare secrets.
Remote delivery uses `CONTACT_MODE=resend`; local preview overrides it to `dry-run`.
Staging subjects have a `[STAGING]` prefix.

Retain enforced TLS delivery and disabled open/click tracking. Do not alter MX,
SPF, DKIM, DMARC or sending-domain records during routine deployments. The site's
configured minimum TLS is 1.2; TLS 1.3 remains enabled. Real staging,
private-production and post-cutover contact delivery were confirmed October 27.
Provider acceptance is not proof of inbox placement or reading.

Contact tokens and conversion flags expire after one hour. Rate counters expire
after ten minutes (issuance counters after one minute). No submitted message,
name, email or raw IP is stored in contact-security state. Application logs exclude
message contents, credentials and provider responses.

## Analytics, sitemap and accessibility

Google Analytics loads only after opt-in through the compact non-modal cookie
notice. Allow and Decline have equal prominence; dismissing does not consent.
Footer Privacy choices reopens controls. Preferences expire after 180 days;
unavailable storage fails closed. Withdrawal removes known first-party Google
measurement cookies and reloads to unload tags. Advertising consent stays denied.
Local/staging hostname and build guards prevent Google measurement there.

Cloudflare's edge-injected cookie-free Web Analytics is independent of the Google
choice; do not add a duplicate beacon. No IP-to-person lookup or fingerprinting
feature is implemented. Privacy text describes behavior, not a legal compliance audit.

GTM `YOUR_GTM_CONTAINER_ID` version 15 added consented contact reporting to GA4
`YOUR_GA_MEASUREMENT_ID` / property `YOUR_GA_PROPERTY_ID`. The trigger requires
`contact_form_submission`, exact apex hostname, `/thank-you` and the Astro
production marker. The tag requires granted `analytics_storage` and sends
`generate_lead` with fixed form name/location only, never submitted personal data.
The shared GTM container also serves legacy PHP; retain this Astro-only scoping.

The server issues a one-time conversion after provider acceptance. Failed sends,
dry runs, honeypots, direct thank-you visits and reloads do not create another
lead. GA4 counts `generate_lead` as a key event; only consenting, unblocked browsers
are counted, not every inquiry. The approved test produced one event and one key
event in Realtime; it remains in the initial count. Use Realtime for new activity
and the Events report for processed history. Tracking is not retroactive.

`/sitemap` is build-time HTML with 29 page-image entries (20 distinct files)
grouped under seven pages. `/sitemap.xml` remains the crawler source, referenced
by robots.txt. There is no XSLT dependency; `/sitemap.xsl` intentionally returns 404.
Regression checks cover thumbnails, original-image links and page associations.

For current indexing status, use Search Console. Compare the aggregate report's
update date with individual URL Inspection results;
older exclusion totals can lag newly indexed pages. Sitemap Success confirms
processing, not that every discovered URL is indexed. Keep redirect/legacy-host
examples separate from the current Astro URLs when reviewing exclusions.

Calendly loads only after Schedule is activated. A native dialog, titled iframe,
Close buttons, focus restoration and direct-link fallback provide keyboard access.
Cross-origin iframe keys remain Calendly-controlled. QR images/captions form a
single link. Maintain reduced-motion support and original layout when optimizing.
Physical-phone testing is deferred, not passed; automated scores do not replace
manual accessibility checks.

## Archive and rollback safeguards

The October 27 archive came from the deployed GoDaddy addon-domain root, not the
local PHP checkout: 144 regular files (166 entries), excluding sibling sites.
Extraction matched remote file hashes. No live or complete Apache restoration
was tested; no site-specific database or active hosting-user cron dependency was
identified. Account-wide mailboxes/services and TLS private keys are excluded.

- Original tar: `<PRIMARY_ARCHIVE_ROOT>/timgabaree.com/2026-10-27-pre-cutover/godaddy-timgabaree.com.tar.gz`.
  SHA-256: `b918d619387ad48ef8ff14931da0ebeea1827a065f891cf2cdc9be3342753886`.
- Second plain ZIP, no password as requested:
  `<SECONDARY_ARCHIVE_ROOT>/timgabaree.com-GoDaddy-2026-10-27/godaddy-timgabaree.com-backup.zip`.
  SHA-256: `94e42aeb8336284eac08d426ec21dbf385dbccb7fe23521612a58c4202505174`.
- Checksums/ZIP integrity were verified October 27. Off-device Dropbox sync awaits
  owner confirmation; local existence does not establish cloud synchronization.
- Launch DNS snapshots/evidence remain outside Git in
  `<PRIMARY_ARCHIVE_ROOT>/timgabaree.com/2026-10-27-launch/`.

Rollback requires explicit approval and a fresh review of website records.
Saved values are apex A `ORIGIN_IPV4` and www CNAME `timgabaree.com`,
both proxied with TTL Auto. Do not import an entire old DNS export over current
mailbox, Resend or unrelated records. Remove/disable conflicting Astro website
bindings and restore approved website routing, then verify PHP before re-locking
Astro. Disabling Astro alone while its domain bindings remain active would serve
503, not restore GoDaddy.

Retain GoDaddy files, addon-domain mapping and shared Web Hosting Deluxe account.
`rgesol.com` is the primary domain; other sites depend on that account.
No deletion, hosting cancellation, email-DNS change or rollback is authorized
by an ordinary documentation or source-control update.

### Daily family traffic email

The production Worker runs the family traffic digest at 08:00 America/Chicago. Its UTC cron checks both DST offsets every 15 minutes; the handler only sends during the local 08:00 hour. Later checks retry failures. `traffic_email_delivery` in `family-site-traffic` stores a stable pending payload and a sent receipt. The provider idempotency key is the report date, preventing duplicate sends on retries. The recipient is fixed to tim@timgabaree.com and the sender uses existing `CONTACT_FROM` and `RESEND_API_KEY` secrets. No local Mac, Gmail connector, or Codex schedule is required.

Apply `migrations/traffic-email-delivery.sql` to the traffic database before publishing. Configure the cron through the schedules API separately from the version-only website release; do not redeploy dashboard-managed routes. Cron configuration is also recorded in `wrangler.production.jsonc`. First-day coverage is marked partial. All dates use the previous Central calendar day, including DST transitions.
