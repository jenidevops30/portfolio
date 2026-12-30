# Known Limitations and Verification Gaps

This document distinguishes implemented configuration from verified operational outcomes.

## CI/CD and security

- Trivy IaC, image and rendered Kubernetes manifest scans are advisory because their configured exit code is zero.
- Snyk in the production deployment workflow is a blocking step; verify the exact run output and token/configuration before claiming a scan passed.
- The existence of a scanner does not establish that all dependency or infrastructure risks are detected.
- GitHub environment protection and branch protection settings must be inspected in repository settings before describing them as enforced controls.
- IAM trust and permission policies must be compared with live AWS configuration.

## Deployment and recovery

- The application deployment workflow does not implement an automated rollback.
- S3 \`--delete\` synchronization can remove destination objects; verify target bucket and scope.
- S3 versioning is not a substitute for a tested restore procedure.
- Terraform plan validation does not prove apply success or live-state correctness.
- CloudFront changes can take time to propagate.

## Monitoring

- The scheduled synthetic workflow checks a limited set of URLs and response headers.
- It is not a full end-to-end user journey, multi-region probe, penetration test or availability SLO.
- CloudWatch alarm/dashboard definitions do not prove that metrics are present or notifications are successfully delivered.
- Alert response procedures and recovery exercises require separate operational evidence.

## Frontend quality

- Automated axe checks do not establish full WCAG conformance.
- Lighthouse results vary by run environment and must be cited with a specific report and timestamp.
- A successful build does not prove correct behavior across every browser, viewport or assistive technology.

## Claims requiring evidence before publication

Do not state the following as verified without fresh, attributable evidence:
- Full production readiness or compliance.
- A guaranteed availability percentage or SLO.
- Complete disaster recovery or tested rollback.
- Full WCAG 2.1 AA conformance.
- A passing security posture based only on workflow presence.
- Live monitoring in the UI unless displayed data is connected to a verified live source.

## Review process

Update this file when a limitation is resolved. A limitation can be closed only when implementation has changed and relevant verification evidence is recorded with a commit SHA and workflow/test reference.
