## Pricing visual language — 2026-12-08

Pricing uses white table rows, warm neutral headers, shared spacing and right-aligned tabular amounts. Pet silhouettes, literal coat strands/layers and highlighted body areas distinguish categories without replacing their readable translated text. Small inline cues are borderless; framed illustration strokes share the 2px geometry token and non-scaling outlines. Daily-care, holiday-calendar and booking scenes share the calculator artwork palette. Estimate choices reuse these same components, with visual and text in selected fields and custom menus. SMS and recognizable WeChat symbols share the contact asset catalog. Native SVG compositions are generated into Assets and the shared manifest during build.

# Unified brand design system and website refresh

The website now extends the existing business-card identity: the original logo, Cocoa, Cream, Peach, Sand, Gold and Tangerine, licensed font library, original pet illustrations and service icons remain the foundation. Web-specific colors and component rules belong to this same Design system, rather than a second guide.

## Organization

Branding → **Design system** uses a searchable topic navigator, one focused article at a time, an article outline on wide screens and a collapsible navigator on phones. This follows the information hierarchy of the owner's [Apple HIG reference](https://developer.apple.com/design/human-interface-guidelines/playing-video), without copying Apple's text or artwork.

Foundations covers Overview, Logo, Colors, Typography, Layout, Corners & borders, Spacing and Art. Components documents navigation, menus, headings, actions, service cards, pricing, accordions, galleries, contact, sign-in and feedback. Page patterns cover every public route plus the existing business-card compositions and print specifications.

**Colors is one palette**, including the existing print colors, the energetic supporting accents, functional colors, vector paints and a snapshot of actual rendered colors. Values are deduplicated. Photographic/painted image pixels are preserved in their source files; a palette inventory is not an enumeration of every raster pixel or every intermediate animation color.

Branding → **Assets** uses the same navigation model. Group names are **All, Web, Photos, Art, Cards**, translated in all six supported languages. The logo remains in Design system. Every website composition is previewable/downloadable, alongside the original approved illustrations/photos and existing card artwork. Topic and group paths support reload, Back/Forward and routed asset dialogs.

## Website changes and composition plan

| Page | Composition and illustration |
| --- | --- |
| Home | White-first cinematic garden, original golden puppy, clear sans-serif headings and reversible nine-chapter navigation; services precede experience/spaces/about |
| Services | Consistent service cards, approved boarding/grooming/visit/walking/academy illustrations, shared service icons, aligned lower actions |
| About us | Copy and original caring-hands composition on one centered row; three aligned white principle cards with inline symbols |
| Pricing | Copy and original pet/ticket composition; white pricing cards, colored edges, inline category/service icons and aligned amounts |
| FAQs | Copy and original animal/conversation composition; white question cards with inline question icons and clear expanded answers |
| Contact us | Copy and original puppy-mail composition; white contact cards with inline phone/chat icons and clear next steps |
| Spaces | Clearly decorative care-home/grooming compositions and the supplied photo gallery |
| Academy | Approved academy illustration, shared editorial spacing and truthful gallery/story states |
| Not found | Shared typography, page gutters, action and color rules |

