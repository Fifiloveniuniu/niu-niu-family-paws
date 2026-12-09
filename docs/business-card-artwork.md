# Historical illustration — excluded from current cards

The latest owner requirements supersede this experiment: no cottage, leaves, green card palette or QR-background artwork. The current renderer and self-contained downloads use only the original circular logo. The text below records historical provenance.

# Care Cottage illustration provenance

Used built-in image_gen (no CLI/API fallback). Final project asset: public/images/branding/care-cottage.png. It is a transparent decorative illustration, not a real business photo. The 1280px generated original was saved as a 768px PNG with alpha for portable embedding in SVG/print renderers. The website's approved original circular logo is unchanged.

## Initial generation prompt

Use case: ads-marketing. Asset type: original illustration asset for a premium pet boarding and grooming business card, not a card mockup. Create a beautifully art-directed hand-painted gouache illustration of a small cozy arched pet cottage with a friendly cream-and-caramel fluffy little dog resting on a cushion in its doorway. Arrange one handsome grooming brush, a neatly folded towel and a small unlabelled shampoo bottle beside the cottage, with two restrained leafy sprigs grounding the composition. Simple, charming, warm, natural, exceptionally clean professional editorial illustration, bold readable silhouettes at small print size, subtle hand-painted texture, no thin fussy detail, no cartoon outlines. Palette strictly deep forest green #31594c, warm ivory #faf8f2, muted sage, restrained peach/clay #ecc4b5 and natural caramel fur. Compact square composition, all subject edges fully in frame, generous transparent margin. True transparent background; no floor rectangle, no landscape, no border, no typography, no letters, no logos, no watermark. This is evocative decorative art, not a photograph of the real business.

## Final edit prompt

Use case: identity-preserve. Edit target: the supplied generated pet cottage illustration. Change only the dog to a clearly recognizable adult Shih Tzu: compact broad head, short flat muzzle, big dark round eyes, long silky cream-and-chestnut hair parting around the face, floppy feathered ears and a small dark nose. It must not look like a curly poodle or doodle. Preserve the cozy cottage, cushion, grooming brush, folded peach towel, shampoo bottle, leaf placement, exact natural forest/ivory/sage/peach palette, hand-painted gouache style, full composition and transparent background. No text, no logos, no watermark. This remains decorative illustration, not a real business photograph.

The standalone Shih Tzu portrait experiment was discarded after the owner selected the original circular Niu Niu logo as the primary mark. That earlier QR-background direction has also been superseded; the current QR contains no artwork.

## Paw Party — collection design 51, 2026-12-08

Original composition inspired by the owner's two supplied cheerful business-card references. Uses the existing logo, licensed type families and established warm/cocoa palette with shared Rose Mist, Sky, Lavender and Mint accents. The front has an uncropped logo, a clear name/suffix stack, four balanced framed original illustrations (sleepySpaniel, careHands, walkTime, brushBuddy), without a redundant service-icon row. The reverse keeps only approved contact values and the existing website QR with clear space. No reference-photo extraction, new business photos or unconfirmed “Text only” restriction is introduced.

`paw-party-card.mjs` owns the composition. `cardArtworkAssets` enumerates every front/back illustration so paired and collection exports embed all sources; the original singular helper remains compatible. Original 50 IDs/order are preserved; pawparty is appended. Administrator approval validation/contracts now accept 51 IDs, without seeding an owner approval. Collection PDF/export counts and PNG contact-sheet height derive from cardStyles length (51 pages and 11 comparison rows for the current set).

Headless Chrome checks both faces in all six languages: text/image bounding boxes stay inside the print-safe margins. Existing opaque-background, contrast and QR-decoding tests cover the added style. Design system → Card layout includes its live example and localized guidance; Assets → Cards includes its original front/back decorative SVGs. Use the existing pair-download path for the complete composed card.

Paw Party color/service refinement: shared White faces, Rose Ink pink title and Rose Mist/Sky/Lavender/Mint panels. Four illustrations now cover boarding, drop-in care, walking and grooming in matching order. The redundant service-icon row is removed, and Academy is excluded only from this design; its book illustration is replaced by walkTime. The QR quiet field shares the uninterrupted White reverse with dark Cocoa modules.

Paw Party header uses a compact centered logo/name row, with measured localized vertical offsets so both parts share an optical center.
