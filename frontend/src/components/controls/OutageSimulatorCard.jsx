import { AlertOctagon, CheckCircle2, Clock, RotateCcw, ShieldAlert, Zap } from "lucide-react";
import { formatDurationMs } from "../../utils/formatters";

const STEPS = [
  { key: "injected", label: "Fault Injected" },
  { key: "detected", label: "Probe Failed (2x)" },
  { key: "rerouted", label: "Traffic Shifted" },
  { key: "verified", label: "Surviving Verified" },
];

export function OutageSimulatorCard({
  regions,
  selectedRegionId,
  onSelectRegion,
  outageState,
  onSimulateOutage,
  onRestoreRegion,
  lastRtoRecord,
}) {
  const activeOutageRegion = regions.find((r) => r.status === "OUTAGE");
  const isBusy = outageState.phase === "running";
  const isOutageActive = Boolean(activeOutageRegion);

  const currentStepIndex = STEPS.findIndex((s) => s.key === outageState.step);

  return (
    <section className="luxury-panel luxury-panel-highlight rounded-2xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4.5 w-4.5 text-gold-300" />
            <h2 className="text-sm font-semibold tracking-wide text-slate-100">
              Regional Outage &amp; Failover Control
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Test multi-region resilience and observe measured failover timing
          </p>
        </div>

        <span className="rounded-full border border-gold-500/30 bg-gold-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-gold-200">
          UI Demo Simulation · P2 Backend Pending
        </span>
      </div>

      {/* Region Target Selector */}
      <div className="mt-4">
        <div className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
          Target Region for Fault Injection
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {regions.map((region) => {
            const selected = selectedRegionId === region.id;
            const down = region.status === "OUTAGE";
            return (
              <button
                key={region.id}
                type="button"
                disabled={isBusy || isOutageActive}
                onClick={() => onSelectRegion(region.id)}
                className={`rounded-xl border px-3 py-2.5 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  down
                    ? "border-rose-500/50 bg-rose-950/35 text-rose-200"
                    : selected
                    ? "border-gold-400/60 bg-gold-500/10 text-gold-100 shadow-gold"
                    : "border-slate-800 bg-navy-950/60 text-slate-300 hover:border-gold-500/30"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>{region.display_name}</span>
                  <span className="font-mono text-[10px]">{region.traffic_weight}%</span>
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                  Status: {region.status}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        {!isOutageActive ? (
          <button
            type="button"
            disabled={isBusy || regions.length < 2}
            onClick={() => onSimulateOutage(selectedRegionId)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-400/50 bg-gradient-to-r from-rose-600/85 to-amber-600/80 px-4 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition hover:from-rose-500 hover:to-amber-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <AlertOctagon className={`h-4 w-4 ${isBusy ? "animate-pulse" : ""}`} />
            <span>
              {isBusy
                ? `Executing Failover Sequence (${Math.round(outageState.elapsedMs)} ms)...`
                : `Simulate Regional Outage (${selectedRegionId})`}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onRestoreRegion(activeOutageRegion.id)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-600/80 px-4 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-500"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Restore {activeOutageRegion.display_name} to Active-Active</span>
          </button>
        )}
      </div>

      {/* Stepper & Live RTO Readout */}
      <div className="mt-4 rounded-xl border border-slate-800/90 bg-navy-950/75 p-3.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-medium text-gold-200">
            <Clock className="h-3.5 w-3.5 text-gold-400" />
            Recovery Time Measurement (RTO)
          </span>
          <span className="font-mono font-semibold text-emerald-300">
            {isBusy
              ? `${Math.round(outageState.elapsedMs)} ms`
              : lastRtoRecord
              ? formatDurationMs(lastRtoRecord.totalRtoMs)
              : "No drill run yet"}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {STEPS.map((step, idx) => {
            const reached =
              outageState.phase === "completed" ||
              (currentStepIndex >= idx && currentStepIndex !== -1);
            return (
              <div
                key={step.key}
                className={`rounded-lg border px-2 py-1.5 text-center transition ${
                  reached
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                    : "border-slate-800 bg-navy-900/60 text-slate-500"
                }`}
              >
                <div className="flex items-center justify-center gap-1 font-mono text-[10px]">
                  {reached ? <CheckCircle2 className="h-3 w-3 text-emerald-400" /> : <Zap className="h-3 w-3" />}
                  <span>T{idx}</span>
                </div>
                <div className="mt-0.5 truncate text-[10px]">{step.label}</div>
              </div>
            );
          })}
        </div>

        {lastRtoRecord && (
          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-2.5 font-mono text-[11px]">
            <div>
              <span className="block text-[9.5px] text-slate-500">DETECTION</span>
              <span className="text-slate-200">{formatDurationMs(lastRtoRecord.detectionMs)}</span>
            </div>
            <div>
              <span className="block text-[9.5px] text-slate-500">SWITCHOVER</span>
              <span className="text-gold-200">{formatDurationMs(lastRtoRecord.switchoverMs)}</span>
            </div>
            <div>
              <span className="block text-[9.5px] text-slate-500">VERIFICATION</span>
              <span className="text-emerald-300">{formatDurationMs(lastRtoRecord.verificationMs)}</span>
            </div>
          </div>
        )}
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
        <strong className="text-gold-200">Technical Transparency:</strong> This preview measures
        client-side failover state transitions while the backend is in Phase 1. Real HTTP health-probe
        detection and SQLite RTO persistence activate in Phase 2.
      </p>
    </section>
  );
}
