# Terraform (`infra/terraform/`)

Two clearly separated Terraform directories (neither deploys to paid AWS/GCP infrastructure):

- `local-k8s/` — Real Terraform targeting your local Kind cluster to manage namespaces and resource quotas.
- `finops-blueprint/` — Non-applied reference cloud specs (compute, load balancers, storage) used strictly for `terraform validate` and **Infracost** static cost modeling (`infracost-baseline.json`).
