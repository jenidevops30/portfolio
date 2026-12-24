# CI/CD Pipeline — jenidevops.in

This document describes the deployment workflow currently defined in `.github/workflows/deploy.yml`. It is intentionally aligned to the repository configuration; it does not claim that optional scans are enforced deployment gates.

## 1. Trigger and execution environment

- **Trigger:** push to the `main` branch only.
- **Runner:** `ubuntu-latest`.
- **Node.js:** 22.
- **Package manager:** npm, using `npm ci` and the committed `frontend/package-lock.json`.
- **Build commands:** `npm run lint`, followed by `npm run build`.
- **Build output:** `frontend/dist/`.

The workflow does not currently declare `workflow_dispatch`, pull-request, tag, or scheduled triggers. It should therefore not be described as manually triggerable from the Actions UI.

## 2. Current pipeline flow

```text
Push to main
    |
    v
Checkout repository
    |
    v
Set up Node.js 22 + npm cache
    |
    v
npm ci
    |
    v
npm run lint
    |
    v
npm run build
    |
    +------------------------------+
    |                              |
    v                              v
Snyk dependency scan          Lighthouse CI audit
(non-blocking)                (non-blocking)
    |                              |
    +---------------+--------------+
                    |
                    v
Assume AWS role using GitHub OIDC
                    |
                    v
aws sts get-caller-identity
                    |
                    v
Sync frontend/dist to S3
                    |
                    v
Create CloudFront invalidation
                    |
                    v
Deployment job completes
                    |
                    v
Release job runs semantic-release
(continue-on-error: true)
```

### Workflow steps

| Step | Current implementation | Behaviour |
|---|---|---|
| Checkout | `actions/checkout@v4` | Checks out repository source |
| Node setup | `actions/setup-node@v4`, Node 22 | Configures Node and npm cache |
| Install | `npm ci` | Installs from the lockfile |
| Lint | `npm run lint` | A failure stops the deploy job |
| Build | `npm run build` | A failure stops the deploy job |
| Snyk | `snyk/actions/node@master` | Scans dependencies; failure is non-blocking |
| Lighthouse | `treosh/lighthouse-ci-action@v11` | Runs audit and uploads artifacts; failure is non-blocking |
| AWS authentication | `aws-actions/configure-aws-credentials@v4` | Assumes the configured role using OIDC |
| Identity check | `aws sts get-caller-identity` | Logs the assumed AWS identity |
| S3 deployment | `aws s3 sync frontend/dist s3://jeni-portfolio --delete` | Synchronizes build output to the bucket |
| CDN invalidation | `aws cloudfront create-invalidation` | Requests invalidation for `/*` |
| Release | `cycjimmy/semantic-release-action@v4` | Runs after deploy; failures are non-blocking |

## 3. GitHub Actions configuration

The current workflow reads these values:

| GitHub setting | Name | Used for |
|---|---|---|
| Repository secret | `AWS_ROLE_ARN` | IAM role ARN passed to the credentials action |
| Repository variable | `AWS_REGION` | AWS region passed to the credentials action |
| Repository secret | `CLOUDFRONT_DISTRIBUTION_ID` | CloudFront distribution ID |
| Repository secret | `SNYK_TOKEN` | Snyk authentication |

Configure them under **Repository → Settings → Secrets and variables → Actions**.

The current workflow references `${{ secrets.AWS_ROLE_ARN }}` for the role ARN. Do not move it to a repository variable without also changing and validating the workflow.

## 4. GitHub OIDC authentication

The deploy job declares:

```yaml
permissions:
  contents: read
  id-token: write
```

The AWS credentials action exchanges the GitHub Actions OIDC token for temporary AWS credentials. This avoids storing long-lived AWS access keys in the repository.

### AWS-side prerequisites

The AWS account must have a GitHub OIDC identity provider configured for:

- Provider URL: `https://token.actions.githubusercontent.com`
- Audience: `sts.amazonaws.com`

