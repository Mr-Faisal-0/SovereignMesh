import { Globe2, Server } from "lucide-react";
import { formatLatencyMs, formatTimestamp, getStatusTone } from "../../utils/formatters";

export function RegionHealthCard({ region, isSelected, onSelect }) {
  const tone = getStatusTone(region.status);
  const isOutage = region.status === "OUTAGE";

  return (
    <button
      type="button"
      onClick={() => onSelect?.(region.id)}
      className={`luxury-panel luxury-panel-highlight w-full rounded-2xl p-5 text-left transition ${
        isOutage
          ? "border-rose-500/45 bg-rose-950/20"
          : isSelected
          ? "border-gold-400/55 shadow-gold-glow"
          : "hover:border-gold-400/35"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold-500/30 bg-navy-900/90">
            <Globe2 className={`h-5 w-5 ${isOutage ? "text-rose-300" : "text-gold-300"}`} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">{region.display_name}</h3>
            <p className="font-mono text-xs text-slate-400">{region.endpoint_url}</p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${tone.badge}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
          {region.status}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-slate-800/85 bg-navy-950/70 p-3">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-500">Traffic Share</div>
          <div className="mt-1 font-mono text-sm font-semibold text-gold-200">
            {region.traffic_weight}%
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-500">Target Pods</div>
          <div className="mt-1 flex items-center gap-1 font-mono text-sm font-semibold text-slate-200">
            <Server className="h-3.5 w-3.5 text-slate-400" />
            {isOutage ? 0 : region.replicas}
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-500">Probe Latency</div>
          <div className="mt-1 font-mono text-sm font-semibold text-slate-300">
            {isOutage
              ? "TIMEOUT"
              : region.status === "STANDBY"
              ? "Pending P2"
              : formatLatencyMs(region.latency_ms)}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
        <span>Simulated Region · {region.id}</span>
        <span>Updated: {formatTimestamp(region.updated_at)}</span>
      </div>
    </button>
  );
}
