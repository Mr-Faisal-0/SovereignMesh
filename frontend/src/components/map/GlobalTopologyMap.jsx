import { Globe2, Radio, ShieldAlert } from "lucide-react";

const NODE_COORDS = {
  router: { x: 405, y: 126, label: "Global Traffic Mesh", sub: "Anycast Control Plane" },
  "us-east": { x: 252, y: 152, label: "US-East", sub: "AWS Sim · :8001" },
  "eu-west": { x: 520, y: 122, label: "EU-West", sub: "GCP Sim · :8002" },
};

export function GlobalTopologyMap({
  regions,
  selectedRegionId,
  onSelectRegion,
  simulationMode,
  isBackendConnected,
}) {
  const usEast = regions.find((r) => r.id === "us-east");
  const euWest = regions.find((r) => r.id === "eu-west");

  const usDown = usEast?.status === "OUTAGE";
  const euDown = euWest?.status === "OUTAGE";
  const isStandby = !simulationMode && usEast?.status === "STANDBY" && euWest?.status === "STANDBY";

  const statusText = usDown || euDown
    ? "FAILOVER ACTIVE · 100% SURVIVING REGION"
    : isStandby
    ? "BLUEPRINT STANDBY · PHASE 2 PROBING PENDING"
    : "ACTIVE-ACTIVE MESH · BALANCED";

  return (
    <section className="luxury-panel luxury-panel-highlight rounded-2xl p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold-500/30 bg-navy-900">
            <Globe2 className="h-4.5 w-4.5 text-gold-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold tracking-wide text-slate-100">
                Global Infrastructure Topology
              </h2>
              <span className="rounded-full border border-gold-500/25 bg-gold-500/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-gold-200">
                Simulated Geography
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Click a region node to inspect or target for failover simulation
            </p>
          </div>
        </div>

        <div
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] ${
            usDown || euDown
              ? "border-amber-500/40 bg-amber-500/10 text-amber-200"
              : isStandby
              ? "border-gold-500/30 bg-gold-500/10 text-gold-200"
              : "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
          }`}
        >
          <Radio className="h-3.5 w-3.5" />
          <span>{statusText}</span>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-gold-500/15 bg-navy-950/85">
        <svg
          viewBox="0 0 860 360"
          className="h-[270px] w-full sm:h-[320px]"
          role="img"
          aria-label="Global simulated multi-cloud topology map"
        >
          <defs>
            <radialGradient id="oceanGlow" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#12214B" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#040814" stopOpacity="0.95" />
            </radialGradient>
            <linearGradient id="goldArc" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F4E5B2" />
              <stop offset="50%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#34D399" />
            </linearGradient>
            <filter id="nodeGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect width="860" height="360" fill="url(#oceanGlow)" />

          {/* Subtle latitude / longitude graticules */}
          <g stroke="rgba(212, 175, 55, 0.08)" strokeWidth="0.75" strokeDasharray="3 6">
            <line x1="0" y1="90" x2="860" y2="90" />
            <line x1="0" y1="180" x2="860" y2="180" />
            <line x1="0" y1="270" x2="860" y2="270" />
            <line x1="172" y1="0" x2="172" y2="360" />
            <line x1="344" y1="0" x2="344" y2="360" />
            <line x1="516" y1="0" x2="516" y2="360" />
            <line x1="688" y1="0" x2="688" y2="360" />
          </g>

          {/* Stylized continental silhouettes */}
          <g fill="#0E1B3D" stroke="rgba(212, 175, 55, 0.22)" strokeWidth="1">
            {/* North America */}
            <path d="M96 76 L216 62 L274 88 L292 126 L262 162 L226 184 L198 198 L174 176 L142 154 L104 128 Z" />
            {/* South America */}
            <path d="M226 206 L278 214 L308 250 L290 306 L256 334 L238 294 L222 246 Z" />
            {/* Europe */}
            <path d="M446 76 L536 66 L568 92 L548 134 L486 142 L454 126 L440 100 Z" />
            {/* Africa */}
            <path d="M452 154 L536 148 L576 184 L568 242 L526 296 L486 286 L466 232 L442 192 Z" />
            {/* Asia */}
            <path d="M562 72 L706 66 L768 106 L746 156 L688 184 L622 178 L580 144 Z" />
            {/* Oceania */}
            <path d="M686 246 L754 242 L772 284 L728 302 L688 282 Z" />
          </g>

          {/* Inter-region replication / peer link */}
          <path
            d={`M ${NODE_COORDS["us-east"].x} ${NODE_COORDS["us-east"].y} Q 388 212 ${NODE_COORDS["eu-west"].x} ${NODE_COORDS["eu-west"].y}`}
            fill="none"
            stroke={usDown || euDown ? "rgba(244, 63, 94, 0.25)" : "rgba(212, 175, 55, 0.22)"}
            strokeWidth="1.5"
            strokeDasharray="4 6"
          />

          {/* Router -> US-East Traffic Arc */}
          <path
            d={`M ${NODE_COORDS.router.x} ${NODE_COORDS.router.y} Q 320 96 ${NODE_COORDS["us-east"].x} ${NODE_COORDS["us-east"].y}`}
            fill="none"
            stroke={usDown ? "rgba(244, 63, 94, 0.3)" : "url(#goldArc)"}
            strokeWidth={usDown ? 1.5 : Math.max(1.8, ((usEast?.traffic_weight ?? 50) / 100) * 4.5)}
            className={usDown ? "" : "animate-traffic-arc"}
            opacity={isStandby ? 0.45 : 0.95}
          />

          {/* Router -> EU-West Traffic Arc */}
          <path
            d={`M ${NODE_COORDS.router.x} ${NODE_COORDS.router.y} Q 466 86 ${NODE_COORDS["eu-west"].x} ${NODE_COORDS["eu-west"].y}`}
            fill="none"
            stroke={euDown ? "rgba(244, 63, 94, 0.3)" : "url(#goldArc)"}
            strokeWidth={euDown ? 1.5 : Math.max(1.8, ((euWest?.traffic_weight ?? 50) / 100) * 4.5)}
            className={euDown ? "" : "animate-traffic-arc"}
            opacity={isStandby ? 0.45 : 0.95}
          />

          {/* Control Plane Global Router Hub */}
          <g transform={`translate(${NODE_COORDS.router.x}, ${NODE_COORDS.router.y})`}>
            <circle
              r="18"
              fill="rgba(212, 175, 55, 0.08)"
              stroke="rgba(212, 175, 55, 0.35)"
              strokeWidth="1"
            />
            <circle
              r="6"
              fill={isBackendConnected ? "#E8C96D" : "#FB7185"}
              filter="url(#nodeGlow)"
            />
            <text
              y="-25"
              textAnchor="middle"
              className="fill-gold-200 font-mono text-[10px] font-semibold uppercase tracking-wider"
            >
              Control Plane Mesh
            </text>
          </g>

          {/* Region Nodes */}
          {[
            { id: "us-east", data: usEast, isDown: usDown },
            { id: "eu-west", data: euWest, isDown: euDown },
          ].map(({ id, data, isDown }) => {
            const coord = NODE_COORDS[id];
            const isSelected = selectedRegionId === id;
            const weight = data?.traffic_weight ?? 50;
            const nodeColor = isDown
              ? "#FB7185"
              : data?.status === "STANDBY"
              ? "#E8C96D"
              : "#34D399";

            return (
              <g
                key={id}
                transform={`translate(${coord.x}, ${coord.y})`}
                onClick={() => onSelectRegion(id)}
                className="cursor-pointer"
              >
                <circle
                  r={isSelected ? 24 : 20}
                  fill={isDown ? "rgba(244, 63, 94, 0.14)" : "rgba(52, 211, 153, 0.09)"}
                  stroke={isSelected ? "#E8C96D" : nodeColor}
                  strokeOpacity={isSelected ? 0.9 : 0.45}
                  strokeWidth={isSelected ? 1.8 : 1}
                />
                {!isDown && (
                  <circle
                    r="13"
                    fill="none"
                    stroke={nodeColor}
                    strokeOpacity="0.35"
                    strokeWidth="1"
                  />
                )}
                <circle r="7" fill={nodeColor} filter="url(#nodeGlow)" />

                <g transform="translate(0, 34)">
                  <rect
                    x="-62"
                    y="-10"
                    width="124"
                    height="36"
                    rx="8"
                    fill="rgba(4, 8, 20, 0.9)"
                    stroke={isDown ? "rgba(244, 63, 94, 0.45)" : "rgba(212, 175, 55, 0.25)"}
                  />
                  <text
                    y="4"
                    textAnchor="middle"
                    className="fill-slate-100 font-sans text-[11px] font-semibold"
                  >
                    {coord.label} ({weight}%)
                  </text>
                  <text
                    y="18"
                    textAnchor="middle"
                    className={`font-mono text-[9.5px] ${
                      isDown ? "fill-rose-300" : "fill-gold-300"
                    }`}
                  >
                    {data?.status || "STANDBY"} · {coord.sub}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gold-500/15 bg-navy-900/70 px-4 py-2.5 text-[11px] text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Active Healthy
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-gold-300" /> Blueprint Standby (Phase 1)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-400" /> Regional Outage
            </span>
          </div>
          { (usDown || euDown) && (
            <span className="inline-flex items-center gap-1.5 font-mono text-amber-300">
              <ShieldAlert className="h-3.5 w-3.5" />
              Traffic isolated to surviving region
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
