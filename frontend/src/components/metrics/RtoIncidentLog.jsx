import { History } from "lucide-react";
import { formatDurationMs, formatTimestamp } from "../../utils/formatters";

export function RtoIncidentLog({ incidents }) {
  return (
    <section className="luxury-panel luxury-panel-highlight rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-gold-300" />
          <h2 className="text-sm font-semibold tracking-wide text-slate-100">
            Failover Event Timeline
          </h2>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
          {incidents.length} recorded {incidents.length === 1 ? "event" : "events"}
        </span>
      </div>

      {incidents.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-gold-500/20 bg-navy-950/60 px-4 py-6 text-center text-xs text-slate-400">
          No regional failover drills executed yet. Click{" "}
          <span className="font-semibold text-gold-200">Simulate Regional Outage</span> to record a
          timed failover event.
        </div>
      ) : (
        <div className="mt-4 space-y-2.5">
          {incidents.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800/90 bg-navy-950/75 px-3.5 py-2.5 text-xs"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                      item.status === "RECOVERED"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-amber-500/15 text-amber-200"
                    }`}
                  >
                    {item.status}
                  </span>
                  <span className="font-medium text-slate-100">
                    {item.targetRegion} → {item.fallbackRegion}
                  </span>
                  <span className="rounded border border-gold-500/25 bg-gold-500/10 px-1.5 py-0.5 font-mono text-[9.5px] text-gold-200">
                    {item.tag}
                  </span>
                </div>
                <div className="mt-1 font-mono text-[10.5px] text-slate-400">
                  Started {formatTimestamp(item.startedAt)} · Detect{" "}
                  {formatDurationMs(item.detectionMs)} · Shift{" "}
                  {formatDurationMs(item.switchoverMs)}
                </div>
              </div>

              <div className="text-right font-mono">
                <div className="text-[10px] uppercase text-slate-500">Measured RTO</div>
                <div className="text-sm font-semibold text-gold-200">
                  {formatDurationMs(item.totalRtoMs)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
