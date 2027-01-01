# Security Model — jenidevops.in

## Security objectives
- Keep the S3 origin private and serve public content through CloudFront.
- Use short-lived AWS credentials for GitHub Actions deployment.
- Restrict deployment permissions to required resources and actions.
- Protect transport and configure baseline browser security headers.
- Avoid publishing credentials, tokens, account identifiers or sensitive operational output.

## Identity and access management
The deployment workflow requests a GitHub OIDC token and assumes the role configured by AWS_ROLE_ARN. The Terraform trust policy currently constrains the subject to the repository's production GitHub environment:

repo:jenidevops30/portfolio:environment:production

The Terraform deployment policy scopes access to the portfolio bucket and CloudFront distribution. It includes object deletion because deployment uses S3 sync with --delete.

Verify the live AWS OIDC provider, role trust policy, attached policies and GitHub environment configuration against Terraform. Source configuration is not proof of live-state parity.

## Data and origin protection
Terraform configures S3 public access blocking, CloudFront Origin Access Control for signed origin requests, AES-256 server-side encryption, S3 versioning and a bucket policy denying insecure transport. CloudFront redirects viewers to HTTPS.

The site is a static public portfolio. Public assets, including downloadable documents placed under the frontend public directory, should be treated as publicly accessible.

## Browser response protections
The CloudFront response headers policy configures Strict-Transport-Security, X-Content-Type-Options, X-Frame-Options, Referrer-Policy and Permissions-Policy.

The scheduled synthetic workflow checks selected headers. It does not validate all directives, browser enforcement behavior or the complete security posture.

## CI/CD security
- GitHub Actions permissions default to read-only where defined; jobs request additional permissions as needed.
- Workflow actions are pinned to commit SHAs in the current workflow files.
- Snyk dependency scanning is a blocking step in the deployment workflow.
- Trivy IaC, image and manifest scans are advisory because they use exit-code 0.
- Do not add long-lived AWS access keys as an OIDC workaround.
- Review changes to workflow permissions, third-party actions and deployment commands.

## Secrets and sensitive data
Never commit AWS credentials, Terraform Cloud tokens, Snyk tokens, Terraform state/plan files containing sensitive values, or unredacted operational identifiers in public evidence.

Use GitHub Actions secrets, Terraform Cloud sensitive variables or an approved secret manager.

## Threats and residual risks
| Threat | Current mitigation | Residual risk / verification |
|---|---|---|
| Public S3 origin exposure | Public access block and CloudFront OAC policy | Verify live bucket policy and access behavior |
| Credential leakage in CI | OIDC temporary credentials | Verify role trust and job permissions |
| Excessive deployment permissions | Scoped S3/CloudFront policy in Terraform | Review live policies and --delete impact |
| Vulnerable dependencies | Snyk scan | Review scan results and remediation |
| IaC/container misconfiguration | Trivy scans | Scans are advisory, not deployment gates |
| Browser-side abuse | Response security headers | Review actual responses and application behavior |
| Availability degradation | Synthetic checks and CloudWatch resources | Verify alert delivery, runbooks and recovery exercises |

## Vulnerability reporting
Follow the repository Security Policy. Do not disclose exploit details or sensitive data in public issues.