# Product info sync

`src/data/productTruth.ts` must match `antirot-web/src/data/productTruth.ts`.

| Status | Meaning |
|--------|---------|
| `available` | Shipped and usable by default |
| `testing` | Built but gated / fail-closed |
| `planned` | Documented roadmap only |

Update both files when a feature ships or a flag flips. Keep `platforms.android.currentVersion` aligned with the Play Store build. Run `yarn seo:check`. Do not publish Pro prices until payments are live. Public pages must use `pricing.pro.publicNote`, never the internal `pricing.pro.note`.

Links: joinantirot.com (product) · Google Play (install) · this site (company + legal).
