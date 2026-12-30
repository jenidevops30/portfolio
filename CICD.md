# CI/CD Pipeline — jenidevops.in

This document describes the workflow definitions in \`.github/workflows/\`. Workflow YAML is the source of truth; re-check it when documenting future pipeline changes.

## Workflow inventory

| Workflow | Trigger | Purpose |
|---|---|---|
| \`deploy.yml\` | Push to \`main\` | Build and deploy the portfolio to S3/CloudFront |
| \`validate-frontend.yml\` | Pull request targeting \`main\` | Lint, build, smoke test, Playwright and axe checks |
| \`validate-terraform.yml\` | PR/push affecting Terraform or workflow; manual dispatch | Terraform format/init/validate, advisory IaC scan and plan |
| \`validate-cloud-native.yml\` | PR/push affecting cloud-native files or workflow; manual dispatch | Docker/Helm validation and advisory scans |
| \`synthetic-smoke-check.yml\` | Daily schedule and manual dispatch | HTTP endpoint and security-header probes |

## Production deployment flow

The \`deploy.yml\` workflow runs on pushes to \`main\`.

\`\`\`text
Push to main
    |
Checkout (SHA-pinned action)
    |
Node.js 22 + npm cache
    |
npm ci -> lint -> build -> npm test
    |
Upload build artifact
    |
Snyk dependency scan (blocking step)
    |
Lighthouse CI (continue-on-error; advisory)
    |
GitHub OIDC -> AWS STS
    |
Verify caller identity
    |
S3 sync (assets and remaining build output)
    |
CloudFront invalidation
    |
Post-deploy HTTP checks
    |
Deployment job succeeds
    |
semantic-release job
\`\`\`

### Step behavior

- Lint, build, smoke test and Snyk are ordinary steps without \`continue-on-error\`; a failure prevents later deployment steps from running.
- Lighthouse explicitly uses \`continue-on-error: true\`, so its failure does not block deployment.
- S3 sync uses \`--delete\`. Objects not present in the local build can be removed from the target. Verify bucket identity and sync scope before changing or reproducing this command.
- Post-deployment checks probe the root page, \`robots.txt\` and \`sitemap.xml\`. They do not prove every route, asset or browser interaction works.
- The release job runs after successful deployment and has write permissions for repository contents and issues.

## AWS authentication and GitHub environment

The deploy job requests \`id-token: write\` and invokes \`aws-actions/configure-aws-credentials\` with the \`AWS_ROLE_ARN\` secret and \`AWS_REGION\` variable. The job declares the GitHub environment \`production\`.

The Terraform IAM trust policy currently uses this subject:

\`\`\`text
repo:jenidevops30/portfolio:environment:production
\`\`\`

This is environment-scoped, not a direct \`refs/heads/main\` subject. Verify GitHub environment protection rules and the live AWS trust policy before describing branch restrictions or approvals as enforced.

Required settings referenced by the deployment workflow:

| Type | Name | Purpose |
|---|---|---|
| Secret | \`AWS_ROLE_ARN\` | IAM role ARN to assume |
| Variable | \`AWS_REGION\` | AWS region |
| Variable | \`S3_BUCKET\` | Optional target bucket; workflow has a fallback |
| Secret | \`CLOUDFRONT_DISTRIBUTION_ID\` | Distribution to invalidate |
| Secret | \`SNYK_TOKEN\` | Snyk authentication |
| Variable | \`CLOUDFRONT_URL\` | Optional origin URL for post-deploy checks; workflow has a fallback |

Configure values under **Repository → Settings → Secrets and variables → Actions**. Never put credentials or tokens in repository variables or source files.

### AWS prerequisites

- An IAM OIDC provider for \`token.actions.githubusercontent.com\`.
- Audience \`sts.amazonaws.com\`.
- An IAM role trust condition matching the repository and \`production\` environment.
- Permissions for the required S3 bucket/object operations and CloudFront invalidation.
- A GitHub environment named \`production\`.

Validate the actual AWS role trust policy and attached permissions before relying on them.

## Terraform validation and plan

The Terraform workflow runs:
1. \`terraform fmt -check -recursive\`
2. \`terraform init -backend=false -input=false\`
3. \`terraform validate\`
4. Trivy configuration scan for HIGH/CRITICAL findings (advisory, \`exit-code: "0"\`).

On push to \`main\` or manual dispatch, a separate plan job assumes the configured AWS plan role through OIDC, initializes Terraform and runs \`terraform plan\`. The workflow does not run \`terraform apply\`.

The Terraform configuration declares a Terraform Cloud organization/workspace. The workflow also references \`TF_API_TOKEN\` for Terraform CLI authentication. Confirm the workspace's actual backend and run configuration before assuming the GitHub job's plan is the only plan execution path.

## Cloud-native validation

The cloud-native workflow:
- Builds the Docker image from \`cloud-native/docker/Dockerfile\`.
- Starts the container with a read-only root filesystem and temporary writable mounts.
- Checks the container UID and \`/healthz\` response.
- Runs Trivy image scan in advisory mode.
- Lints Helm chart values and renders Kubernetes manifests.
- Runs Trivy manifest scan in advisory mode.

These checks validate build artifacts and rendered configuration. They do not demonstrate a live Kubernetes deployment.

## Scheduled synthetic checks

The scheduled workflow probes the configured CloudFront URL for the root page, architecture SVG, \`robots.txt\`, \`sitemap.xml\`, \`resume.pdf\` and an intentionally missing path expected to return 404. It also checks selected HTTP security headers.

This is a limited synthetic check, not a full user-journey or multi-region availability test.

## Local validation

\`\`\`bash
cd frontend
npm ci
npm run lint
npm run build
npm test
npx playwright install --with-deps chromium
npm run test:e2e
\`\`\`

Terraform validation:

\`\`\`bash
cd terraform
terraform fmt -check -recursive
terraform init -backend=false -input=false
terraform validate
\`\`\`

Do not run \`terraform apply\` or \`terraform destroy\` as a validation shortcut.

## Failure handling and evidence

For each reported result, retain the workflow URL, run ID, commit SHA, branch, timestamp, job/step name and test/scanner artifact. Record whether the check was blocking or advisory.

A failed advisory scan must still be triaged. A successful deployment is not evidence that every advisory scan passed.

## Operational cautions

- Do not add long-lived AWS access keys as a workaround for OIDC failures.
- Do not broaden the deployment role to administrator access to resolve permission errors.
- Treat \`aws s3 sync --delete\` as destructive and verify target identity/scope.
- Review the generated Terraform plan before any infrastructure apply. Apply requires an explicit operator decision.
- Do not publish raw AWS account IDs, role ARNs, distribution IDs, tokens or sensitive workflow output.

**Source of truth:** \`.github/workflows/*.yml\`, \`frontend/package.json\` and \`terraform/*.tf\`.
