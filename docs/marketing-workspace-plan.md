# Marketing reporting and content plan

The owner should be able to prepare a consistent campaign, preview how it will look, and see which channels lead to inquiries and bookings. Use Firebase Hosting, Firebase Authentication, Cloud Run, and Firestore. Use Google Cloud services when additional storage or reporting is needed.

| Order | Focused PR | Acceptance |
| --- | --- | --- |
| 1 | Correct analytics page categories | Group visits by known route without collecting record IDs or full URLs. |
| 2 | Add reporting scopes | Switch among combined, marketing site, and app totals, charts, and rankings in Metrics. |
| 3 | Show acquisition by channel | Recognize YouTube, X/Twitter, Instagram, TikTok, RedNote and other supported sources. Show views, pricing views, estimate opens, and contact clicks side by side. |
| 4 | Preview shared social copy | Add a Social posts panel in Branding. Edit one bilingual draft and switch between channel previews. The offer and destination link come from the same draft. |
| 5 | Preview promotional media | Play the actual selected video and preview an image with channel-friendly aspect ratios. Keep the original asset as the source for every preview. |
| 6 | Save shared campaign drafts | Save administrator-owned drafts with existing Firebase access checks and version checks. Use Cloud Storage for uploaded media once the access and retention policy is established. |
| 7 | Measure paid campaigns and bookings | Generate links from approved campaign IDs and distinguish paid, organic, and unclassified traffic. Capture confirmed bookings from Cloud Run and attribute them only when eligible. Compare attributed conversion and cost per booking once spend data is available. |

Preview layouts are NiuNiu review surfaces. Their purpose is to check copy, language, crop, and playback before posting. Social publishing, ad spend, and automatic distribution require a separate workflow and platform access. The first-party marketing report counts events. It labels estimate opens and contact clicks separately from confirmed inquiries and bookings.

For each PR, run applicable checks, preview visible changes in actual localhost headless Chrome, check GitHub signatures and required CI, merge through the stack, and verify the exact automatic hosted release.
