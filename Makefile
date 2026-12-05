.PHONY: help dev-local test kind-up kind-down

help:
	@echo "SovereignMesh — Multi-Cloud Resilience & FinOps Control Plane"
	@echo "Targets (activated across Phases 1–4):"
	@echo "  make dev-local   Start backend, region nodes, and frontend locally"
	@echo "  make test        Run backend pytest suite"
	@echo "  make kind-up     Start local Kind cluster and deploy manifests"
	@echo "  make kind-down   Delete local Kind cluster to free RAM"

dev-local:
	@bash scripts/dev-local.sh

test:
	@cd backend/control_plane && pytest

kind-up:
	@bash scripts/kind-up.sh

kind-down:
	@bash scripts/kind-down.sh
