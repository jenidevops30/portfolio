# Configuration Reference

## Local frontend

The frontend package does not declare application runtime environment variables in its package scripts or dependency configuration. Local development uses Vite defaults unless additional Vite configuration is introduced.

To install and run locally:

```bash
cd frontend
npm ci
npm run dev
```

Do not add secrets to Vite client-side environment variables. Values exposed to a browser bundle must be considered public.

## GitHub Actions deployment settings

The production deployment workflow reads the following settings:

| Name | GitHub setting | Required/optional | Purpose |
|---|---|---|---|
| AWS_ROLE_ARN | Secret | Required | IAM role assumed through GitHub OIDC |
| AWS_REGION | Variable | Required | AWS region for credentials action |
| S3_BUCKET | Variable | Optional | S3 destination; workflow contains a fallback |
| CLOUDFRONT_DISTRIBUTION_ID | Secret | Required | CloudFront distribution to invalidate |
| SNYK_TOKEN | Secret | Required for authenticated Snyk scanning | Snyk API authentication |
| CLOUDFRONT_URL | Variable | Optional | Base URL used for post-deployment HTTP probes; workflow contains a fallback |

Configure these under Repository Settings → Secrets and variables → Actions. Do not copy actual values into documentation or commit them to Git.

## Terraform inputs and credentials

Terraform variables are declared in terraform/variables.tf. Inspect that file and the Terraform Cloud workspace variable set for the authoritative input list. Sensitive values should be stored as Terraform Cloud sensitive variables or in an approved secret manager.

The Terraform configuration declares Terraform Cloud organization jeni and workspace portfolio. A backend-disabled init is suitable for local syntax/provider validation but does not validate remote workspace state or live infrastructure.

Use a short-lived, least-privilege AWS authentication context for Terraform operations. Do not create long-lived AWS access keys for the GitHub Actions deployment workflow; it uses OIDC.

## Configuration change review

Before changing a setting:
1. Identify every workflow or Terraform resource that consumes it.
2. Update the corresponding documentation and examples.
3. Run relevant validation workflows.
4. Review plans and deployment target identity before any change with external impact.
5. Ensure logs and screenshots do not expose secret values.