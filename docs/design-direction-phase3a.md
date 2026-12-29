# Phase 3A — Design Direction (Technical-Editorial)

## Aesthetic Foundation
- **Identity:** Cloud & DevOps Engineering — calm, precise, credible, technical-editorial.
- **Canvas:** Dark technical-console foundation (`--color-page: #0a0b0d`, `--color-surface: #0f1113`, `--color-surface-raised: #14171a`).
- **Accent:** Restrained teal (`--brand-primary: #3ec9a8`, `--brand-secondary: #3bb3b7`).
- **Typography:** `DM Sans` (body/UI) + `Manrope` (display/headings) via non-blocking Google Fonts; `SFMono-Regular` / `Consolas` monospace for technical indices.
- **Texture:** Subtle CSS-only architectural grid overlay in the hero (`opacity <= 0.04`), zero heavy decorative assets, zero neon glows, zero fake terminal metrics.

## Increment 1 Scope (this PR)
1. **Single source of truth for tokens:** Alias legacy `App.css` `:root` variables directly to `design-tokens.css` semantic tokens.
2. **Active section indicator in Navigation:** Lightweight `IntersectionObserver` in `Navbar.jsx` setting `aria-current="location"` and a subtle teal indicator on desktop & mobile links.
3. **Subtle Hero texture:** Restrained CSS-only radial grid behind `#hero` (0 bytes network cost, 0 CLS).
4. **Motion & Accessibility:** Keep canonical `@media (prefers-reduced-motion: reduce)` in `design-tokens.css`, preserve `>= 44×44px` touch targets, visible `:focus-visible` rings, and semantic heading hierarchy.

## Preserved Content
No changes to verified professional claims, employment history, project descriptions, metrics, resume, or AWS infrastructure.
