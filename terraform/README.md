# Terraform Infrastructure — jenidevops.in

This directory defines AWS infrastructure for the static portfolio site and selected operational visibility resources. Review Terraform source and plan output before making changes.

## Scope

The configuration includes:
- A private S3 bucket with public access blocked.
- S3 versioning, server-side encryption and lifecycle handling for noncurrent versions.
- CloudFront distribution and Origin Access Control (OAC) for private S3 origin access.
- CloudFront response security headers and HTTPS redirection.
- IAM role and policy for GitHub Actions OIDC deployment.
- Optional S3/CloudFront logging resources.
- CloudWatch dashboard, 5xx alarm and SNS notification resources.
- Optional management-event CloudTrail configuration.

The configuration declares Terraform Cloud organization \`jeni\` and workspace \`portfolio\` in \`main.tf\`.

## Files

| File | Responsibility |
|---|---|
| \`main.tf\` | Terraform/provider requirements, Terraform Cloud workspace and AWS provider aliases |
| \`variables.tf\` | Input variables |
| \`s3.tf\` | S3 bucket, access block, encryption, versioning, policy and lifecycle |
| \`cloudfront.tf\` | OAC, distribution, HTTPS behavior and response headers |
| \`iam.tf\` | GitHub Actions OIDC role and deployment policy |
| \`logs.tf\` | Optional log bucket and policies |
| \`observability.tf\` | CloudWatch/SNS and optional CloudTrail resources |
| \`outputs.tf\` | Exported values |

## Prerequisites

- Terraform CLI compatible with the version constraint in \`main.tf\`.
- AWS account access sufficient for the selected Terraform operations.
- Terraform Cloud access to organization \`jeni\` and workspace \`portfolio\`.
- Required Terraform Cloud workspace variables and AWS provider credentials configured through an approved secure mechanism.
- GitHub OIDC provider and environment configuration for deployment, where using GitHub Actions.

Do not create long-lived AWS access keys for GitHub Actions. The deployment workflow uses GitHub OIDC and temporary credentials.

## Initialize and validate

From the repository root:

\`\`\`bash
cd terraform
terraform version
terraform fmt -check -recursive
terraform init -backend=false -input=false
terraform validate
\`\`\`

The \`-backend=false\` initialization is suitable for syntax/provider validation without initializing the configured remote workspace. It is not a substitute for real workspace initialization or a plan against intended state.

## Plan against the configured workspace

Use an approved Terraform Cloud and AWS authentication context. Do not place tokens in shell history, source control or public logs.

\`\`\`bash
cd terraform
terraform init
terraform plan -input=false
\`\`\`

Review the full plan, especially:
- S3 bucket replacement, deletion and object lifecycle effects.
- CloudFront distribution changes and expected propagation.
- IAM trust and permission policy changes.
- Logging, CloudTrail, SNS subscription and CloudWatch alarm changes.
- Resource imports or state drift.

Do not apply a plan solely because validation passed. An authorized operator must review the plan and explicitly approve infrastructure changes.

## GitHub Actions OIDC

The deploy workflow requests an OIDC token and assumes the role identified by the \`AWS_ROLE_ARN\` secret. The Terraform IAM trust policy currently constrains the subject to:

\`\`\`text
repo:jenidevops30/portfolio:environment:production
\`\`\`

The GitHub job uses the \`production\` environment. Validate the live trust policy, OIDC provider, environment settings and attached policy before treating this as an enforced security boundary.

The Terraform role policy is intended to scope permissions to listing the portfolio bucket, writing/deleting objects within that bucket (the workflow uses \`aws s3 sync --delete\`) and creating invalidations for the configured CloudFront distribution.

## Security properties defined in code

- S3 public access is blocked.
- CloudFront OAC is used for signed S3 origin requests.
- S3 default server-side encryption is configured with AES-256.
- S3 versioning is enabled.
- The bucket policy denies insecure transport.
- CloudFront redirects viewers to HTTPS.
- A response headers policy configures HSTS, content-type protection, frame protection, referrer policy and Permissions-Policy.

These are code-level configuration claims. They do not independently prove the live account matches Terraform state or that every control is effective at runtime.

## State and secrets

- Keep Terraform state in the configured remote workspace.
- Never commit \`.tfstate\`, plan files containing sensitive values, Terraform Cloud tokens, AWS credentials or private variable values.
- Use Terraform Cloud sensitive variables or another approved secret store for sensitive inputs.
- Use least-privilege AWS credentials for Terraform operations.
- Review provider and module lockfiles when updating dependencies.

## Destruction and recovery

\`terraform destroy\` can remove live infrastructure and disrupt the public site. Do not run it as a cleanup or troubleshooting shortcut. Any destructive change requires an explicit change plan, impact review, backup/recovery consideration and operator approval.

S3 versioning may help recover prior object versions, but it is not a complete disaster-recovery strategy. Recovery procedures must be tested independently.

## CI workflow

\`.github/workflows/validate-terraform.yml\` runs format, initialization without backend, validation and an advisory Trivy configuration scan. Push/manual runs additionally execute an authenticated Terraform plan. The workflow does not automatically apply infrastructure changes.

See [CI/CD documentation](../CICD.md) and [Deployment](../docs/DEPLOYMENT.md).
