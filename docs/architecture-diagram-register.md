# Architecture Diagram Register

| Diagram ID | Project | Evidence | Components | Classification | Asset Location | Accessibility | Review Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **DIAG-001** | `jenidevops.in` Portfolio Delivery & AWS Hosting | `.github/workflows/deploy.yml`, `terraform/*.tf`, live AWS read-only checks (Phases 1D–2B) | GitHub `main`, GitHub Actions (SHA-pinned), OIDC → AWS STS (`environment: production`), Terraform Cloud, Cloudflare Edge (`www`→`301`, TLS 1.3, Brotli, HTTP/3), CloudFront (OAC, `redirect-to-https`, `403`→`404`, 5 security headers), Private S3 (`AES256`, versioned, 30d lifecycle), CloudWatch 5xx Alarm | **Production (Implemented)** | `frontend/public/diagrams/portfolio-delivery-architecture.svg` | Inline SVG `<title>` + `<desc>`, descriptive `<img alt>`, semantic `<figure>` + `<figcaption>` | Ready for review (PR #54) |
