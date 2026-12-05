import { Coins, TrendingDown } from "lucide-react";
import { formatCurrencyUsd } from "../../utils/formatters";

const DEMO_FINOPS = {
  baselineMonthlyUsd: 1420,
  optimizedMonthlyUsd: 795,
  savingsUsd: 625,
  savingsPct: 44,
  levers: [
    { label: "HPA Right-Sizing & Scale-to-Demand", savingsUsd: 265, pct: 42 },
    { label: "Spot Capacity Mix (60% Burst Workers)", savingsUsd: 245, pct: 39 },
    { label: "Idle Node Elimination (Multi-Region)", savingsUsd: 115, pct: 19 },
  ],
};

export function FinOpsDashboard() {
  return (
    <section className="luxury-panel luxury-panel-highlight rounded-2xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Coins className="h-4 w-4 text-gold-300" />
          <h2 className="text-sm font-semibold tracking-wide text-slate-100">
            Monthly Cloud Spend &amp; Optimization Savings
          </h2>
        </div>
        <span className="rounded-full border border-gold-500/30 bg-gold-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-gold-200">
          Demo Model · Phase 7 Infracost
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800/90 bg-navy-950/75 p-3.5">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">
            Baseline On-Demand
          </div>
          <div className="mt-1.5 font-mono text-xl font-semibold text-slate-200">
            {formatCurrencyUsd(DEMO_FINOPS.baselineMonthlyUsd)}
            <span className="text-xs font-normal text-slate-500">/mo</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">Static 2x4-node spec</div>
        </div>

        <div className="rounded-xl border border-gold-500/30 bg-navy-950/75 p-3.5">
          <div className="text-[10px] uppercase tracking-wider text-gold-300">
            Modeled Optimized
          </div>
          <div className="mt-1.5 font-mono text-xl font-semibold text-gold-200">
            {formatCurrencyUsd(DEMO_FINOPS.optimizedMonthlyUsd)}
            <span className="text-xs font-normal text-gold-300/60">/mo</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">HPA + 60% Spot target</div>
        </div>

        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5">
          <div className="text-[10px] uppercase tracking-wider text-emerald-300">
            Projected Savings
          </div>
          <div className="mt-1.5 flex items-baseline gap-2 font-mono text-xl font-semibold text-emerald-300">
            <span>{formatCurrencyUsd(DEMO_FINOPS.savingsUsd)}</span>
            <span className="inline-flex items-center gap-0.5 text-xs">
              <TrendingDown className="h-3.5 w-3.5" />
              {DEMO_FINOPS.savingsPct}%
            </span>
          </div>
          <div className="mt-1 text-[11px] text-emerald-200/70">Sample estimate only</div>
        </div>
      </div>

      <div className="mt-4 space-y-2.5 rounded-xl border border-slate-800/80 bg-navy-950/65 p-3.5">
        <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
          Savings Attribution Breakdown (Sample Demo Data)
        </div>
        {DEMO_FINOPS.levers.map((lever) => (
          <div key={lever.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300">{lever.label}</span>
              <span className="font-mono text-emerald-300">
                -{formatCurrencyUsd(lever.savingsUsd)}/mo
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-navy-900">
              <div
                className="h-full rounded-full bg-gradient-to-r from-gold-500 to-emerald-400"
                style={{ width: `${lever.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
