# GitHub Actions Workflows (`.github/`)

- `workflows/ci.yml` — Runs backend `pytest`, frontend Vite build verification, Docker build checks, `terraform validate`, and Kubernetes manifest schema checks (`kubeconform`).
- `workflows/cd-rollback-demo.yml` — Demonstrates GitOps image tag promotion and rollback verification without cloud credentials.
