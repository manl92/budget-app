# Product

## Register

product

## Users

A single household (Lithuanian-speaking, budgets in EUR) managing monthly money on an iPhone 14 Plus (430px viewport). Used daily for quick transaction entry and weekly for assigning money to categories. One-handed, on-the-go usage; the app is installed to the home screen as a PWA and must feel native.

## Product Purpose

A personal YNAB clone: zero-based envelope budgeting. Every euro of income gets assigned to a category; spending draws categories down; unspent money rolls over month to month. Success = the user trusts the numbers enough to abandon YNAB. Backed by Supabase, deployed on Vercel.

## Brand Personality

Calm, precise, native. The interface should disappear into the task — numbers are the heroes, motion confirms state changes, nothing decorative. Reference: current YNAB iOS dark theme (user-provided screenshots are the canonical visual reference).

## Anti-references

- Generic fintech dashboard aesthetics (navy + gold, hero metrics, gradient cards)
- Web-feeling UI: visible scrollbars, hover-dependent affordances, dialogs that don't slide
- Spreadsheet density; this is a phone app, rows are tap targets ≥44px

## Design Principles

1. **Match the screenshots, not memory.** The user's YNAB iOS screenshots define layout, spacing, and color; deviations need a reason.
2. **Numbers are state.** Balances animate when they change (count-up), pills change color by status; the user reads health at a glance.
3. **Motion confirms, never decorates.** Spring sheets, eased progress fills, collapse animations — all tied to user actions or data arrival.
4. **Native-first ergonomics.** Safe areas respected, no zoom traps, native date wheel, swipe gestures, 44px targets.
5. **Optimistic and instant.** Every mutation updates the UI immediately; Supabase syncs behind.

## Accessibility & Inclusion

- Body/labels ≥4.5:1 contrast on dark navy surfaces; pill text ≥4.5:1 on filled pills
- Every animation has a `prefers-reduced-motion` fallback (instant/crossfade)
- Tap targets ≥44px; zoom not disabled
