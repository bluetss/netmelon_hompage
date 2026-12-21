# Shared Premium guidance

The company product comparison removes the shared-allowance/credit sentence and
keeps Premium benefits on the left and Subscribe to Premium on the right. Studio
and Premium use the same `company-action-pair` component: equal-width columns,
48px minimum height, shared spacing and mobile label wrapping. Desktop places the
pair below the message; mobile retains the below-comparison action group. The
first-sign-up advanced-voice trial footnote remains.

Stacked action groups are centred as a whole at widths up to 800px and in
portrait orientation, including 900–930px tablet/browser windows. This matches
the chapter layout breakpoint. Wide landscape keeps message-aligned actions.

`/premium` and `/en/premium` use the company shell, typography, theme, locale
controls and navigation. Guidance is public and does not request an account or
claim that the visitor already has Premium access.

## Premium introduction, 2026-12-21

The user approved benchmarking the actual desktop/mobile
[YouTube Premium](https://www.youtube.com/premium) and
[Music Premium](https://www.youtube.com/musicpremium) landing pages. Their observed
sequence is a focused promise and subscription action, visual benefit chapters,
membership comparison, repeated subscription entry and FAQ. The previous compact
benefit list is replaced with the existing company card-transition composition.

Ten cards: opening promise with real App screenshots, ad-free training, advanced
voice access, lock-screen/background playback, offline training, personal Studio
creation, the training agent, Free/Premium comparison and credits, FAQ, and a final
subscription action. Desktop scenes pair the message with a large App recording;
mobile stacks the same content with complete frames. The design uses existing
company fonts, spacing, surfaces, device frames and paired action components.

`premium-story.mjs` composes the page. `premium-comparison.mjs` supplies the exact
same table and advanced-voice trial footnote to both the product card and this
page. No additional subscription plan, price or full-Premium free trial is
invented. Prices and billing periods remain on the App purchase screen.

Existing silent captures `shadow`, `lock-screen`, `offline-play`,
`studio-personal` and `agent-character` are reused; no new paid creation or native
build is needed for this Web-only composition. The advanced-voice chapter uses
the actual training screenshot as an illustration. It is not a new voice-quality
test or an audio comparison. Studio capture provenance remains in
`docs/media/studio-personal-capture.json`.

`premium-story.js` starts only the film in the currently uncovered card, pauses
covered/hidden films, preserves a manual pause, and defaults to captured posters
under reduced motion. Each recording has a usable play/pause control. It uses
existing scroll, resize, visibility, media and click events, with no polling,
timers, background requests or new worker. The shared tall-card entry hold also
applies to these chapters so a small viewport does not initially clip the copy.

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
localized content, ten complete chapters, five films, shared table/trial reference,
both product CTA destinations, removed sentence, page contracts, mobile/desktop
action size and order, FAQ and return navigation. `verify-premium-guide.mjs`
checks composition; `verify-premium-story-media.mjs` checks real decoded playback,
manual pause/resume, stopping on departure, one active film and reduced motion.
Both support the existing local artifact fixture or `--live` for actual staging.
Optional screenshot timeouts are recorded separately from functional evidence.
