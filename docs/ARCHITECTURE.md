# Architecture — jenidevops.in

## System context

The portfolio is a static frontend delivered through a CDN. Source and delivery automation are maintained in GitHub. Terraform defines AWS hosting and selected operational resources.

## Delivery path

\`\`\`text
Developer change -> GitHub repository -> GitHub Actions
  -> npm ci -> ESLint -> Vite build -> smoke test -> Snyk
  -> GitHub OIDC -> AWS STS -> S3 sync -> CloudFront invalidation
  -> post-deployment HTTP checks
\`\`\`

## User request path

\`\`\`text
Browser -> Cloudflare DNS/proxy (apex and www proxied) -> CloudFront distribution
  -> HTTPS redirect + response security headers
  -> Origin Access Control (SigV4)
  -> Private S3 bucket
  -> static HTML, JavaScript, CSS and public assets
\`\`\`

The SVG diagram is stored at \`frontend/public/diagrams/portfolio-delivery-architecture.svg\`. Verify DNS and edge routing against current DNS/Cloudflare configuration before making detailed routing claims.

## Components

| Component | Responsibility | Source |
|---|---|---|
| React/Vite frontend | Renders portfolio pages and project content | \`frontend/src/\`, \`frontend/package.json\` |
| GitHub | Source control and review boundary | Repository settings and Git history |
| GitHub Actions | Build, validation and delivery automation | \`.github/workflows/\` |
| GitHub OIDC | Issues workload identity token to workflow | Workflow permissions and AWS IAM trust |
| AWS STS | Exchanges OIDC token for temporary role credentials | AWS IAM identity provider and role |
| IAM deployment role | Limits S3 sync and CloudFront invalidation operations | \`terraform/iam.tf\` plus live IAM policy |
| S3 | Stores static site output privately | \`terraform/s3.tf\` |
| CloudFront | Serves cached content and accesses S3 through OAC | \`terraform/cloudfront.tf\` |
| CloudWatch/SNS | Dashboard, 5xx alarm and notification resources | \`terraform/observability.tf\` |
| Terraform Cloud | Workspace/state management declared by configuration | \`terraform/main.tf\` |

## Trust boundaries

1. **Source and workflow:** Changes merged to \`main\` can trigger production deployment. Repository write access and review controls are security-sensitive.
2. **GitHub-to-AWS identity:** The workflow requests an OIDC token. AWS trust conditions should be restricted to the exact repository and intended GitHub environment.
3. **Deployment permissions:** The role should only perform required S3 synchronization and CloudFront invalidation. The use of \`--delete\` means S3 delete permission is part of its impact.
4. **Origin:** S3 public access is blocked and CloudFront OAC is used for origin reads. Validate the deployed bucket policy and distribution.
5. **Observability:** CloudWatch and SNS resources are defined in Terraform, but alarm effectiveness depends on deployed resources, metrics, subscriptions and successful notification delivery.

## Caching

The deployment workflow uploads the \`assets\` prefix with long-lived immutable cache control and uploads remaining build output with revalidation-oriented cache control. CloudFront invalidation is requested after synchronization.

This assumes Vite-generated asset names are content-versioned. If asset naming or upload layout changes, review cache headers and invalidation behavior together.

## Availability and monitoring

The repository includes a scheduled synthetic workflow, CloudWatch dashboard and 5xx alarm resources, and GitHub Actions run status/test artifacts. These are complementary signals. The scheduled check is not a full availability SLO, and Terraform declarations alone do not prove alert delivery or recovery readiness.

## Change control

1. Update Terraform/workflow source alongside architecture documentation.
2. Run relevant validation workflows.
3. Review Terraform plan for infrastructure changes.
4. Confirm deployed behavior using read-only checks and workflow evidence.
5. Update the SVG and this document if architecture changed. Live checks on 2026-12-30 confirmed CloudFront distribution E1P40QNZBIV4TP is Deployed, uses an ACM certificate with minimum TLS 1.2_2021, HTTP/2+3 and logging. S3 bucket jeni-portfolio is in ap-south-1, blocks public access, reports a non-public policy, uses AES256 and versioning, and grants CloudFront OAC read access. The GitHub deployment role trust is restricted to repo:jenidevops30/portfolio:environment:production; its attached policy grants S3 sync and CloudFront invalidation actions. CloudWatch 5xx alarm is present and OK, the dashboard exists, and the SNS email subscription is confirmed. Inbox delivery was not independently tested.
6. Record commit SHA and validation evidence.

Do not add components to this diagram solely because they are planned or common in similar systems.
