import {
  Activity,
  BarChart3,
  Box,
  Coins,
  Flame,
  Globe2,
  LayoutDashboard,
  Rocket,
  Settings,
} from "lucide-react";

export const NAV_ITEMS = [
  { id: "overview", label: "Overview", badge: "LIVE", planned: false, icon: LayoutDashboard },
  { id: "global-infrastructure", label: "Global Infrastructure", badge: "P1+P2", planned: false, icon: Globe2 },
  { id: "failover-recovery", label: "Failover & Recovery", badge: "DEMO", planned: false, icon: Activity },
  { id: "kubernetes", label: "Kubernetes", badge: "PHASE 4", planned: true, icon: Box },
  { id: "deployments", label: "Deployments", badge: "PHASE 5", planned: true, icon: Rocket },
  { id: "monitoring", label: "Monitoring", badge: "PHASE 6", planned: true, icon: BarChart3 },
  { id: "finops", label: "FinOps", badge: "PHASE 7", planned: true, icon: Coins },
  { id: "chaos-engineering", label: "Chaos Engineering", badge: "PHASE 6", planned: true, icon: Flame },
  { id: "settings", label: "Settings", badge: "LIVE", planned: false, icon: Settings },
];

export function Sidebar({ activeSection, onSelectSection }) {
  return (
    <aside className="w-full shrink-0 lg:w-64">
      <div className="luxury-panel rounded-2xl p-3 lg:sticky lg:top-24">
        <div className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-300/80">
          Command Navigation
        </div>

        <nav className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs transition ${
                  isActive
                    ? "border border-gold-400/45 bg-gold-500/12 font-semibold text-gold-100 shadow-gold"
                    : "border border-transparent text-slate-300 hover:border-gold-500/20 hover:bg-navy-800/60 hover:text-slate-100"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? "text-gold-300" : item.planned ? "text-slate-500" : "text-slate-400"
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                <span
                  className={`ml-2 shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[9.5px] ${
                    isActive
                      ? "bg-gold-500/25 text-gold-200"
                      : item.planned
                      ? "bg-navy-950/90 text-slate-500"
                      : "bg-emerald-500/15 text-emerald-300"
                  }`}
                >
                  {item.badge}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="gold-divider my-3" />
        <div className="rounded-xl border border-gold-500/15 bg-navy-950/70 px-3 py-2.5 text-[11px] leading-relaxed text-slate-400">
          <span className="font-semibold text-gold-200">M1 Local Profile:</span> Phase 1 FastAPI +
          SQLite core active. Future modules show architectural previews without simulated writes.
        </div>
      </div>
    </aside>
  );
}
