# Engineering Decisions

This document records implementation decisions visible in the repository. It is not a substitute for a formal ADR history; add dated ADRs when a decision materially changes system architecture.

## ED-001: Static frontend delivery

**Decision:** Build the frontend as static assets with Vite and serve them through S3 and CloudFront.

**Rationale:** The portfolio is primarily content and client-rendered UI. Static hosting reduces the need to operate application servers for the public site.

**Trade-offs:** Dynamic server-side functionality requires a separate backend/service. Cache behavior and asset naming must be handled carefully during releases.

## ED-002: Private S3 origin with CloudFront OAC

**Decision:** Keep the S3 bucket private and allow CloudFront origin reads through Origin Access Control.

**Rationale:** The public entry point is the CDN; the bucket should not be directly exposed for anonymous reads.

**Trade-offs:** Origin policy and distribution configuration are coupled. Incorrect OAC or bucket policy changes can make the site unavailable.

## ED-003: GitHub Actions OIDC for AWS deployment

**Decision:** Use GitHub Actions OIDC to assume an AWS IAM role with temporary credentials.

**Rationale:** Avoids storing long-lived AWS access keys in GitHub.

**Trade-offs:** Security depends on the OIDC provider, trust conditions, GitHub environment configuration and IAM policy scope. These must be reviewed together.

## ED-004: Content-aware cache headers

**Decision:** Upload Vite assets with long-lived immutable caching and other build output with revalidation-oriented cache control.

**Rationale:** Content-versioned assets can be cached aggressively while HTML should refresh promptly to reference the latest build.

**Trade-offs:** If asset filenames are not content-versioned, immutable caching can leave clients with stale content. Review build output and upload paths after Vite configuration changes.

## ED-005: Separate validation workflows

**Decision:** Keep frontend, Terraform and cloud-native lab validation in separate workflows.

**Rationale:** Path-specific validation avoids running unrelated checks for every change and keeps responsibilities visible.

**Trade-offs:** Cross-cutting changes may require multiple workflows. Branch protection should require appropriate checks, but actual repository rules must be verified before claiming they are enforced.

## ED-006: Advisory infrastructure/container scans

**Decision:** Current Trivy IaC, image and rendered-manifest scans use \`exit-code: "0"\`.

**Rationale:** Findings can be surfaced without immediately blocking validation while the scan integration is operated.

**Trade-offs:** Findings do not fail the job. This is not an enforced security gate and creates a risk that vulnerabilities are merged unless findings are triaged through another process.
