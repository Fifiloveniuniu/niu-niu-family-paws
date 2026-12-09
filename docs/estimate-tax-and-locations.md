# Public estimates, holidays and tax

The pricing page validates each draft as it changes and shows its current price alongside the running estimate. A compact plus button beside Current service, above Itemized costs in the right-hand panel, adds the draft to the estimate; its tooltip names the action; retrying a failed rate request preserves the draft. A missing published rate explains the affected details and never creates an approximate business rate. Saved published weight gaps remain intentional until the owner edits the price list.

Boarding stays show ordinary date ranges separated by each exact configured holiday. Holiday names come from the existing catalog; custom dates remain exact dates. Base and surcharge allocations reconcile to the existing rounded item price. View holidays opens the configured dates by year without closing or losing the estimate.

## Owner configuration

In the app, open Pricing → Holidays & tax. Select the configured holidays and existing surcharge policy. Confirm the tax policy only after deciding which listed services are taxable, whether displayed prices include tax, and whether amounts round down or to the nearest cent. Select the specific taxable prices. Use either a confirmed fixed percentage or a location lookup. Saving is administrator-only, versioned, audited and retry-safe.

在应用中打开“价格 → 节假日与税费”。请先确认哪些服务需要收税、标价是否含税，以及金额的取整方式，再启用税费设置并选择对应项目。可以使用已确认的固定税率，或按地点查询。尚未确认时，网站会显示税前小计及税费待确认，不会编造税额。

A location rate alone does not establish service taxability. Production tax policy has not been inferred or activated by this implementation. At the owner’s later request, the public calculator now displays an illustrative tax amount when a California location rate is found and no confirmed policy exists. This preview treats all listed items as taxable, adds tax on top of their prices, and rounds to the nearest cent. The owner requested removal of the explanatory sentence from the public estimate; a confirmed administrator policy replaces this preview. When no rate is available, visitors see a subtotal and pending state. These are informational estimates; payment, booking and ledger calculations are unchanged.

## Location lookup

The public lookup supports California. Opening the estimate requests browser location permission and offers a suggested ZIP in the existing editable field when available; visitors can still type a ZIP (ZIP+4 accepted) or retry with Use my location. The suggestion comes from the Census ZIP Code Tabulation Area covering the coordinates, so it may differ from the address's postal ZIP and is labeled for confirmation. ZIP centroids are approximate and clearly labeled. Unsupported, ambiguous or unavailable results never silently become zero tax or a final total.

The API resolves ZIP centroids through [Zippopotamus](https://www.zippopotam.us/), looks up the official regional rate through [CDTFA](https://services.maps.cdtfa.ca.gov/), and gets a location-based ZIP suggestion from the [US Census Geocoder](https://geocoding.geo.census.gov/geocoder/Geocoding_Services_API.html). No paid account or API key is introduced. Requests use fixed upstream hosts, strict input validation, bounded timeouts and a per-client limit. ZIP results have a bounded 30-minute in-memory cache; precise coordinates are not cached, persisted or included in analytics. Users can continue with manual ZIP entry if location access fails.

The optional `estimateTax` pricing configuration records percentage (up to three decimal places), included/excluded treatment, floor/nearest rounding, explicit taxable rate IDs and optional location mode. Legacy clients preserve the policy when omitting the field; explicit null clears it. Integer arithmetic computes tax without changing authoritative rate data. Shared contracts and isolated persistence tests cover version conflicts, actor-bound idempotency and legacy writes.
