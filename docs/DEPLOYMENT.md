# Deployment — jenidevops.in

## Application deployment

The production deployment workflow is `.github/workflows/deploy.yml`. It is triggered by pushes to `main`.

### Sequence

1. Checkout repository source.
2. Set up Node.js 22.
3. Run `npm ci`, lint, build and frontend smoke test.
4. Upload build output as a workflow artifact.
5. Run the Snyk dependency scan.
6. Run Lighthouse CI as a non-blocking step.
7. Assume the AWS deployment role through GitHub OIDC.
8. Verify the assumed identity.
9. Synchronize build output to the configured S3 bucket.
10. Create a CloudFront invalidation.
11. Run post-deployment HTTP checks.
12. Run the release job after deployment succeeds.

A failed blocking step prevents later steps from executing. Review the specific workflow run rather than inferring deployment success from a commit.

## Required GitHub configuration

| Setting | Type |
|---|---|
| `AWS_ROLE_ARN` | Secret |
| `AWS_REGION` | Variable |
| `S3_BUCKET` | Optional variable with workflow fallback |
| `CLOUDFRONT_DISTRIBUTION_ID` | Secret |
| `SNYK_TOKEN` | Secret |
| `CLOUDFRONT_URL` | Optional variable with workflow fallback |

The GitHub `production` environment is used by the deployment job. Configure environment protection and required reviewers according to the desired change-control policy; do not assume such rules exist without checking settings.

## AWS prerequisites

- GitHub Actions OIDC identity provider.
- OIDC audience `sts.amazonaws.com`.
- IAM role trust subject constrained to `repo:jenidevops30/portfolio:environment:production`.
- Role permissions for the target S3 bucket and CloudFront distribution.
- Private S3 origin configured for CloudFront OAC.

Verify the role trust policy and attached permissions in the target AWS account before deploying.

## Local preflight

```bash
cd frontend
npm ci
npm run lint
npm run build
npm test
```

Inspect generated `frontend/dist/` contents before approving deployment-related changes.

## Post-deployment verification

The workflow checks the root page, `robots.txt` and `sitemap.xml`. Also review workflow status and commit SHA, S3 sync and invalidation results, representative page/asset responses and cache behavior, browser rendering, console/network errors, synthetic monitoring and relevant CloudWatch alarm/dashboard state where deployed.

Redact AWS identifiers and sensitive output before publishing screenshots.

## Rollback considerations

The repository workflow does not currently implement an automated application rollback. S3 versioning is configured in Terraform, but recovery must be planned and tested before relying on it.

A rollback should be an explicit operator-controlled change:
1. Identify the last known-good commit and corresponding build artifact.
2. Confirm the target bucket and distribution.
3. Restore the intended artifact using a reviewed procedure.
4. Invalidate affected CloudFront paths.
5. Check whether Cloudflare has cached the affected paths. If stale content remains, purge the specific affected Cloudflare URLs/paths using the authorized zone account; a CloudFront invalidation does not clear Cloudflare's cache.
6. Verify the site through the public Cloudflare route and record evidence.

Do not run destructive sync or Terraform commands without confirming target identity and impact. Infrastructure rollback is separate from frontend artifact rollback.

## Infrastructure deployment

Terraform validation and plan are automated, but the current workflow does not run `terraform apply`. Infrastructure changes require a reviewed plan and explicit approval by an authorized operator. See [Terraform README](../terraform/README.md).