White (#ffffff), warm white (#faf9f6), charcoal (#202522) and dark body text (#515854) give the website a clean reading foundation. Evergreen (#276857) identifies actions. Original warm artwork colors and sky/apricot accents retain the brand personality. Print/card colors remain intact. No business information, rates, service policy, photo attribution or testimonials were invented.

Controls use 8px corners, cards 16px and illustration frames 24px; deliberate circular/organic artwork keeps its original silhouette. Borders, focus rings and all measured corner/border variants are documented. The spacing scale covers inline elements, labels, groups, cards, headings and sections. Left navigation items have a 6px gap; the documentation divider and article have an explicit gutter and inner padding. Palette swatches remain 80 × 40px.

## Sources and maintenance

- `packages/brand/business.json`: existing approved identity, print palette, contacts and original illustration paths.
- `packages/brand/marketing-tokens.json`: website roles, supporting colors, typography, geometry and spacing extensions.
- `apps/web/src/marketing-consistency.css`: common public page/component rules; named app themes remain separate.
- `apps/web/src/marketing-page-artwork.tsx`: original About/Pricing/FAQ/Contact compositions and inline symbols.
- `apps/web/src/marketing-artwork-catalog.tsx`: website artwork export registry.
- `npm run design:marketing`: regenerate optimized illustrations, standalone SVG compositions, token CSS and the source/paint inventory. Build runs this automatically.
- `npm run design:colors`: read-only headless Chrome audit against running localhost:4180. Captures actual UI/vector colors and corner/border values, including interaction states. Run before regenerating exports when colors or geometry change.
- `npm run test:marketing:browser`: headless Chrome review against the existing local demo plus a separate public-page dev server. It never resets the owner's database.

SVG compositions that contain an approved painted illustration embed that image; surrounding vectors remain editable. These are not misleadingly described as fully vector-redrawn paintings. Existing vector icon license notices are retained.

## Validation boundary

Review every public route in six languages at desktop/390/320px, documentation topics and asset exports, focused menus/dialogs, keyboard FAQ controls, pricing scroll, artwork centering, preparation-heading spacing and reduced motion. Existing business-card export/access checks must continue to pass. Legacy prototype marketing tests still assume retired daycare and pre-language URLs; the current review suite exercises the delivered route/content contracts.

Local services remain localhost:4180 (web), localhost:8081 (API), Auth9099 and Firestore8085. Preserve the pre-existing coat-care/gentle-wash photo deletions outside this PR.

## Latest homepage direction — 2026-12-08

Owner likes the current style, icons and artwork and explicitly requires retaining cinematic scrolling, decorative scenery and chapter controls. Apply the Apple/Google Store clarity reference through typography, messaging, alignment, spacing and restrained surfaces, rather than replacing the illustration library. Navbar order: Home / Services / Pricing / Our spaces / About / FAQs / Contact. Chapter order: Home / Services / Experience / Spaces / About / Numbers / Stories / FAQs / Contact. Hero copy is concise in all six languages, with clear services and pricing actions. Reduced-motion static access remains available. Chapter navigation duration is 800ms with reversible native scrolling preserved.

Current reference sources: https://www.apple.com/ and https://store.google.com/category/connected_home?hl=en-US . These inform composition and communication; no third-party artwork is copied.

## Button, icon and divider refinement — 2026-12-08

Filled buttons use their own high-contrast text paint rather than cinematic text clipping. Contact remains white on evergreen at rest, hover and keyboard focus, including reduced motion. About step icons are centered 22px SVGs inside44px warm-white surfaces; inherited inline-icon margins must not displace them. Pricing keeps the live calculator and published rate tables without repeating the Services overview. Topic navigation has no surrounding rules; pricing uses table-header/total separation instead of lines around every group/row. Services retains only the single separators between service introductions. All use existing Design system colors and geometry.

## Shared controls and interaction states — 2026-12-08

Marketing navigation uses 16px horizontal padding, 8px corners and a 160ms color/background transition. Hover and open states use evergreen at6% on white; selected/primary buttons use evergreen with the existing darker evergreen hover. Text links underline on hover. Buttons stay in place; reduced motion removes transitions. Service discovery uses three aligned rows with bounded artwork, copy and an arrow in separate columns. The painted asset replaces its redundant symbol, avoiding overflow.

The estimate reuses CustomSelect and CustomDateInput, with keyboard access, bounded phone popovers and pickup-date bounds. Calendar popovers inherit public typography/colors even when rendered outside the page. Short pricing copy preserves confirmed policy; holiday dates appear beside the estimate in the selected language’s date format, using only configured dates. No cultural holiday names or unconfigured dates are inferred.

Language selection also reuses CustomSelect. The navbar has one measured 220ms sliding indicator for pointer and keyboard focus; it returns to the active page and stops animating under reduced motion. Care icons use round evergreen tints. Flowers use muted rose-red petals and green stems. The pale center and existing motion remain. Short windows use the existing naturally scrolling fallback.

Navbar hover uses transparent backgrounds, evergreen ink and the sliding indicator. Reading/CTA text links use a2px evergreen underline at6px offset on hover/focus. Cinematic text links temporarily use solid evergreen text so gradient clipping cannot hide interaction feedback.

FAQ rows use charcoal18px/16px semibold questions,22px evergreen icons and aligned chevrons. Hover/open states change ink only; keyboard focus uses a2px evergreen outline. Answers align with question text, with1.7 line height and subtle separators.

Desktop navbar dropdowns align exactly with the navbar’s bottom edge. A transparent pointer bridge spans the natural space below the indicator. The indicator stays under the parent item throughout its dropdown, including keyboard focus; compact navigation retains its existing placement.

Homepage chapter controls are38px tall on desktop and46px on phones, with no vertical container padding. Previous/next targets remain44px tall on touch layouts; the progress track stays thin.


## Content ownership and concise navigation

Home retains all nine cinematic chapters as brief introductions. Full family quotes belong to About; Home links to them using original decorative art. About explains the care approach without repeating the booking/preparation checklist. Services holds the preparation checklist and unique species guidance, with one link to cancellation terms. Pricing owns published rates, estimates, package availability and cancellation terms; package information appears once and never says “pending” beside configured package prices. FAQs provide concise answers with links to canonical details. Contact focuses on approved contact methods; Academy owns course information and only shows actual class photographs rather than repeating the Spaces gallery. Shared navigation and necessary field/table labels remain available on each page.

Service discovery uses three aligned columns on desktop and one row per service on phones. The opening illustration uses a warm-white arch, pale sky/mint landscape and a soft apricot sun. Preparation uses four shared inline icons. Pricing begins directly with the estimate rather than repeated shortcut navigation.

FAQ expansion uses shared AnimatedDisclosure: native details/summary semantics,220ms interruptible height motion, keyboard support and instant reduced-motion fallback. Answer links and text share one aligned content wrapper.

### Multi-pet estimates

Pricing uses one illustrated entry and the shared accessible modal, selects and date picker. Pet details are entered once; each pet can have multiple itemized services with separate date ranges and optional preferred times. A persistent combined total and per-pet subtotals use existing published rates. Incomplete lines withhold the total. Configured holiday dates are explicit; time preferences never imply availability or hourly rates. White surfaces, subtle separators and shared evergreen actions keep the form readable without nested decorative boxes.

The experience chapter gives original pet portraits180–210px desktop presence,100px on phones and84px on narrow/short screens. Matching grid columns preserve the text gap; the garden and cinematic controls remain unchanged.

Services entries use transparent original illustrations on white throughout. Sequence number and28px service icon form a compact mark within the heading, with8px internal spacing and14px before the title; wrapping titles keep the mark together.

Pricing rate groups center in a760px column. Warm-white table headings,16px row insets and subtle separators support scanning; amounts align right. The estimate modal keeps its title, close control and combined total outside its scrolling form. A live itemized receipt uses a260px desktop rail and a bounded140px phone summary, preserving room for fields and fixed controls.

Estimate entry now handles one pet/service bundle at a time. The left form selects an estimate pet or creates a new pet, then changes fields by service type. A single Add to estimate action commits the bundle and clears the draft; the receipt groups services under each pet with individual removal controls. The header total includes saved items; the current service has a live draft price. Preparation uses fixed48px circular icons, centered copy and a centered link, with two columns on desktop and one on phones. FAQs exclude information already owned by other marketing pages.

Chapter controls use shared scrim (#000000b8), white labels and progress fill, and a30% white track. Their paint stays independent of scenery contrast masks. Current line icons regain scroll-linked articulation within each service scene; reduced motion keeps them still. Estimate entry and modal follow one column at every width: form first, itemized costs afterward, with fixed title/close/total above the scrolling content.
 The estimate dialog is capped at760px, with every input in a single-column field grid.

Discovery artwork uses144–184px desktop and80px phone frames with matching grid tracks. Services omit topic-link rows and share charcoal titles/evergreen supporting marks. Short public introductions center while detailed copy and price columns keep reading alignment. Footer uses a centered brand stack, wrapped desktop navigation and two-column phone navigation, followed by a centered copyright block. Estimate your visit uses its standalone artwork without an extra title icon.

Footer navigation is removed: the shared footer contains centered branding and copyright only, avoiding repetition of the header navigation.

Progress controls use lighter scrim#00000073 (45% black opacity). The progress fill stays solid white and is excluded from cinematic inline gradient recoloring.

Centered public-page heading containers span the full shared content width, avoiding residual left grid columns or left-aligned heading caps. Illustrated introductions stack text and artwork on that centerline. Paragraphs retain62ch reading widths with equal automatic margins; deliberately narrow pricing tables center independently.

### Opening scenery and section alignment

The opening arch uses Butter Light (#fff4d6) with White and Apricot hills and a smaller Peach sun; original pet art remains the focus. Family-story headings and supporting links share the section center. Service entries rely on whitespace rather than dividers. Pricing's compact calculator artwork follows the estimate copy and action, separating it from the page-introduction artwork.

### Preparation and estimate panels

Preparation uses four original editable scenes: food and bowl, care notes, blanket and toy, and arrival carrier. All paints come from shared tokens; each scene is downloadable in Assets. Family-story headings center across the content width. The estimate dialog is capped at1080px, with services left and costs right on desktop; phones stack and reveal costs after adding. Service-specific forms share the published price groups and never infer unpublished rates.

Estimate inputs stay on the left; current-service prices, itemized add-ons and boarding breakdowns appear on the right. Add-ons are checkboxes within a care service, not a separate service type. Grooming uses weight and coat type to match its published price row. Unpublished combinations require a quote.

### Artwork-first introductions

About, Services, Pricing, FAQ and Contact lead with compact artwork, then eyebrow/title, introduction and actions. Use240px desktop and176px phone artwork with16px to the text group, centered on the shared content axis. Service details and preparation cards place their artwork above titles. The cinematic homepage retains its desktop side-by-side composition. The calculator keeps art outside its working dialog. About's introduction and following flower-led care section share a48px spacing rhythm.

The estimate entry also puts its120×90 artwork above the title, with16px spacing. Public HTML and body canvases use the shared White token. Services uses the same framed composition as other page introductions: soft Sky pebble-shaped backdrop, approved pet art, and restrained brand accents; its editable export is page-services.svg in Assets.

### Distinct illustration backdrops

Each illustrated page owns a distinct main backdrop: Home uses Butter Light (#fff4d6), Services Sky (#d4ecfa), About Rose Mist (#ffdfd4), Pricing Sand (#ead8bc), FAQ Lavender (#e6d6f6), and Contact Mint (#bfe2cf). Pricing avoids an orange backdrop next to About's blush. The shared page-artwork mapping controls rendered and exported assets. About's arch uses the shared24-unit Art radius for its lower corners while retaining the curved top.

Service details use two columns above760px and one below. A lone last item stays the same width as the paired items and centers across the row. The homepage's handwritten welcome note uses warm Fur Shade (#875338).

## Secondary-page readability review — 2026-12-08

Spaces preview copy and gallery follow-up share the centered editorial axis. Academy body copy uses shared neutral ink; story introductions and empty states use bounded centered reading widths without a rounded divider. Centered service notes omit the old left-edge rule. Chinese and Korean headings use natural tracking, with Korean word-aware wrapping. Original artwork, icons, typography families and cinematic presentation remain in place.

## Illustration ownership and column dividers — 2026-12-08

Use unboxed painted artwork. CSS rectangle/circle enclosures are removed from Spaces, Academy and Care principles; organic backdrops within page compositions remain part of the art. Reserve reuse for matching subjects in previews and full details; preparation has four dedicated object scenes and care principles have three dedicated storybook scenes. Do not substitute the preparation or page-hero pictures for unrelated topics. Generated painted source PNGs are retained; website WebPs and SVG compositions regenerate through design:marketing.

Care principles and Numbers use three equal desktop columns, with a divider only between adjacent columns. Phones use stacked rows with horizontal internal rules. The former Care split-layout pseudo-divider is removed. Cancellation milestone numbers, labels and copy align on the same centered card axis.

## Error pages — 2026-12-08

404 and500 use the same public shell and typography, generous centered white space, oversized decorative Sand status numerals and dedicated transparent storybook artwork. The404 puppy follows a trail beside a map; the500 kitten untangles yarn. Status/copy remain real translated HTML. Home is the404 primary action;500 prioritizes Retry, with Home and Contact recovery paths. No guaranteed repair time, booking outcome or saved-data claim is made. Unknown public destinations retain HTTP404 through Firebase’s custom404.html. Static500 pages are previews and the React boundary is a client render-error fallback, not an override for Cloud Run API JSON errors or Firebase service outages.

## Paw Party, discovery and error recovery — 2026-12-08

The 51st card, Paw Party, extends the approved card system with a four-illustration strip and soft existing accent colors. Print cards may deliberately frame their illustration strip; public marketing artwork remains unboxed. Card layout includes a live Paw Party specimen, six-language guidance and source SVG artwork in Assets. Logo proportions, readable contact text, opaque faces, safe margins and QR clear space remain shared requirements.

Error previews use `/errors/404/` and `/errors/500/`, with legacy aliases upgrading to these paths. A compact centered illustration/status composition, bounded balanced heading, readable paragraph and centered primary action form one vertically centered stack. Unknown client destinations automatically enter the 404 route. Backend/Auth failures use the same 500 shell, suppress stale account UI and temporarily close native dialogs/popovers while retaining app drafts for reconnection. Normal signed-out 401 responses continue to offer sign-in.

Branding → Search & AI and Metrics → Site & app analytics reuse the existing theme-aware selectors, fields, dialogs, tabs, action controls and chart/table patterns. Search previews derive from the exact shared public metadata/configuration. AI cards are clearly marked illustrative, with editable provider labels and source links. Answers are real public content when configured. Analytics use aggregate event counts with explicit coverage limits and empty states; no invented popularity, visitors or conversions. See [discovery and analytics](discovery-and-analytics.md).

Paw Party uses existing White faces, Rose Ink pink title and Cocoa reading/QR ink directly from marketing-tokens.json. Pale illustration panels retain separation. Its four illustrations exclude Academy; redundant service icons are omitted. Other designs and the marketing Academy page retain their existing services.

Rose Ink (#ad426d) is the shared accessible pink for Paw Party’s brand name on White; suffix/contact/QR text remain Cocoa. The new token appears in the color guide and generated Assets.
