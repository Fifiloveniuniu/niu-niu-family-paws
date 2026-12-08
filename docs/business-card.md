# Shared branding and business card

Administrators open **Branding** at `/app/branding/` to review the business card, marketing assets and brand details. Customers, employees, signed-out users and administrator customer-view mode do not have this tab. Card SVGs are generated in the authenticated administrator interface and downloaded locally; no public card preview/download files are built or hosted. The logo and approved photographs remain public because the marketing website uses them.

The website and business card use `packages/brand/business.json` for names, the logo and approved photo paths, public website address, brand colors, tagline, contact details and translated labels. Empty contacts are omitted. Do not put credentials or private customer information in this public configuration. The tab reviews current assets and details; it does not pretend to save edits. Ask for changes in everyday English or Chinese, such as “Change our public phone on the website and card to …” or “把网站和名片上的微信改成……”. The maintainer updates the shared configuration and checks both.

Choose **Signature Seal** (centered circular mark and a restrained open gold frame), **Playful Paws** (a quiet peach studio split), **Modern Editorial** (cocoa field with a cream curved panel), or **Warm Welcome** (a pale sand inset arch with a fine gold line and spacious lettering). These are distinct compositions inspired by the supplied produce, winery, cleaner, QR and color references. They retain Home’s friendly Nunito/Caveat lettering and warm feel, using cream, cocoa, peach, sand and gold. No card graphics use green, leaves or cottage artwork. The unchanged original logo remains the approved identity on every design; its uneven raster rim is cropped and replaced with a uniform vector border.

Five consistently sized Lucide service icons represent pet boarding, drop-in visits, dog walking, pet grooming and Grooming Academy, with localized EN/zh/es accessible titles.

Contact sides retain only the business name, WeChat ID, owner-approved **408-596-3152**, and website QR. WeChat and SMS use complete recognizable icons, aligned to their own contact rows. The website address, written service captions, extra taglines and QR instructions are omitted. Shared public contact configuration updates the site's phone link too. Contact text is 11.04pt at print size; other visible text stays large and uses at least 4.5:1 surface contrast. Actual-size preview remains 3.5 × 2 inch CSS dimensions at 100% browser zoom, with horizontal scrolling on narrow screens.

The website renders each face as **inline SVG**, with live SVG text/icons/shapes/QR and image elements only for the original logo or illustration. The whole card is not an HTML image. Unique root title IDs preserve accessible names. The authenticated renderer XML-escapes configuration values; it accepts no arbitrary SVG/HTML uploads.

The QR uses Q error correction with high-contrast modules on the matching card surface. It contains no logo, animal artwork, white panel or decorative edge. Its four-module quiet zone stays clear. Tests decode the final card at 300, 150 and 100 pixels per inch, including desaturation, reduced brightness and mild blur, and verify updated destinations.

**Manage designs** opens a focused dialog for ranking favorites, deleting unwanted designs and restoring deleted designs. Choices are shared business preferences stored in Firestore through administrator-only API routes, with version checks, audit history and identical-operation retries. All controls and downloads follow the selected language. Deleting every design is reversible.

Both faces are 3.5 × 2 inch trim-size RGB SVGs. Text, backgrounds, icons and QR remain editable vectors; logo PNG and all three fonts/licenses are embedded for portable downloads. Chinese icon titles follow app language; the approved business name stays unchanged. Chinese text added later requires an installed Chinese font or outlining before print. Card backgrounds are fully opaque.

`npm run design:card -- zh illustrated` (or `en` / `es`, and `classic` / `soft` / `minimal` / `illustrated`) selects language/design; English Signature Seal is the default. Downloads follow app language/style and use descriptive filenames. The CLI and administrator tab share `packages/brand/render-card.mjs` and source assets. Generated exports go to ignored `output/business-card/`. No external QR service, redirect or tracking is used.


New downloads reflect released configuration. Already downloaded or printed cards cannot change; their QR keeps its original destination. Keep the website address stable so printed cards continue working.


## Reference review — 2026-12-07

Individually inspected the actual images for all twelve supplied Pinterest pins and both printer product examples. Reference images are inspiration only; none are copied into project assets. The collection translates their visual principles into original brand-specific SVG art while preserving readable print text, approved facts and the repaired circular logo edge.

