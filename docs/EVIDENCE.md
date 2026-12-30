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