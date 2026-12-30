# Evidence Register

This register describes evidence expected for defensible portfolio claims. Add actual run URLs, commit SHAs, timestamps and redacted artifacts as they are collected.

| Claim area | Evidence to retain | Documentation status |
|---|---|---|
| Frontend build | Frontend validation workflow run and commit SHA | Workflow and commands documented; attach current run evidence |
| Browser/accessibility tests | Playwright report and axe output | Test implementation documented; attach actual run artifact |
| AWS deployment | Deployment workflow run, S3 sync and invalidation results | Deployment path documented; attach successful run evidence |
| AWS identity | Redacted STS caller identity and verified trust policy | OIDC configuration documented; live account verification required |
| Infrastructure | Terraform plan and validation run | Workflow documented; attach actual plan/validation evidence |
| Container/Helm lab | Docker smoke output, Helm lint and rendered scan output | Workflow documented; attach actual run evidence |
| Synthetic monitoring | Scheduled workflow run and probe summary | Probe scope documented; attach recent successful run |
| Architecture | Source workflow, Terraform resources and current diagram | Diagram exists; reconcile DNS/edge annotations with live configuration |

## Screenshot policy

Use genuine screenshots or downloadable workflow artifacts from the relevant run. Do not fabricate dashboards, test output, deployment status or security findings.

Before publishing, redact AWS account IDs, role ARNs, distribution IDs, private endpoints, tokens, credentials and personal data. Include the run date and commit SHA in the evidence caption, and state exactly which test or control the screenshot demonstrates.

No screenshot is evidence solely because it looks plausible; it must be traceable to a real system or workflow run.
## Read-only live configuration verification — 2026-12-30

The following checks were performed against the connected AWS account and Cloudflare zone. These are control-plane observations, not proof of every user-facing behavior.

| Area | Observed evidence | Result / boundary |
|---|---|---|
| Public frontend | `https://jenidevops.in/` fetched successfully with portfolio content | HTTP content available; screenshot/visual browser QA remains pending |
| Cloudflare DNS | Apex CNAME points to `d3n8nd35qm5vvz.cloudfront.net`; `www` CNAME points to apex; both proxied | DNS records confirmed |
| Cloudflare zone settings | Always Use HTTPS on; Brotli on; HTTP/2 on; HTTP/3 on; minimum TLS 1.3; SSL mode Full | Zone settings confirmed |
| CloudFront | Distribution `E1P40QNZBIV4TP`, status Deployed; aliases apex and www; HTTP/2+3; ACM certificate; minimum TLS 1.2_2021; logging enabled | Live distribution configuration confirmed |
| S3 origin | `jeni-portfolio` in ap-south-1; all public-access blocks enabled; policy status non-public; AES256; versioning enabled; OAC-only GetObject policy | Live bucket controls confirmed |
| GitHub OIDC | AWS provider `token.actions.githubusercontent.com`; audience `sts.amazonaws.com`; trust subject limited to `repo:jenidevops30/portfolio:environment:production` | Live role trust confirmed |
| Deployment IAM | Attached policy grants S3 ListBucket/GetBucketLocation, PutObject/DeleteObject/AbortMultipartUpload and CloudFront CreateInvalidation scoped to distribution | Live policy confirmed; delete permission is required by workflow sync `--delete` |
| CloudWatch | `jenidevops-portfolio-cf-5xx-high` exists, threshold 1.0 over 300s, state OK, actions enabled | Alarm exists and currently OK |
| Dashboard | `jenidevops-portfolio-dashboard` exists and references distribution metrics and alarm | Dashboard exists |
| SNS | `jenidevops-portfolio-alerts` email subscription is confirmed | Subscription confirmed; inbox delivery not tested |
| Terraform Cloud | Repository config declares workspace `jeni/portfolio`; workflow uses `TF_API_TOKEN` separately from AWS OIDC | Source-level configuration; workspace state not queried |

### Outstanding validation

- No GitHub Actions run is associated with the latest documentation commit. The deploy workflow is push-to-main and must not be triggered against production merely for documentation QA.
- The Terraform validation workflow is configured for pull requests; no PR has been opened. No workflow run should be claimed as passed.
- Visual browser QA and fresh screenshots remain pending because the browser automation session could not start.
- Cloudflare and AWS checks were read-only; no cloud configuration was modified.
