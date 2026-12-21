# Shared Premium guidance

The company product comparison removes the shared-allowance/credit sentence and
keeps Premium benefits on the left and Subscribe to Premium on the right. Studio
and Premium use the same `company-action-pair` component: equal-width columns,
48px minimum height, shared spacing and mobile label wrapping. Desktop places the
pair below the message; mobile retains the below-comparison action group. The
first-sign-up advanced-voice trial footnote remains.

`/premium` and `/en/premium` use the company shell, typography, theme, locale
controls and navigation. The full company content width replaces the narrow legal
document treatment. Desktop pairs an editorial introduction/action column with
five separated benefit rows and functional line icons. Mobile uses the same
content in one column. Guidance is public and does not request an account or claim
that the visitor already has Premium access.

`scripts/premium-guide.mjs` reads the App's `PremiumBenefit` enum and its actual
`title`/`summary` bindings in
`application/lib/features/billing/widgets/premium_benefits_panel.dart`, then the
same Korean/English ARB strings used by that screen. It does not copy purchase
success messages describing already activated access. No App entitlement,
purchase, subscription policy, legal content or native UI is changed.

Builds with the registered App sibling automatically consume its current source.
`node scripts/premium-guide.mjs` updates the committed hash-bound
`data/app-premium-guide.json` input for standalone integration builds without an
App checkout. `--check` rejects drift; the required check runs it. A new benefit or
missing translation fails instead of silently omitting guidance. Company builds
publish the same safe guide receipt under `/premium-guide-source.json`.

This shares source at build/publication time. It does not add a CMS, background
sync, live polling or duplicate runtime storage. Updated App copy reaches the
company site with its next validated company build/deployment. The company guide
does not change the existing independently authored Studio billing overview.

Verification: exact App key/text parity, missing-binding rejection, escaped
localized content, both product CTA destinations, removed sentence, generated
page contracts, mobile/desktop action layout, public guide navigation and return.
