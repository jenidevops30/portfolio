terraform {
  required_version = ">= 1.1"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.75"
    }
  }

  cloud {
    organization = "jeni"

    workspaces {
      name = "portfolio"
    }
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = "jenidevops-portfolio"
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }
}

# CloudFront metrics, CloudWatch alarms, SNS alerts, and ACM certificates live in us-east-1.
provider "aws" {
  alias  = "us_east_1"
  region = "us-east-1"

  default_tags {
    tags = {
      Project     = "jenidevops-portfolio"
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }
}