## Summary

<!-- What does this PR change and why? -->

## Type of Change

- [ ] Frontend / UI (`frontend/`)
- [ ] CI/CD Workflow (`.github/workflows/`)
- [ ] Infrastructure / Terraform (`terraform/`)
- [ ] Documentation / Governance (`docs/`, `README.md`, `.github/`)
- [ ] Dependency update

## Test Evidence

<!-- Paste CI results, local lint/build/test output, or screenshots -->
- [ ] `npm run lint` & `npm run build` & `npm test` pass (via `validate-frontend.yml`)
- [ ] `terraform fmt -check` & `terraform validate` pass (if `terraform/**` changed)

## Security & Infrastructure Impact

- [ ] No secrets, tokens, or credentials committed
- [ ] All third-party GitHub Actions are pinned to immutable 40-char commit SHAs (`SEC-02`)
- [ ] No unapproved `terraform apply`, IAM expansion, or AWS changes

## Rollback Plan

<!-- Standard: revert this PR on main and let deploy.yml redeploy (or restore portfolio-dist-<sha> / S3 object version) -->