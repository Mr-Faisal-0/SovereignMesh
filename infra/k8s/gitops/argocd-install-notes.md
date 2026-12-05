# Argo CD Minimal Setup Notes (M1 16 GB RAM)

To keep memory usage under ~500 MB on an Apple M1 MacBook:

- Use the standard non-HA Argo CD installation (single replica per controller/server) rather than the HA manifests.
- Only deploy Argo CD starting in **Phase 5** when testing GitOps sync and rollback workflows.
- Access the Argo CD UI locally via `kubectl port-forward` rather than provisioning extra ingress controllers.
