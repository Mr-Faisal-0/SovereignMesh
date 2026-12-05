import { Cpu, MemoryStick } from "lucide-react";

const DEMO_UTILIZATION = [
  { region: "US-East (AWS Sim)", cpuPct: 34, memPct: 48, note: "2 planned pods" },
  { region: "EU-West (GCP Sim)", cpuPct: 31, memPct: 44, note: "2 planned pods" },
];

export function ChaosPanel({ regions }) {
  return (
    <section className="luxury-panel luxury-panel-highlight rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-gold-300" />
          <h2 className="text-sm font-semibold tracking-wide text-slate-100">
            CPU &amp; Memory Utilization
          </h2>
        </div>
        <span className="rounded-full border border-gold-500/30 bg-gold-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-gold-200">
          Demo Telemetry · Phase 6 Prometheus
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {DEMO_UTILIZATION.map((item, idx) => {
          const matching = regions[idx];
          const isDown = matching?.status === "OUTAGE";
          const cpu = isDown ? 0 : item.cpuPct;
          const mem = isDown ? 0 : item.memPct;

          return (
            <div
              key={item.region}
              className="rounded-xl border border-slate-800/85 bg-navy-950/75 p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200">
                  {matching?.display_name || item.region}
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  {isDown ? "OUTAGE (0%)" : item.note}
                </span>
              </div>

              <div className="mt-3 space-y-3">
                <div>
                  <div className="mb-1 flex items-center justify-between font-mono text-[11px]">
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Cpu className="h-3 w-3 text-gold-300" /> CPU
                    </span>
                    <span className="text-gold-200">{cpu}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-navy-900">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-300 transition-all duration-500"
                      style={{ width: `${cpu}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between font-mono text-[11px]">
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <MemoryStick className="h-3 w-3 text-emerald-300" /> Memory
                    </span>
                    <span className="text-emerald-300">{mem}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-navy-900">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-500"
                      style={{ width: `${mem}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
