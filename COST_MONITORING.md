# AWS Cost Monitoring & FinOps

Actual cost posture for the `jenidevops.in` static portfolio (`AWS account 390151765180`).

## Verified Monthly Spend (Cost Explorer: 2026-11-29 to 2026-12-29)

| Component | Actual Unblended Cost |
| :--- | :--- |
| **Amazon CloudFront** (`E1P40QNZBIV4TP`) | `$0.00` |
| **Amazon S3** (`jeni-portfolio`, `ap-south-1`) | `$0.0000165` |
| **EC2 - Other** | `$0.0000029` |
| **Total (portfolio services)** | **`~$0.00/month`** *(within AWS Free Tier)* |

*Note: Previous placeholder estimates (`~$86/month` assuming 1 TB/month egress) have been replaced with observed Cost Explorer billing data.*

## Active AWS Budgets

| Budget Name | Limit | Actual Spend | Forecasted | Status |
| :--- | :--- | :--- | :--- | :--- |
| `My Zero-Spend Budget` | `$2.00/month` | `$0.00` | `$0.034` | `HEALTHY` |
| `EC2-Compute-Budget` | `$2.00/month` | `$0.00` | `$0.002` | `HEALTHY` |

## Active Cost Controls

- **S3 Lifecycle (`jeni-portfolio`):** `delete-old-versions` rule expires noncurrent object versions after **30 days**.
- **S3 Encryption:** `AES256` with Bucket Key enabled.
- **CloudFront Compression & Caching:** Brotli/Gzip compression active, `Cache-Control: immutable` (1 year) on hashed `/assets/*`, `HTTP/2 + HTTP/3`.
- **Cloudflare Proxy:** Absorbs edge traffic and static asset caching in front of CloudFront.
