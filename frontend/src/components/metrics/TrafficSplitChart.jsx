import { Activity } from "lucide-react";

export function TrafficSplitChart({ regions, trafficHistory, isDemoActive }) {
  const usEast = regions.find((r) => r.id === "us-east");
  const euWest = regions.find((r) => r.id === "eu-west");
  const usWeight = usEast?.traffic_weight ?? 50;
  const euWeight = euWest?.traffic_weight ?? 50;

  // Build crisp SVG polyline points for the recent traffic split history
  const width = 460;
  const height = 110;
  const points = trafficHistory.length > 1 ? trafficHistory : [
    { us: usWeight, eu: euWeight },
    { us: usWeight, eu: euWeight },
  ];

  const toPoints = (key) =>
    points
      .map((pt, idx) => {
        const x = (idx / Math.max(points.length - 1, 1)) * (width - 16) + 8;
        const y = height - 10 - (pt[key] / 100) * (height - 24);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

  return (
    <section className="luxury-panel luxury-panel-highlight rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-gold-300" />
          <h2 className="text-sm font-semibold tracking-wide text-slate-100">
            Active-Active Traffic Distribution
          </h2>
        </div>
        <span className="rounded-full border border-gold-500/25 bg-navy-900/90 px-2.5 py-0.5 font-mono text-[10px] text-gold-200">
          {isDemoActive ? "Live Demo Routing" : "Configured Split (Demo Preview)"}
        </span>
      </div>

      {/* Horizontal Split Bar */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
          <span className="text-gold-200">US-East: {usWeight}%</span>
          <span className="text-emerald-300">EU-West: {euWeight}%</span>
        </div>
        <div className="flex h-3 w-full overflow-hidden rounded-full border border-slate-800 bg-navy-950 p-0.5">
          <div
            className="h-full rounded-l-full bg-gradient-to-r from-gold-600 to-gold-300 transition-all duration-500"
            style={{ width: `${usWeight}%` }}
          />
          <div
            className="h-full rounded-r-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-all duration-500"
            style={{ width: `${euWeight}%` }}
          />
        </div>
      </div>

      {/* Time-series Split Trend */}
      <div className="mt-4 rounded-xl border border-slate-800/80 bg-navy-950/75 p-3">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-28 w-full">
          <line x1="8" y1={height / 2} x2={width - 8} y2={height / 2} stroke="rgba(148,163,184,0.14)" strokeDasharray="3 4" />
          <polyline
            fill="none"
            stroke="#E8C96D"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={toPoints("us")}
          />
          <polyline
            fill="none"
            stroke="#34D399"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={toPoints("eu")}
          />
        </svg>
        <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-slate-400">
          <span>Routing Weight History (0–100%)</span>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-gold-200">
              <span className="h-1.5 w-3 rounded bg-gold-300" /> US-East
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <span className="h-1.5 w-3 rounded bg-emerald-400" /> EU-West
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
