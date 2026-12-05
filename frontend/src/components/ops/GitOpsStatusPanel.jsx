import { Box, GitBranch, Terminal } from "lucide-react";
import { formatTimestamp } from "../../utils/formatters";

const DEMO_WORKLOADS = [
  { namespace: "control-plane", workload: "sovereignmesh-api", targetReplicas: "1/1", state: "BLUEPRINT" },
  { namespace: "region-us-east", workload: "region-node-east", targetReplicas: "2/2", state: "BLUEPRINT" },
  { namespace: "region-eu-west", workload: "region-node-west", targetReplicas: "2/2", state: "BLUEPRINT" },
];

export function GitOpsStatusPanel({ health, systemEvents }) {
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      {/* Kubernetes & Deployment Health */}
      <section className="luxury-panel luxury-panel-highlight rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Box className="h-4 w-4 text-gold-300" />
            <h2 className="text-sm font-semibold tracking-wide text-slate-100">
              Kubernetes &amp; Deployment Health
            </h2>
          </div>
          <span className="rounded-full border border-gold-500/25 bg-navy-900/90 px-2.5 py-0.5 font-mono text-[10px] text-gold-200">
            Kind &amp; Argo CD · Phases 4–5
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-800/90 bg-navy-950/75 p-3">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Active Control Plane Build
            </div>
            <div className="mt-1 font-mono text-sm font-semibold text-slate-100">
              v{health?.version || "0.1.0"} ({health?.environment || "local"})
            </div>
            <div className="mt-1 text-[11px] text-emerald-300">
              {health?.status === "ok" ? "Live local FastAPI process" : "Awaiting API handshake"}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-navy-950/75 p-3">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400">
              <GitBranch className="h-3 w-3 text-gold-300" />
              GitOps Sync (Argo CD)
            </div>
            <div className="mt-1 font-mono text-sm font-semibold text-gold-200">
              PLANNED · PHASE 5
            </div>
            <div className="mt-1 text-[11px] text-slate-400">Target: infra/k8s/base</div>
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-slate-800/80 bg-navy-950/70">
          <div className="flex items-center justify-between border-b border-slate-800/80 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            <span>Kubernetes Workload Blueprint (Phase 4)</span>
            <span className="font-mono text-gold-300">Kind M1 Profile</span>
          </div>
          <div className="divide-y divide-slate-800/60">
            {DEMO_WORKLOADS.map((item) => (
              <div
                key={item.namespace}
                className="flex items-center justify-between px-3.5 py-2.5 text-xs"
              >
                <div>
                  <span className="font-medium text-slate-200">{item.workload}</span>
                  <span className="ml-2 font-mono text-[10.5px] text-slate-500">
                    ns/{item.namespace}
                  </span>
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  <span className="text-slate-300">{item.targetReplicas} pods</span>
                  <span className="rounded border border-gold-500/25 bg-gold-500/10 px-1.5 py-0.5 text-[9.5px] text-gold-200">
                    {item.state}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent System Events */}
      <section className="luxury-panel luxury-panel-highlight rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-gold-300" />
            <h2 className="text-sm font-semibold tracking-wide text-slate-100">
              Recent System Events
            </h2>
          </div>
          <span className="font-mono text-[10px] text-slate-400">
            Real API Checks + Demo Drills
          </span>
        </div>

        <div className="mt-4 max-h-64 space-y-2 overflow-y-auto pr-1">
          {systemEvents.map((evt) => (
            <div
              key={evt.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-slate-800/80 bg-navy-950/75 px-3 py-2.5 text-xs"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[9.5px] uppercase ${
                      evt.level === "error"
                        ? "bg-rose-500/15 text-rose-300"
                        : evt.level === "demo"
                        ? "bg-amber-500/15 text-amber-200"
                        : "bg-emerald-500/15 text-emerald-300"
                    }`}
                  >
                    {evt.source}
                  </span>
                  <span className="text-slate-200">{evt.message}</span>
                </div>
              </div>
              <span className="shrink-0 font-mono text-[10.5px] text-slate-500">
                {formatTimestamp(evt.timestamp)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
