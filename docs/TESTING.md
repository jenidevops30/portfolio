# Testing and Validation

## Frontend checks

Run this block from the repository root:

```bash
cd frontend
npm ci
npm run lint
npm run build
npm test
```

| Check | Command | What it establishes |
|---|---|---|
| Dependency install | `npm ci` | Installs committed lockfile dependency graph |
| Lint | `npm run lint` | Runs ESLint against frontend source |
| Production build | `npm run build` | Produces Vite build output in `dist/` |
| Smoke test | `npm test` | Runs the repository's Node smoke-check script |

## Browser and accessibility tests

```bash
# Run from the repository root
cd frontend
npx playwright install --with-deps chromium
npm run test:e2e
```

The Playwright suite is defined in `frontend/e2e/` and configured through `frontend/playwright.config.js`. The suite integrates axe-core checks. A passing automated accessibility scan does not establish full WCAG conformance; manual keyboard, screen-reader and content review may still be required.

## Terraform checks

```bash
# Run from the repository root
cd terraform
terraform fmt -check -recursive
terraform init -backend=false -input=false
terraform validate
```

The GitHub workflow additionally runs Trivy configuration scanning in advisory mode. Its configured `exit-code: "0"` means findings do not fail the job. Treat scan output as findings to review, not a blocking policy gate.

On push to `main` or manual dispatch, the workflow runs an authenticated plan. It does not apply infrastructure.

## Cloud-native lab checks

The cloud-native workflow builds the Docker image, starts it with a read-only root filesystem and temporary writable mounts, checks the configured non-root UID and `/healthz` response, runs an advisory Trivy image scan, lints Helm chart values, renders Kubernetes manifests and runs an advisory Trivy manifest scan.

These checks validate build artifacts and rendered configuration. They do not prove a live Kubernetes deployment or production workload behavior.

## Synthetic monitoring

The scheduled workflow checks selected HTTP status codes and response headers against the configured CloudFront URL. It runs daily and can also be manually dispatched.

A green run confirms only that the selected probes passed at that time. It is not a comprehensive browser test, penetration test, multi-region test or SLO measurement.

## Evidence requirements

For every test result used in a portfolio claim, retain workflow run URL, commit SHA, run timestamp, job/step name, test output or artifact, test scope and skipped/failed checks.

Do not convert a test suite's existence into a claim that the suite passed. Do not claim a test covers behavior that it does not exercise.
