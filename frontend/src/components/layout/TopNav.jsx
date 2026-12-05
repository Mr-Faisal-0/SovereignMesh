import { RefreshCw, ShieldAlert, ShieldCheck, Wifi, WifiOff } from "lucide-react";

export function TopNav({
  isConnected,
  isRefreshing,
  onRefresh,
  environment,
  isOutageActive,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-gold-500/20 bg-navy-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold-400/45 bg-gradient-to-br from-navy-800 to-navy-950 shadow-gold-glow">
            <ShieldCheck className="h-5 w-5 text-gold-300" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-base font-bold tracking-[0.14em] text-slate-50">
                SOVEREIGN<span className="text-gold-400">MESH</span>
              </span>
              <span className="rounded-full border border-gold-500/35 bg-gold-500/10 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-widest text-gold-200">
                Simulation Control Plane
              </span>
              {isOutageActive && (
                <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/45 bg-rose-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-200">
                  <ShieldAlert className="h-3 w-3" />
                  Demo Failover Active
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Multi-Cloud Resilience &amp; FinOps Control Plane
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="hidden rounded-lg border border-slate-700/80 bg-navy-900/90 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-slate-300 sm:inline-flex">
            env: {environment || "local"}
          </span>

          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
              isConnected
                ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                : "border-rose-500/35 bg-rose-500/10 text-rose-300"
            }`}
          >
            {isConnected ? (
              <>
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                <Wifi className="h-3.5 w-3.5" />
                <span>API Online</span>
              </>
            ) : (
              <>
                <span className="h-2 w-2 rounded-full bg-rose-400" />
                <WifiOff className="h-3.5 w-3.5" />
                <span>API Offline</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gold-400/40 bg-gold-500/12 px-3 py-1.5 text-xs font-semibold text-gold-200 transition hover:border-gold-300/70 hover:bg-gold-500/20 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>Ping Health</span>
          </button>
        </div>
      </div>
    </header>
  );
}
