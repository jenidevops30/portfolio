# GitHub Actions assumes this role through GitHub's OIDC provider.
resource "aws_iam_role" "github_actions" {
  name = "github-actions-portfolio-deployer"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Principal = {
          Federated = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:oidc-provider/token.actions.githubusercontent.com"
        }
        Action = "sts:AssumeRoleWithWebIdentity"
        Condition = {
          StringEquals = {
            "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
            "token.actions.githubusercontent.com:sub" = "repo:jenidevops30/portfolio:environment:production"
          }
        }
      }
    ]
  })

  description = "OIDC role for GitHub Actions to deploy the portfolio to S3 and invalidate CloudFront"
}

# Managed policy aligned with live github-actions-portfolio-deploy-policy.
resource "aws_iam_policy" "github_actions_deploy" {
  name        = "github-actions-portfolio-deploy-policy"
  description = "Least-privilege policy for GitHub Actions portfolio deployment: S3 sync and CloudFront invalidation only"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "S3BucketAccess"
        Effect = "Allow"
        Action = [
          "s3:ListBucket",
          "s3:GetBucketLocation"
        ]
        Resource = aws_s3_bucket.portfolio.arn
      },
      {
        Sid    = "S3ObjectAccess"
        Effect = "Allow"
        Action = [
          "s3:PutObject",
          "s3:DeleteObject",
          "s3:AbortMultipartUpload"
        ]
        Resource = "${aws_s3_bucket.portfolio.arn}/*"
      },
      {
        Sid      = "CloudFrontInvalidation"
        Effect   = "Allow"
        Action   = "cloudfront:CreateInvalidation"
        Resource = aws_cloudfront_distribution.portfolio.arn
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "github_actions_deploy" {
  role       = aws_iam_role.github_actions.name
  policy_arn = aws_iam_policy.github_actions_deploy.arn
}

