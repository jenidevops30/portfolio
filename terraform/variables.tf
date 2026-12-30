variable "aws_region" {
  description = "AWS region for S3 resources"
  type        = string
  default     = "ap-south-1"
}

variable "environment" {
  description = "Environment name"
  type        = string
  default     = "production"
}

variable "domain_name" {
  description = "Domain name for the portfolio"
  type        = string
  default     = "jenidevops.in"
}

variable "site_name" {
  description = "Name of the portfolio site"
  type        = string
  default     = "jeni-portfolio"
}

variable "bucket_name" {
  description = "S3 bucket name for static site"
  type        = string
  default     = "jeni-portfolio"
}

variable "cloudfront_price_class" {
  description = "CloudFront price class (100 = USA/EU, 200 = includes Asia, All = worldwide)"
  type        = string
  default     = "PriceClass_All"
}

variable "cloudfront_aliases" {
  description = "Alternate domain names (CNAMEs) for the CloudFront distribution"
  type        = list(string)
  default     = ["jenidevops.in", "www.jenidevops.in"]
}

variable "acm_certificate_arn" {
  description = "ACM certificate ARN in us-east-1 matching cloudfront_aliases"
  type        = string
  default     = "arn:aws:acm:us-east-1:390151765180:certificate/0e199bea-f117-4b93-ad0b-bc33985e423c"
}

variable "enable_logging" {
  description = "Enable CloudFront and S3 access logging (OBS-04)"
  type        = bool
  default     = true
}

variable "enable_cloudtrail" {
  description = "Enable optional single-account management-event CloudTrail trail (OBS-06)"
  type        = bool
  default     = false
}

variable "alert_email" {
  description = "Email endpoint subscribed to the CloudFront 5xx SNS alerts topic (OBS-01)"
  type        = string
  default     = "pateljeni007.jp@gmail.com"
}

variable "tags" {
  description = "Additional tags for all resources"
  type        = map(string)
  default = {
    Owner       = "Jeni Patel"
    Description = "DevOps Portfolio Site - Infrastructure as Code"
  }
}