import type { ReactNode } from 'react';
import MarketingPageArtwork, { marketingPageBackdrops } from './marketing-page-artwork';

/** Shared introduction for public pages; Home keeps its own story-led hero. */
export default function MarketingPageHeading({
  kind,
  title,
  eyebrow,
  description,
}: {
  kind: keyof typeof marketingPageBackdrops;
  title: ReactNode;
  eyebrow?: ReactNode;
  description?: ReactNode;
}) {
  return (
    <div className="marketing-illustrated-heading public-page-heading">
      <MarketingPageArtwork kind={kind} />
      <div className="public-page-heading-copy">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="page-lead">{description}</p>}
      </div>
    </div>
  );
}