| Supplied example | Observed design cue | Application |
| --- | --- | --- |
| [Oliver’s records](https://www.pinterest.com/pin/265008759297399492/) | Retro object pattern paired with a quiet emblem side | Original paw/heart motif panel instead of unrelated objects |
| [Sew Stylin’](https://www.pinterest.com/pin/265008759297399487/) | Coordinated patterns and strong solid-color fields | Playful Paws’ patterned panel with a clean text region with generous spacing |
| [Pristine Cleaners](https://www.pinterest.com/pin/265008759297399389/) | Character illustration and service-related silhouettes | Keep the approved dog as the recognizable brand character |
| [Milton Groomers](https://www.pinterest.com/pin/265008759295619924/) | Bold pet identity, simple shapes and clear hierarchy | Prominent pet mark with fewer, larger text elements; no invented appointment facts |
| [Grandview Winery](https://www.pinterest.com/pin/265008759297399495/) | Centered emblem, symmetrical botanical illustration, cream stock | Signature Seal’s centered composition and quiet symmetry |
| [Kloss Handyman](https://www.pinterest.com/pin/265008759297399490/) | Strong split composition and a large illustrative panel | Playful Paws’ distinct artwork/text split |
| [DJ McJett](https://www.pinterest.com/pin/265008759296245733/) | Restrained line motif, dark/light pairing, spare hierarchy | Modern Editorial’s cocoa/cream pairing and precise rules |
| [Sunnybrook Farm](https://www.pinterest.com/pin/265008759297399508/) | Repeatable illustration vocabulary across both sides | Coordinated original garden pattern, without copying fruit artwork |
| [ASK World Tech](https://www.pinterest.com/pin/803681496040211032/) | Asymmetric color fields, aligned contact block and isolated QR | Clear composition and a protected QR quiet zone |
| [Beauty Salon](https://www.pinterest.com/pin/909375349771371240/) | Organic edges, delicate line illustration and pink tonal pairing | Muted clay/ivory, natural line work and softer panel edge |
| [Catarina Schmitt](https://www.pinterest.com/pin/482377810089314188/) | One memorable illustrated subject and generous whitespace | Let the approved pet mark carry identity; avoid crowded decoration |
| [Ikigai tree](https://www.pinterest.com/pin/215469163417758339/) | Branching natural illustration with a coherent motif family | Original heart and paw forms; do not import the poster’s crowded text density |
| [AxiomPrint plastic cards](https://axiomprint.com/product/plastic-business-cards-177) | Rounded corners, opaque/frosted/clear stocks, sparse typography | Material inspiration only; current SVGs remain opaque two-sided artwork |
| [UPrinting raised spot UV](https://www.uprinting.com/raised-spot-uv-business-cards.html) | Restrained branding with selective tactile gloss | Finish inspiration only; current downloads do not claim to contain a production spot-UV mask |

Print finishes require a printer-specific production file, rather than a simulated SVG shine. AxiomPrint lists one-sided printing for its clear and frosted plastics, and two-sided printing for white plastic. UPrinting requires a separate spot-UV layer; raised text must be at least 12pt, raised strokes above 1.5pt, coverage about 50% or less, and raised elements at least 1/16 inch apart. Its artwork guidance calls for CMYK, 300dpi for raster content and 0.125-inch bleed. Current editable SVGs are RGB trim-size design masters; final material, bleed, white-ink/UV separations and proof approval must follow the selected printer. No printing order or purchasing decision has been made.

Latest owner direction supersedes the earlier botanical, cottage and QR-background requests. All designs use the circular original logo; QR artwork and the printed website address are omitted. Reference principles are adapted to the approved warm palette without leaves or green.

WeChat uses the complete Simple Icons mark (CC0-1.0); service and SMS icons use Lucide (ISC). Sources and licenses are retained in `packages/brand/ICON-LICENSES.txt`. The earlier generated cottage artwork is excluded from rendering and downloads.


## Cleaner color revision — 2026-12-07

Owner found the first warm palette too muddy and requested cleaner colors/styles. Reviewed [MOO’s color guidance](https://www.moo.com/blog/inspiration/best-colors-for-business-cards), [Moët & Toutou grooming identity](https://www.behance.net/gallery/186623973/MOET-TOUTOU-grooming-salon) and [Bar Soluna identity](https://www.distilagency.com/bar-soluna), including the actual card images. Adopt their restrained paired-color fields, quiet spacing and controlled accents without copying artwork or text. Warm ivory and deep cocoa anchor the collection; pale peach is confined to supporting panels, with restrained caramel/gold lines. Removed repeating motifs, yellow stock simulation and the extra printed tagline. All five icons, contacts, cute name lettering and original logo remain; Warm Welcome’s arch stays inset from the right edge.

Latest owner follow-ups: use white fronts for Signature Seal, Playful Paws and Warm Welcome; retain the high-contrast cocoa Modern Editorial front. Replace the card handset with the complete Lucide SMS bubble, titled SMS / 短信 / SMS, preserving the approved number.

Final art direction uses espresso `#30241f`, terracotta `#a65440`, pale peach `#f6e0d5`, ivory `#fffaf4` and restrained gold `#b88952`. Three white fronts, a cocoa editorial front, aligned quiet contact backs, a precise open seal frame, a straight studio color split and the inset hospitality arch create distinct compositions. No repeating pattern or extra tagline remains. Contact bubble titles are Text message / 短信 / Mensaje de texto, explicitly indicating messaging rather than calling.

Final simplification removes all nonessential frames, inner outlines, accent rules and contact-side dividers. Signature Seal is a pure-white centered composition. Each other front uses at most one quiet color field: a straight peach split, cocoa/ivory curve, or inset sand arch. All essential identity, five services and confirmed contacts remain. This latest direction supersedes decorative-frame descriptions above.
