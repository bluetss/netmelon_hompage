# Shared Premium guidance

The company product comparison removes the shared-allowance/credit sentence and
keeps Subscribe to Premium and Premium benefits in the same action group. Desktop
places both below the message; mobile retains the existing below-comparison action
group and wrapping. The first-sign-up advanced-voice trial footnote remains.

`/premium` and `/en/premium` use the company document shell, typography, theme,
locale controls and navigation. Guidance is public and does not request an account
or claim that the visitor already has Premium access.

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
