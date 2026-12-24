<div align="center">

# 🚀 jenidevops.in — DevOps Portfolio

**DevOps Engineer · AWS Cloud Infrastructure · CI/CD · Production Reliability**

[![Build Status](https://github.com/jenidevops30/portfolio/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/jenidevops30/portfolio/actions/workflows/deploy.yml)
[![Security](https://img.shields.io/badge/security-scanning-blue)](https://github.com/jenidevops30/portfolio/security/dependabot)
[![Performance](https://img.shields.io/badge/lighthouse-monitored-brightgreen)](https://github.com/jenidevops30/portfolio/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

[**🌐 View Live Portfolio**](https://jenidevops.in) · [📖 CI/CD Documentation](./CICD.md) · [📝 GitHub Actions](https://github.com/jenidevops30/portfolio/actions)

</div>

---

## 📌 About This Project

This is **jenidevops.in** — my production portfolio site showcasing:
- **Cloud Infrastructure**: AWS (EC2, RDS, ALB, CloudFront, S3)
- **DevOps Automation**: GitHub Actions CI/CD, Infrastructure as Code
- **Web Development**: React 19, Vite, modern design system
- **Security & Quality**: Optional dependency scanning and Lighthouse reporting in the deployment workflow

The site itself is a **meta-project demonstrating DevOps in action**:
- ✅ **Zero-touch deployment** (push → GitHub Actions → S3 → live)
- ℹ️ **Snyk dependency scan** (configured as a non-blocking workflow step)
- ℹ️ **Lighthouse CI audit** (configured as a non-blocking workflow step)
- ✅ **Automated deployment** to S3 followed by CloudFront invalidation

---

## 🏗️ Architecture

### Frontend (React/Vite)
```
src/
├── App.jsx                    # Main app component
├── App.css                    # Design system (enterprise cloud console theme)
├── data/portfolioData.js      # Centralized portfolio content
└── components/
    ├── Navbar.jsx             # Mobile-responsive navigation
    ├── Hero.jsx               # Hero section + production status panel
    ├── About.jsx              # About me section
    ├── Architecture.jsx       # CI/CD pipeline + infrastructure diagram
    ├── SkillCard.jsx          # Skill cards grid
    ├── ProjectCard.jsx        # Project showcase cards (with CI/CD badge)
    ├── TimelineItem.jsx       # Experience timeline with company logos
    ├── Contact.jsx            # Contact methods
    └── Footer.jsx             # Social links
```

### Deployment Pipeline
```
GitHub Push (main)
    ↓
GitHub Actions Workflow
    ├─ Checkout code
    ├─ Node.js 22 setup
    ├─ npm ci & lint
    ├─ npm run build (Vite)
    ├─ Snyk dependency scan (continue-on-error)
    ├─ Lighthouse CI audit (continue-on-error)
    ├─ Assume AWS role using GitHub OIDC
    ├─ Deploy to S3
    └─ Invalidate CloudFront
    ↓
🚀 Live at jenidevops.in
```

---

## 🎨 Design System

**Enterprise Cloud Console Aesthetic** (inspired by Datadog/Vercel/AWS Console)

- **Color Palette**: Dark mode with teal accent (`#3ec9a8`)
- **Typography**: Inter font family (web-optimized)
- **Spacing**: 4-point scale for consistency
- **Responsive**: Mobile-first, works on all devices
- **Accessibility**: Accessibility considerations are part of the design; no current WCAG 2.1 AA conformance claim is made here.

---

## ⚡ Features

### Core
- ✅ Professional experience and project case studies
- ✅ AWS infrastructure, Graviton migration, CI/CD and observability case studies
- ✅ Technical skills across AWS, Linux, Terraform, containers and delivery automation
- ✅ **Live downloadable resume**

### DevOps Showcase
- ✅ **CI/CD pipeline diagram** showing automation flow
- ✅ **Infrastructure architecture** (Route 53 → ALB → EC2 → RDS)
- ✅ **Production status panel** (mock infrastructure monitoring)
- ✅ **GitHub Actions badge** showing live build status
- ℹ️ Snyk and Lighthouse CI steps are configured as non-blocking workflow checks; they do not currently gate deployment

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- npm or pnpm
- AWS account (for deployment)
- GitHub account

### Local Development

```bash
# Clone repository
git clone https://github.com/jenidevops30/portfolio.git
cd portfolio/frontend

# Install dependencies
npm install

# Start dev server
npm run dev
# Open http://localhost:5173

# Lint code
npm run lint

# Build for production
npm run build

# Preview production build
npm run preview
```

### Deployment (Automatic)

```bash
# Push to main branch
git push origin main

# GitHub Actions runs automatically:
# 1. Installs dependencies and runs lint
# 2. Builds the Vite application
# 3. Runs non-blocking Snyk and Lighthouse CI steps
# 4. Deploys to S3
# 5. Requests CloudFront invalidation

# Monitor: https://github.com/jenidevops30/portfolio/actions
```

---

## 🔐 Security

This project demonstrates security-first DevOps practices:

- ℹ️ **Dependency scanning** (Snyk is configured as a non-blocking workflow step)
- ✅ **No hardcoded deployment secrets in the workflow** (GitHub Secrets are used for sensitive configuration)
- ✅ **HTTPS/TLS** (CloudFront is used for CDN delivery; verify the current distribution viewer policy before making enforcement claims)
- ℹ️ **IAM least privilege** (the workflow uses GitHub OIDC; review the actual AWS role policy before claiming least-privilege enforcement)
- ℹ️ **Automated updates** (Dependabot configuration/status should be checked in repository settings)

---

## 📊 Performance

Performance figures are intentionally not hard-coded in this README. Build duration, deployment duration, JavaScript/CSS transfer sizes, Lighthouse scores and Core Web Vitals can vary by commit, runner conditions, browser environment, cache state and measurement method.

The deployment workflow runs Lighthouse CI as a **non-blocking** step and uploads its report artifacts. Use the report from a specific successful workflow run when discussing measured performance:

1. Open the relevant [GitHub Actions run](https://github.com/jenidevops30/portfolio/actions).
2. Inspect the Lighthouse CI step and its uploaded report artifacts.
3. Record the commit SHA, run date, environment and report values alongside any metric you publish.
4. Do not describe Core Web Vitals as passing without current field data from an appropriate source (for example, CrUX or Search Console) and a clearly stated measurement window.

A successful deployment does not, by itself, establish a Lighthouse score, bundle-size baseline or passing Core Web Vitals.

---

## 📚 Documentation

- **[CICD.md](./CICD.md)** — Current CI/CD workflow, including triggers, build steps, non-blocking checks, AWS OIDC configuration and evidence-retention guidance.
- **[PROJECT.md](./PROJECT.md)** — Production infrastructure case study (review claims against current project evidence before reuse).

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React-compatible frontend (React 19 with Preact compatibility aliases)
- **Build Tool**: Vite 8
- **Styling**: CSS3 (no dependencies)
- **Icons**: Lucide React
- **Fonts**: Inter (Google Fonts)

### DevOps/Infrastructure
- **CI/CD**: GitHub Actions
- **Cloud**: AWS (S3, CloudFront, Route 53)
- **CDN**: CloudFront (global edge caching)
- **Monitoring**: GitHub Actions workflow status and Lighthouse CI reports
- **Security**: Snyk dependency scanning step (non-blocking in current workflow)

### Development
- **Node.js**: 22 (GitHub Actions deployment runner)
- **Package Manager**: npm
- **Linting**: ESLint
- **Version Control**: Git

---

## 📈 What You Can Learn

This repo is a **learning resource** for DevOps practices:

1. **Automated CI/CD**: Deployment from a commit on `main` to production through GitHub Actions
2. **Security as Code**: Dependency scanning and AWS OIDC-based deployment authentication
3. **Performance Measurement**: Lighthouse CI integration and run-specific reports
4. **Infrastructure Automation**: GitHub Actions orchestration
5. **React Best Practices**: Component architecture and data centralization
6. **Design Systems**: Professional CSS without frameworks

---

## 🤝 Contributing

This is a personal portfolio, but I welcome:
- 🐛 **Bug reports**: [GitHub Issues](https://github.com/jenidevops30/portfolio/issues)
- 💡 **Suggestions**: Open an issue with ideas
- ⭐ **Stars**: Appreciated!

---

## 📞 Contact

- **Portfolio**: [jenidevops.in](https://jenidevops.in)
- **Email**: [pateljeni007.jp@gmail.com](mailto:pateljeni007.jp@gmail.com)
- **LinkedIn**: [Jeni Patel](https://www.linkedin.com/in/jeni-patel-devops-engg)
- **GitHub**: [@jenidevops30](https://github.com/jenidevops30)
- **WhatsApp**: [+91 8849742011](https://wa.me/918849742011)

---

## 📄 License

This project is licensed under the [MIT License](./LICENSE).

---

<div align="center">

**Built with ☁️ & ⚙️ by Jeni Patel**

[View Portfolio](https://jenidevops.in) · [Read CI/CD Docs](./CICD.md) · [GitHub Actions](https://github.com/jenidevops30/portfolio/actions)

</div>
