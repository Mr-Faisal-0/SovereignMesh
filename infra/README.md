# Infrastructure (`infra/`)

All containerization, local Kubernetes, observability, GitOps, chaos, and IaC definitions live here:

- `docker-compose.yml` — Quick multi-container local run (Phase 4).
- `kind/` — Kind cluster configuration tailored for Apple Silicon M1 (16 GB RAM).
- `k8s/` — Kubernetes manifests split into `base/`, `monitoring/`, `gitops/`, and `chaos/`.
- `terraform/` — Local Kind IaC (`local-k8s/`) and static FinOps pricing blueprint (`finops-blueprint/`).
