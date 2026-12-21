# Premium guide removal — 2026-12-21

The user explicitly removed the Premium guide action and the separate Korean and
English Premium pages. Their generators, runtime, styles, source snapshot, page
contracts and guide-only checks are removed. Existing history remains in Git.

The product comparison, advanced-voice trial footnote and subscription action
remain. The subscription action is the only action in the Premium product card.
Its availability marks use lightweight rounded SVG strokes, retaining accessible
Available/Unavailable labels. Studio paired actions and their portrait centring
remain unchanged.

Build regression checks reject the removed page artifacts and entry points.
Browser validation covers the lone subscription action, Studio paired alignment,
vector marks, themes and responsive widths; live removal checks require 404 for
/premium, /en/premium and /premium-guide-source.json.
