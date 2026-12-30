# jenidevops.in — Engineering Portfolio

A React/Vite portfolio website and engineering case study demonstrating static-site delivery on AWS, Infrastructure as Code, GitHub Actions, workload identity federation, frontend validation and operational monitoring.

**Live site:** https://jenidevops.in  
**Repository:** https://github.com/jenidevops30/portfolio

> **Maturity:** Deployed portfolio with automated delivery and validation workflows. This describes the observed delivery model; it is not a blanket certification of production readiness, security compliance, accessibility conformance or disaster-recovery capability.

## Project purpose

The application presents professional experience, engineering projects and technical skills. The repository also contains the source and automation used to build and deliver the site.

It demonstrates:
- A component-based React frontend built with Vite.
- Reproducible dependency installation through npm and a committed lockfile.
- GitHub Actions workflows for frontend checks, deployment, Terraform validation and cloud-native lab validation.
- AWS authentication from GitHub Actions through OIDC and temporary role credentials.
- Static asset delivery from a private S3 origin through CloudFront Origin Access Control.
- Infrastructure definitions maintained in Terraform and a Terraform Cloud workspace.
- Scheduled HTTP and response-header checks.

## Architecture

![Portfolio delivery and AWS hosting architecture](frontend/public/diagrams/portfolio-delivery-architecture.svg)

The diagram is maintained at `frontend/public/diagrams/portfolio-delivery-architecture.svg`. Review it against Terraform and workflow source whenever implementation changes.

See [Architecture](docs/ARCHITECTURE.md) for component responsibilities, request flow and trust boundaries.

## Technology stack

| Area | Technology | Role |
|---|---|---|
| UI | React 19, React DOM | Component-based frontend |
| Build | Vite 8 | Development server and production bundling |
| Compatibility | Preact compatibility aliases | Frontend build/runtime compatibility |
| Icons | Lucide React | UI icons |
| Quality | ESLint | Static frontend linting |
| Browser tests | Playwright, axe-core | End-to-end and accessibility checks |
| Runtime | Node.js 22 in CI | Build and test runtime |
| Delivery | GitHub Actions | Validation and deployment automation |
| Cloud | AWS S3, CloudFront, IAM, CloudWatch, SNS | Static hosting, CDN, deployment identity and observability |
| IaC | Terraform, AWS provider | Infrastructure definition |
| State | Terraform Cloud workspace | Remote Terraform state/workspace management |
| Optional lab | Docker, Nginx, Helm, Kubernetes manifests | Cloud-native demonstration and validation |

## Repository map

```text
.
├── .github/workflows/       # Deployment and validation workflows
├── cloud-native/            # Docker and Helm portfolio lab
├── docs/                    # Architecture, testing and engineering decisions
├── frontend/
│   ├── e2e/                 # Playwright browser tests
│   ├── public/diagrams/     # Architecture diagram
│   └── src/                 # Application source
├── terraform/               # AWS infrastructure definitions
├── CICD.md                  # Deployment pipeline reference
├── SECURITY.md              # Vulnerability reporting policy
└── README.md
```

## Local development

Prerequisites: Node.js 22, npm and Git.

```bash
git clone https://github.com/jenidevops30/portfolio.git
cd portfolio/frontend
npm ci
npm run dev
```

Vite prints the local development URL (normally `http://localhost:5173`).

### Validate locally

```bash
# Run from the repository root
cd frontend
npm ci
npm run lint
npm run build
npm test
```

For browser-based tests:

```bash
# Run from the frontend/ directory
npx playwright install --with-deps chromium
npm run test:e2e
```

See [Configuration](docs/CONFIGURATION.md) for environment and GitHub Actions settings, and [Testing](docs/TESTING.md) for workflow triggers and scope.

## CI/CD overview

| Workflow | Trigger | Main responsibility |
|---|---|---|
| `deploy.yml` | Push to `main` | Install, lint, build, smoke test, Snyk scan, publish to S3, invalidate CloudFront and run post-deploy HTTP checks |
| `validate-frontend.yml` | Pull request to `main` | Lint, build, smoke test, asset-size report, Playwright and axe checks |
| `validate-terraform.yml` | Terraform changes, pull request, push to `main`, manual dispatch | Format, init, validate, advisory Trivy IaC scan and authenticated plan on push/manual run |
| `validate-cloud-native.yml` | Cloud-native changes, pull request, push to `main`, manual dispatch | Docker build/container smoke test, advisory image scan, Helm lint/render and advisory manifest scan |
| `synthetic-smoke-check.yml` | Daily schedule and manual dispatch | HTTP status and security-header checks against the configured CloudFront origin |

The deployment workflow's Snyk step is not marked `continue-on-error`; a failing Snyk step can prevent the subsequent AWS deployment. Lighthouse CI runs in `deploy.yml` as a non-blocking advisory step (`continue-on-error: true`); its failure does not block deployment. Review each scan result and policy configuration for the specific run.

See [CI/CD documentation](CICD.md).

## AWS security model

The intended delivery path uses:
- GitHub Actions OIDC federation to obtain temporary AWS credentials.
- An IAM role whose trust policy is constrained to the repository's `production` GitHub environment.
- S3 bucket public-access blocking.
- CloudFront Origin Access Control (OAC) for private S3 origin reads.
- Server-side encryption and S3 versioning.
- HTTPS redirection and a CloudFront response-headers policy.
- IAM permissions scoped to portfolio S3 objects and the intended CloudFront distribution.

Terraform is the source for intended infrastructure configuration. Actual deployed AWS state, IAM trust conditions, effective permissions and runtime behavior must be independently verified before making stronger security claims.

See [Security Policy](SECURITY.md), [Security Model](docs/SECURITY-MODEL.md) and [Architecture](docs/ARCHITECTURE.md).

## Deployment

Production deployment is automated by a push to `main`. The workflow assumes an AWS role using GitHub OIDC, syncs the built frontend to S3, creates a CloudFront invalidation and runs post-deployment HTTP checks.

Do not run `terraform apply` or `terraform destroy` as part of ordinary frontend delivery. Infrastructure changes require a reviewed Terraform plan and an explicit operator decision.

See [Deployment](docs/DEPLOYMENT.md).

## Engineering decisions

Key decisions include private S3 origin access through CloudFront OAC, short-lived OIDC credentials instead of stored AWS access keys, content-aware cache headers, and separate validation workflows for application, infrastructure and cloud-native lab changes.

See [Engineering decisions](docs/ENGINEERING-DECISIONS.md).

## Known limitations

- A green workflow run is evidence for that run and commit only; it does not establish ongoing availability or comprehensive production readiness.
- The synthetic check samples selected paths and headers; it is not a full user-journey or multi-region availability test.
- Advisory Trivy scans report findings but are configured with `exit-code: "0"`; they do not currently block their respective validation workflows.
- The portfolio status panel is a presentation/demo element, not a live operational telemetry console unless separately connected to a verified data source.
- CloudWatch alarms and dashboards defined in Terraform require confirmation of deployed state, metric publication and alert delivery.
- Backup, restore, disaster-recovery and rollback procedures need independent exercises and evidence.
- Accessibility and performance claims must be tied to current test reports and clearly stated measurement scope.

See [Limitations](docs/LIMITATIONS.md) and the [Evidence Register](docs/EVIDENCE.md).

## Evidence and claims

When citing a deployment or test result, include the workflow run URL, commit SHA, date and relevant job/step. Redact account identifiers, role ARNs, distribution IDs, personal information and other sensitive values from public evidence.

## License

This repository is licensed under the MIT License. See [LICENSE](LICENSE).
