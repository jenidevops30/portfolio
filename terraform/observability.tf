# Phase 4A/4B Observability Resources (us-east-1 for CloudFront metrics)
# Note: OBS-01 (SNS topic, subscription, alarm) and OBS-07 (dashboard) already exist live.
# Import into Terraform Cloud state before running apply.

resource "aws_sns_topic" "portfolio_alerts" {
  provider = aws.us_east_1
  name     = "jenidevops-portfolio-alerts"
}

resource "aws_sns_topic_subscription" "portfolio_alerts_email" {
  provider  = aws.us_east_1
  topic_arn = aws_sns_topic.portfolio_alerts.arn
  protocol  = "email"
  endpoint  = var.alert_email
}

resource "aws_cloudwatch_metric_alarm" "cf_5xx_high" {
  provider            = aws.us_east_1
  alarm_name          = "jenidevops-portfolio-cf-5xx-high"
  alarm_description   = "Alerts when CloudFront ${aws_cloudfront_distribution.portfolio.id} 5xxErrorRate exceeds 1% over 5 minutes"
  actions_enabled     = true
  alarm_actions       = [aws_sns_topic.portfolio_alerts.arn]
  ok_actions          = [aws_sns_topic.portfolio_alerts.arn]
  metric_name         = "5xxErrorRate"
  namespace           = "AWS/CloudFront"
  statistic           = "Average"
  period              = 300
  evaluation_periods  = 1
  threshold           = 1.0
  comparison_operator = "GreaterThanThreshold"
  treat_missing_data  = "notBreaching"

  dimensions = {
    DistributionId = aws_cloudfront_distribution.portfolio.id
    Region         = "Global"
  }
}

resource "aws_cloudwatch_dashboard" "portfolio" {
  provider       = aws.us_east_1
  dashboard_name = "jenidevops-portfolio-dashboard"

  dashboard_body = jsonencode({
    widgets = [
      {
        type   = "metric"
        x      = 0
        y      = 0
        width  = 12
        height = 6
        properties = {
          title   = "CloudFront Requests (${aws_cloudfront_distribution.portfolio.id})"
          region  = "us-east-1"
          stat    = "Sum"
          period  = 3600
          view    = "timeSeries"
          stacked = false
          metrics = [
            ["AWS/CloudFront", "Requests", "DistributionId", aws_cloudfront_distribution.portfolio.id, "Region", "Global"]
          ]
        }
      },
      {
        type   = "metric"
        x      = 12
        y      = 0
        width  = 12
        height = 6
        properties = {
          title   = "CloudFront Error Rates (%)"
          region  = "us-east-1"
          stat    = "Average"
          period  = 300
          view    = "timeSeries"
          stacked = false
          yAxis   = { left = { min = 0 } }
          annotations = {
            horizontal = [
              { label = "5xx Alarm Threshold (1%)", value = 1.0, color = "#d62728" }
            ]
          }
          metrics = [
            ["AWS/CloudFront", "5xxErrorRate", "DistributionId", aws_cloudfront_distribution.portfolio.id, "Region", "Global", { color = "#d62728" }],
            ["AWS/CloudFront", "4xxErrorRate", "DistributionId", aws_cloudfront_distribution.portfolio.id, "Region", "Global", { color = "#ff7f0e" }]
          ]
        }
      },
      {
        type   = "metric"
        x      = 0
        y      = 6
        width  = 12
        height = 6
        properties = {
          title   = "CloudFront Bytes Downloaded"
          region  = "us-east-1"
          stat    = "Sum"
          period  = 3600
          view    = "timeSeries"
          stacked = false
          metrics = [
            ["AWS/CloudFront", "BytesDownloaded", "DistributionId", aws_cloudfront_distribution.portfolio.id, "Region", "Global"]
          ]
        }
      },
      {
        type   = "alarm"
        x      = 12
        y      = 6
        width  = 12
        height = 6
        properties = {
          title  = "Portfolio Alarm Status"
          alarms = [aws_cloudwatch_metric_alarm.cf_5xx_high.arn]
        }
      }
    ]
  })
}

# Optional single-account management-event CloudTrail trail (OBS-06).
# Disabled by default (var.enable_cloudtrail = false). First management-event trail is free.
resource "aws_cloudtrail" "portfolio" {
  count                         = var.enable_cloudtrail && var.enable_logging ? 1 : 0
  name                          = "${var.site_name}-management-events"
  s3_bucket_name                = aws_s3_bucket.logs[0].id
  s3_key_prefix                 = "cloudtrail-logs"
  include_global_service_events = true
  is_multi_region_trail         = true
  enable_logging                = true

  depends_on = [aws_s3_bucket_policy.logs]
}