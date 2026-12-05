# Kubernetes Manifests (`infra/k8s/`)

- `base/` — Namespaces (`control-plane`, `region-us-east`, `region-eu-west`), Deployments, Services, RBAC, and HPAs.
- `monitoring/` — Lightweight standalone Prometheus and Grafana manifests (~400 MB total RAM).
- `gitops/` — Argo CD `Application` manifest and minimal single-replica setup notes.
- `chaos/` — Chaos Mesh `PodChaos` and optional `NetworkChaos` experiment manifests (Phase 6).
