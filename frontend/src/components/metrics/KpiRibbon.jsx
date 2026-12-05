import { Activity, Clock, Coins, Radio } from "lucide-react";
import { formatCurrencyUsd, formatDurationMs, formatLatencyMs } from "../../utils/formatters";

export function KpiRibbon({
  health,
  regions,
  apiLatencyMs,
  isConnected,
  lastRtoRecord,
}) {
  const usEast = regions.find((r) => r.id === "us-east");
  const euWest = regions.find((r) => r.id === "eu-west");
  const splitLabel = `${usEast?.traffic_weight ?? 50}% / ${euWest?.traffic_weight ?? 50}%`;
  const anyOutage = regions.some((r) => r.status === "OUTAGE");

  const cards = [
    {
      label: "Control Plane & SQLite",
      value: isConnected ? "ONLINE" : "OFFLINE",
      subvalue: isConnected
        ? `API Ping ${formatLatencyMs(apiLatencyMs)} · ${health?.regions_registered ?? 0} regions`
        : "Verify FastAPI on :8000",
      icon: Radio,
      accent: isConnected ? "text-emerald-300" : "text-rose-300",
      tag: "REAL",
    },
    {
      label: "Traffic Distribution",
      value: splitLabel,
      subvalue: anyOutage ? "Failover Active (Demo Preview)" : "US-East / EU-West Split",
      icon: Activity,
      accent: anyOutage ? "text-amber-300" : "text-gold-200",
      tag: anyOutage ? "DEMO" : "SQLITE",
    },
    {
      label: "Measured Recovery (RTO)",
      value: lastRtoRecord ? formatDurationMs(lastRtoRecord.totalRtoMs) : "Pending Drill",
      subvalue: lastRtoRecord
        ? `Last: ${lastRtoRecord.targetRegion} (UI timer)`
        : "Run outage simulation to measure",
      icon: Clock,
      accent: lastRtoRecord ? "text-emerald-300" : "text-slate-300",
      tag: "DEMO",
    },
    {
      label: "Est. Monthly Cloud Spend",
      value: `${formatCurrencyUsd(795)}/mo`,
      subvalue: `Saves ${formatCurrencyUsd(625)}/mo vs $1,420 baseline`,
      icon: Coins,
      accent: "text-gold-300",
      tag: "SAMPLE",
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="luxury-panel luxury-panel-highlight rounded-2xl p-4 transition hover:border-gold-400/40"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                {card.label}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="rounded border border-gold-500/25 bg-navy-950/90 px-1.5 py-0.5 font-mono text-[9px] text-gold-200">
                  {card.tag}
                </span>
                <Icon className="h-4 w-4 text-gold-400/85" />
              </span>
            </div>
            <div className={`mt-2.5 font-mono text-xl font-semibold ${card.accent}`}>
              {card.value}
            </div>
            <div className="mt-1 truncate text-xs text-slate-400">{card.subvalue}</div>
          </div>
        );
      })}
    </section>
  );
}
