# Frontend (`frontend/`)

Enterprise Cloud Command Center built with **React, Vite, Tailwind CSS, and Recharts**.

- **Theme:** Royal Midnight Navy (`#060B19` / `#0A1128`) with Champagne Gold (`#D4AF37`) accents.
- **Key Modules (`src/`):**
  - `api/client.js` — REST command client + Server-Sent Events (SSE) telemetry subscriber.
  - `components/map/` — Custom SVG global topology map with animated traffic arcs.
  - `components/controls/` — Outage simulation controls and RPS/traffic policy sliders.
  - `components/metrics/` — KPI ribbon, region health cards, traffic split chart, and RTO incident table.
  - `components/finops/` — Baseline vs. optimized spend visualization and Spot/Autoscaling toggles.
  - `components/ops/` — Chaos experiment triggers and GitOps sync/rollback status panel.
