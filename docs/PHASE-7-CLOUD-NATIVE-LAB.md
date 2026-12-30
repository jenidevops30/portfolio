# Phase 7 — Cloud-Native Architecture, Kubernetes & Container Lab

> **Important:** This directory (`cloud-native/`) is an **isolated engineering lab & portfolio demonstration**. Production (`https://jenidevops.in`) remains on **AWS S3 + CloudFront + Cloudflare (`~$0.00–$0.05/month`)**, which is the right, cost-optimal architecture for a static site. Running this in EKS would add `~$73+/month` for the control plane alone with zero business benefit.

## Architecture Overview

| Layer | Lab Implementation | Key Controls |
| :--- | :--- | :--- |
| **Container (7A)** | `cloud-native/docker/Dockerfile` (`node:22.14.0-alpine3.21` → `nginxinc/nginx-unprivileged:1.27.4-alpine3.21`) | Multi-stage, non-root UID `101`, `HEALTHCHECK`, `/healthz`, security headers matching CloudFront, zero secrets |
| **Kubernetes (7B)** | Namespace `portfolio-lab` (rendered via Helm) | `Deployment` (2 replicas, `maxUnavailable: 0`), `ClusterIP` `Service`, startup/readiness/liveness probes, CPU/memory requests & limits |
| **Helm Chart (7C)** | `cloud-native/helm/portfolio-lab/` (`values.yaml`, `values-dev.yaml`) | Reusable, environment-separated, SemVer (`0.1.0`), `appVersion: "1.9.1"` |
| **Security (7D)** | Hardened workload defaults | Pod Security Standards `restricted`, `readOnlyRootFilesystem: true`, `allowPrivilegeEscalation: false`, `drop: ["ALL"]`, `seccompProfile: RuntimeDefault`, `automountServiceAccountToken: false`, `ResourceQuota`, `NetworkPolicy` (ingress `8080`, egress DNS `53`) |
| **Observability (7E)** | Lightweight probes & logs | `/healthz` endpoint (`access_log off`), stdout/stderr container logs, `kubectl rollout status` / `logs` / `describe` |
| **CI/CD & GitOps (7F)** | `.github/workflows/validate-cloud-native.yml` | SHA-pinned Docker build, `--read-only` smoke test, `helm lint`, `helm template`, Trivy image & K8s config scans |

## Local Build & Run (Docker)

```bash
docker build -f cloud-native/docker/Dockerfile -t portfolio-lab:local .
docker run --rm -p 8080:8080 --read-only --tmpfs /tmp --tmpfs /var/cache/nginx portfolio-lab:local
curl -i http://127.0.0.1:8080/healthz
```

## Local Helm / Kind Lab

```bash
helm lint cloud-native/helm/portfolio-lab -f cloud-native/helm/portfolio-lab/values-dev.yaml
helm template portfolio-lab cloud-native/helm/portfolio-lab -f cloud-native/helm/portfolio-lab/values-dev.yaml

# Optional on local kind/minikube cluster (never create paid EKS clusters for this static site):
helm upgrade --install portfolio-lab cloud-native/helm/portfolio-lab \
  -f cloud-native/helm/portfolio-lab/values-dev.yaml \
  --namespace portfolio-lab --create-namespace
helm rollback portfolio-lab 1 -n portfolio-lab
```

## GitOps Evaluation (7F)

For a real multi-service production Kubernetes cluster, **Argo CD** (rich UI, SSO, App-of-Apps) or **Flux CD** (lightweight, Kubernetes-native) would reconcile `cloud-native/helm/portfolio-lab/` from Git with automated drift correction. Neither is deployed here because no production cluster is justified.

## Cost & Production Readiness

- **Production (S3 + CloudFront + Cloudflare):** `~$0.00–$0.05/month` (recommended, active).
- **Lab (Local Docker / kind):** `$0.00/month`.
- **Hypothetical AWS EKS:** `~$73+/month` control plane + nodes + ALB — **not recommended / not created**.
- **Readiness Note:** Local Docker/Helm validation demonstrates reproducible cloud-native engineering practices, **not** Kubernetes production readiness (which would require HA cluster ops, ingress TLS, external secrets, Prometheus/Grafana, and live chaos testing).
