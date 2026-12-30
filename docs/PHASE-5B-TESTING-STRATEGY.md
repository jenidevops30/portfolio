# Phase 5B — Automated Testing Strategy

This portfolio uses a lean 3-tier testing pyramid designed for fast feedback and low maintenance:

1. **Tier 1 — Fast Static & Build Smoke Checks (`< 15s`, blocking on every PR)**
   - `npm run lint` (`eslint .`)
   - `npm run build` (`vite build`)
   - `npm test` (`node scripts/smoke-check.mjs`): verifies built assets (including `diagrams/portfolio-delivery-architecture.svg`), valid `JSON.parse` on JSON-LD, SEO tags, Cloudflare Web Analytics beacon, branded `favicon.svg`, and dead-link regression check.

2. **Tier 2 — Browser E2E & Automated Accessibility (`@playwright/test` + `@axe-core/playwright`)**
   - `npm run test:e2e`: runs headless Chromium against local `vite preview` (external third-party origins aborted for deterministic CI).
   - Verifies zero page/console/local-asset errors, section visibility, `rel="noopener noreferrer"` on `_blank` links, valid contact links, zero horizontal overflow (`320px`/`375px`/`1440px`), mobile menu toggle, keyboard tab focus, and zero `critical`/`serious` WCAG 2.1 A/AA Axe violations.
   - *Note:* Automated Axe checks catch common issues but do **not** guarantee full WCAG compliance; periodic manual keyboard and screen-reader testing remains necessary.

3. **Tier 3 — Post-Deploy & Scheduled Live Verification**
   - `deploy.yml` post-deploy smoke test + daily `synthetic-smoke-check.yml` (`200`/`404` + 5 security headers).

## Running Locally

```bash
cd frontend
npm ci
npm run lint && npm run build && npm test
npx playwright install chromium   # one-time
npm run test:e2e
```

## Visual Regression

Intentionally deferred: snapshot diffs across OS font renderers create noisy false positives for a solo static portfolio. Layout overflow assertions + manual PR visual review provide proportional coverage.
