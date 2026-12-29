# Hardening a Static AWS Portfolio: Zero-Downtime CloudFront OAC, S3 Lockdown & GitHub OIDC

*Draft prepared for Hashnode — verified against production changes deployed on 29 December 2026.*

## Why I Audited My Own Portfolio

My portfolio (`https://jenidevops.in`) started like many static AWS sites: an S3 bucket in website-hosting mode behind CloudFront, public-read bucket policies, and long-lived IAM access keys in GitHub Secrets.

It worked — until a read-only audit surfaced the gaps:

- S3 bucket `jeni-portfolio` (`ap-south-1`) had all four Public Access Block flags set to `false` and a `"Principal": "*"` `s3:GetObject` bucket policy.
- CloudFront `E1P40QNZBIV4TP` pointed at the **HTTP-only S3 website endpoint** without Origin Access Control (OAC).
- CloudFront attached `Managed-SimpleCORS` only — no HSTS, `X-Frame-Options`, `X-Content-Type-Options`, or `Referrer-Policy`.
- A legacy IAM user (`github-actions-deployer`) still held an **active** access key (`AKIA...`) with `cloudfront:CreateInvalidation` widened to `Resource: "*"`.
- GitHub `main` branch protection was disabled, and `snyk/actions/node` referenced a mutable `@master` branch.

## Step 1: Zero-Downtime CloudFront OAC Migration

Switching directly from a public S3 website endpoint to a locked-down S3 REST origin can cause 403 errors if done in the wrong order. Here is the exact sequence that kept `jenidevops.in` at `200 OK` throughout:

1. **Back up live state** — saved `get-distribution-config` and `get-bucket-policy` locally before touching anything.
2. **Create OAC** (`jeni-portfolio-s3-oac`, `s3`, `sigv4`, `always`).
3. **Create a CloudFront Response Headers Policy** (`jeni-portfolio-security-headers`) setting:
   - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY`
   - `Referrer-Policy: strict-origin-when-cross-origin`
4. **Add the OAC bucket policy statement alongside the existing policy** (transitional step — do **not** add `DenyInsecureTransport` yet while CloudFront still talks HTTP to the website endpoint!).
5. **Update CloudFront** to use the S3 REST origin (`jeni-portfolio.s3.ap-south-1.amazonaws.com`), attach the OAC and response headers policy, and **explicitly set `DefaultRootObject: "index.html"`** (website endpoints hide the fact that this was empty!).
6. **Wait for `Deployed` and verify** `200 OK` on `/`, `/robots.txt`, `/sitemap.xml`, and `/resume.pdf`, plus all four security headers.
7. **Lock down S3:** remove `"Principal": "*"`, add `DenyInsecureTransport` (`aws:SecureTransport = false`), and set all four Public Access Block flags to `true`.
8. **Confirm isolation:** direct requests to `https://jeni-portfolio.s3.ap-south-1.amazonaws.com/index.html` now return **`403`**, while `https://jenidevops.in/` returns **`200`**.

## Step 2: Retiring Static IAM Keys via GitHub OIDC

- Verified via **CloudTrail** that every deployment since `2026-12-24` used temporary STS credentials (`ASIA...`) assumed through OIDC (`repo:jenidevops30/portfolio:ref:refs/heads/main`).
- The legacy static key (`github-actions-deployer`) had last been used on `2026-12-23` — right before OIDC cutover.
- Set the legacy key to **`Inactive`** (reversible bake period before deletion) and removed `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, and duplicate `AWS_REGION` from GitHub Secrets.

## Step 3: CI/CD & Repository Governance

- Enabled **`main` branch protection** requiring PRs, conversation resolution, and passing `Lint and production build` + `Format and Validate` checks.
- Pinned `snyk/actions/node` from `@master` to a full commit SHA.
- Split `aws s3 sync` with explicit `Cache-Control` headers (`immutable` for hashed `/assets/*`, `max-age=0, must-revalidate` for root HTML/metadata files) and added a `concurrency` guard on `main` deploys.
- Resolved all 14 dev/build-time `npm audit` vulnerabilities to **`0 vulnerabilities`** (`npm audit fix`, no `--force`).

## Lessons Learned

1. **Always check `DefaultRootObject`** before moving off an S3 website endpoint.
2. **Never add `DenyInsecureTransport` before CloudFront finishes switching** from `http-only` website origin to the S3 REST origin.
3. **Check CloudTrail before deleting old IAM keys** — `AccessKeyLastUsed` alone only tells you a date, not whether OIDC has already replaced the caller.
4. **Watch layered CDNs** — Cloudflare sitting in front of CloudFront kept `/favicon.svg` cached for 4 hours even after CloudFront invalidation.
