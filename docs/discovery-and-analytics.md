# Search, AI previews and activity analytics

Administrators open **Branding → Search & AI** (`/app/branding/discovery/`). Choose a public page and content language, then preview Google or a named AI service. **Edit settings** opens a focused dialog for the selected page’s title, description and optional answer summary, plus the canonical origin, editable preview names and analytics switch. Saved answers are also visible on their public page. Only add confirmed business facts.

Google previews resemble a search listing. ChatGPT, Codex, Cloudcode and Muse previews are illustrative answer/source cards generated from the configured copy. Provider names can be renamed. They do not query those products, simulate their actual models, measure rank/citations or guarantee placement. The owner’s ambiguous Cloudcode/Muse names are retained as editable labels pending clarification. No external AI subscription or analytics account is required.

## Public discovery

- Eight public pages have distinct titles/descriptions in English, Simplified Chinese, Spanish, Tagalog, Vietnamese and Korean.
- Canonicals, hreflang links including x-default, Open Graph, a Twitter summary card, and Organization/WebSite/WebPage JSON-LD share the configured copy and approved business name, logo and phone. No unconfirmed address, hours, rating, service area or prices are invented. Without an approved address, we do not claim LocalBusiness rich-result eligibility.
- `/sitemap.xml` lists the eight pages in six languages. `/robots.txt` excludes app, API, errors and internal template paths. `/llms.txt` provides a concise public source map; it is an additional discovery resource, not a ranking guarantee.
- App and error documents use noindex. Answer summaries are visible HTML rather than hidden crawler-only text.

Firebase Hosting continues serving assets and app/error shells. The eight public HTML routes are rewritten to the pinned Cloud Run API revision. Build creates 48 immutable locale/page templates under `dist/_pages`; the same release artifact is copied into the API image. Before sending public HTML, Cloud Run injects the current Firestore discovery configuration. This makes saved titles, descriptions, structured facts and answer summaries available without JavaScript and without rebuilding for each edit. The browser initializes the URL language before hydration and applies the same public configuration after client navigation.

The API image and Hosting assets must be released together. `.gcloudignore`/`.dockerignore` include only the immutable public templates from dist, not private records or credentials. Release verification checks both discovery configuration and the rendered public template before publishing the pinned frontend. Do not deploy only Hosting after changing this delivery contract. Cloud Run platform outages are outside a client error boundary; local/current-page connection recovery uses the styled 500 view.

## Configuration persistence

`GET /api/public/discovery` returns only public settings. Administrator-only GET/PUT `/api/settings/discovery` use current verified administrator access. Writes have an expected version and actor-bound operation UUID, conflict detection, immutable history and idempotent retry receipts. The client retains the reviewed payload on an uncertain save; Reload saved settings abandons that draft and reads the authoritative state. Canonical origins require HTTPS and no path/credentials. Text is length-bounded, HTML escaped, and script data escapes markup delimiters. Native language names come from the shared language catalog.

## Metrics

Open **Metrics → Site & app analytics** (`/app/metrics/?metricsTab=analytics`). Choose a UTC range up to 90 days, then inspect marketing/app views, contact-link clicks, estimate opens, daily views, page categories and referral categories. Business metrics retain their existing separate tab and calculations. Empty periods are explicitly empty; no visitor/booking/revenue figures are fabricated.

The collector records only a fresh event UUID, a whitelisted page category, marketing/app surface, event name, language and coarse referrer category. It never sends full URLs, query parameters, customer/pet IDs, names, emails, form values, weights, dates, prompts, cookies or persistent visitor identifiers. DNT and Global Privacy Control suppress browser collection. App subroutes normalize to categories such as app-customers. Events are idempotent by UUID. The public POST `/api/public/analytics` is body-bounded, validated and rate-limited; reports at `/api/site-analytics` require current administrator authorization. Disabling collection stops new accepted events and keeps historical aggregates readable.

Firestore stores daily aggregate rows in `siteAnalytics`; receipt documents contain only a hashed random event key and expiry. TTL policies expire aggregates after 90 days and receipts after seven days. TTL deletion is asynchronous; reports are bounded to the reporting window and do not depend on immediate physical deletion. Existing infrastructure request logs and authentication/session storage remain separate from this analytics feature. Counters are received events, not unique people or confirmed conversions. Missing referrers, browser privacy settings and automated traffic affect coverage. These reports do not measure search impressions or AI citations.

## Sources and verification

Design and implementation follow [Google’s structured-data guidance](https://developers.google.com/search/docs/appearance/structured-data/local-business), [OpenAI’s crawler overview](https://developers.openai.com/api/docs/bots), and [Firestore TTL field configuration](https://firebase.google.com/docs/reference/firestore/indexes). Keep search accessibility separate from assumptions about training, and do not describe illustrative previews as observed engine results.

Validation includes strict API authorization/input tests, real isolated Firestore version/conflict/idempotency and aggregate checks, non-JavaScript public HTML assertions, built-bundle multilingual hydration tests, headless Chrome administrator previews/analytics, mobile containment and connection recovery with preserved drafts. No production discovery settings or analytics records are seeded during local verification.
