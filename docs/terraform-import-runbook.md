# Terraform Import Runbook (`jeni/portfolio`)

Use this runbook to bring existing live AWS resources (`account 390151765180`) into Terraform Cloud workspace **`jeni/portfolio`** before running any `terraform apply`.

> **Safety rule:** Always run `terraform plan` after each batch of imports and confirm **0 unintended destroys or replacements** before approving an apply.

## 1. Live Resource Identifiers (Verified 2026-12-29)

| Terraform Resource | Live AWS ID / ARN |
| :--- | :--- |
| `aws_s3_bucket.portfolio` | `jeni-portfolio` (`ap-south-1`) |
| `aws_s3_bucket_public_access_block.portfolio` | `jeni-portfolio` |
| `aws_s3_bucket_versioning.portfolio` | `jeni-portfolio` |
| `aws_s3_bucket_server_side_encryption_configuration.portfolio` | `jeni-portfolio` |
| `aws_s3_bucket_policy.portfolio_cloudfront` | `jeni-portfolio` |
| `aws_cloudfront_origin_access_control.portfolio` | `ETUS1WXUFFNLX` |
| `aws_cloudfront_response_headers_policy.security` | `771be100-89e7-49d9-ade5-7bd2fd7dcbe2` |
| `aws_cloudfront_distribution.portfolio` | `E1P40QNZBIV4TP` |
| `aws_iam_role.github_actions` | `github-actions-portfolio-deployer` |

## 2. Import Commands

Run from `terraform/` with `TFC` authentication and AWS credentials in `ap-south-1`:

```bash
terraform init

# S3 bucket & configuration
terraform import aws_s3_bucket.portfolio jeni-portfolio
terraform import aws_s3_bucket_public_access_block.portfolio jeni-portfolio
terraform import aws_s3_bucket_versioning.portfolio jeni-portfolio
terraform import aws_s3_bucket_server_side_encryption_configuration.portfolio jeni-portfolio
terraform import aws_s3_bucket_policy.portfolio_cloudfront jeni-portfolio

# CloudFront
terraform import aws_cloudfront_origin_access_control.portfolio ETUS1WXUFFNLX
terraform import aws_cloudfront_response_headers_policy.security 771be100-89e7-49d9-ade5-7bd2fd7dcbe2
terraform import aws_cloudfront_distribution.portfolio E1P40QNZBIV4TP

# IAM OIDC role
terraform import aws_iam_role.github_actions github-actions-portfolio-deployer
```

## 3. Required Variables for Zero-Drift Plan

Set these in the Terraform Cloud workspace (`jeni/portfolio`) before running `terraform plan`:

```hcl
aws_region             = "ap-south-1"
cloudfront_price_class = "PriceClass_All"
cloudfront_aliases     = ["jenidevops.in", "www.jenidevops.in"]
acm_certificate_arn    = "arn:aws:acm:us-east-1:390151765180:certificate/0e199bea-f117-4b93-ad0b-bc33985e423c"
enable_logging         = false # Flip to true only when ready to create jeni-portfolio-logs
```

## 4. Validate Zero Drift

```bash
terraform plan -input=false -lock-timeout=5m
```
