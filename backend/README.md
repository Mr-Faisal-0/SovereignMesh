# Backend (`backend/`)

Contains the Python/FastAPI services for SovereignMesh:

- `control_plane/` — Central control plane API, SQLite persistence (`sovereignmesh.db`), async health prober, weighted traffic router, millisecond RTO tracker, chaos controller, FinOps calculator, and Prometheus `/metrics` endpoint.
  - `app/routers/` — Modular FastAPI route handlers (`regions`, `failover`, `traffic`, `finops`, `chaos`).
  - `app/services/` — Core domain engines decoupled from HTTP routing.
  - `tests/` — `pytest` unit and integration tests for failover, RTO math, FinOps formulas, and API endpoints.
- `region_node/` — One lightweight FastAPI workload container instantiated twice (`us-east` on `:8001` and `eu-west` on `:8002` locally, or in separate namespaces in Kind).
