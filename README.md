# SOVEREIGNMESH — Multi-Cloud Resilience & FinOps Control Plane

SovereignMesh is a local-first Cloud & DevOps portfolio project demonstrating active-active multi-region traffic routing, automated failover, measured Recovery Time Objective (RTO), FinOps cost modeling, GitOps, observability, and controlled chaos engineering — built to run locally on an Apple M1 MacBook (16 GB RAM) with zero paid cloud services.

## Project Status

- **Current Stage:** Phase 0 — Repository & Directory Structure Ready
- **Next Stage:** Phase 1 — Basic FastAPI Control Plane + React/Vite Shell

## Directory Overview

- `backend/` — FastAPI Control Plane (`control_plane/`) and reusable simulated workload (`region_node/`)
- `frontend/` — React + Vite + Tailwind CSS + Recharts command center UI
- `infra/` — Docker Compose, Kind cluster config, Kubernetes manifests, monitoring, GitOps, Chaos Mesh, and Terraform
- `scripts/` — Helper scripts for local development and Kind lifecycle
- `docs/` — Architecture notes, roadmap tracking, and design documentation
- `.github/` — GitHub Actions CI validation and GitOps rollback demo workflows

## Transparency: Real vs. Simulated

- **Real & Measured Locally:** HTTP health probes, active traffic routing splits, container/pod outage detection & failover RTO, Prometheus metrics, Kubernetes pod recovery, and GitOps syncs.
- **Simulated / Modeled:** Cloud region geography (`us-east` / `eu-west`), cloud provider billing rates, and FinOps spot/autoscaling savings estimates.