The IAM role trust policy should restrict assumption to the intended repository and branch, for example:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::<ACCOUNT_ID>:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          "token.actions.githubusercontent.com:sub": "repo:jenidevops30/portfolio:ref:refs/heads/main"
        }
      }
    }
  ]
}
```

Replace `<ACCOUNT_ID>` with the AWS account ID when validating the real policy. This is an illustrative trust-policy shape, not evidence that the deployed IAM role currently has this exact policy.

### Least-privilege permission review

Review the actual IAM role permissions independently. The deployment needs permissions sufficient to:

- List the target S3 bucket.
- Synchronize objects to the target bucket, including delete operations because the workflow uses `aws s3 sync --delete`.
- Create a CloudFront invalidation for the intended distribution.
- Allow the credentials action to assume the role through the trust relationship.

Avoid granting broad administrative permissions. Scope S3 actions to the portfolio bucket and CloudFront invalidation to the intended distribution wherever supported.

The current workflow also runs `aws sts get-caller-identity` after authentication. Use that step's output to confirm the assumed role during a deployment run.

## 5. Security and quality checks — current limitations

### Snyk dependency scan

The workflow runs Snyk with a high-severity threshold argument. However, the step has:

```yaml
continue-on-error: true
```

Therefore, a Snyk failure does **not** currently block deployment. It is an informational/non-blocking check in the current pipeline, not an enforced security gate.

### Lighthouse CI

The workflow runs Lighthouse CI and uploads artifacts. This step also has:

```yaml
continue-on-error: true
```

A Lighthouse failure does **not** currently block deployment. Use the report artifacts from an actual run for performance or accessibility claims; do not publish fixed scores without current evidence.

### Required checks

The lint and build commands do not use `continue-on-error`. Their failures stop the deploy job before AWS deployment.

## 6. Deployment commands used by the workflow

The current S3 deployment command is:

```bash
aws s3 sync frontend/dist s3://jeni-portfolio --delete
```

The current CloudFront invalidation command is:

```bash
aws cloudfront create-invalidation \
  --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" \
  --paths "/*"
```

The workflow supplies the distribution ID from the `CLOUDFRONT_DISTRIBUTION_ID` GitHub secret.

**Operational caution:** `--delete` removes destination objects that are not present in the local build output. Confirm the target bucket and deployment scope before changing this command.

## 7. Local validation before a change

Run the same lint and build commands locally:

```bash
cd frontend
npm ci
npm run lint
npm run build
```

Review the generated `frontend/dist/` directory before proposing a deployment-related change.

## 8. Troubleshooting

### npm installation fails

- Check that `frontend/package-lock.json` is committed and synchronized with `package.json`.
- Reproduce with `npm ci` locally.
- Resolve dependency or lockfile issues; do not delete the lockfile as a first response.

### Lint or build fails

- Open the failed GitHub Actions job and inspect the exact command output.
- Reproduce with `npm run lint` and `npm run build` from `frontend/`.
- Fix the underlying source or configuration issue before retrying.

### OIDC role assumption fails

Check:

1. The `AWS_ROLE_ARN` repository secret contains the intended role ARN.
2. The `AWS_REGION` repository variable is correct.
3. The AWS account has the GitHub OIDC provider with the expected audience.
4. The role trust policy permits the exact repository and `main` branch subject.
5. The deploy job has `id-token: write`.
6. The role has the permissions required by the deployment commands.

Do not work around OIDC errors by adding long-lived AWS access keys to the workflow.

### S3 sync fails

- Confirm the assumed role has the required bucket and object permissions.
- Confirm the bucket name and target account are correct.
- Review the AWS CLI error in the Actions log.

### CloudFront invalidation fails

- Confirm `CLOUDFRONT_DISTRIBUTION_ID` is the correct distribution ID.
- Confirm the assumed role is authorized to create invalidations for that distribution.
- Review the invalidation API error in the Actions log.

### Snyk or Lighthouse reports failure

These steps are currently non-blocking. Inspect their individual logs and uploaded artifacts. A successful deployment does not prove that either scan passed.

## 9. Release job

The workflow has a separate `release` job that depends on successful completion of `deploy`. It runs semantic-release and declares `contents: write` and `issues: write` permissions. The semantic-release step uses `continue-on-error: true`, so a release-step failure does not fail the overall workflow after the deployment job has succeeded.

## 10. Evidence to retain

For a defensible portfolio deployment record, retain evidence from actual workflow runs:

- Git commit SHA and workflow run URL.
- Lint and build results.
- Snyk result and report, including whether the step passed or failed.
- Lighthouse CI report artifact and timestamp.
- `aws sts get-caller-identity` output with sensitive account details redacted for public sharing.
- S3 sync and CloudFront invalidation command results.
- Final workflow status and release-job result.

Do not publish AWS account IDs, role ARNs, distribution IDs, secrets, customer information, or unredacted infrastructure details in public screenshots.

---

**Source of truth:** `.github/workflows/deploy.yml` and `frontend/package.json`.  
**Last reviewed:** 24 December 2026.
