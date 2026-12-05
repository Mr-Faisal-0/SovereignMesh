import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, Lock, Terminal } from "lucide-react";
import { API_BASE_URL, fetchControlPlaneHealth, fetchRegions } from "./api/client";
import { OutageSimulatorCard } from "./components/controls/OutageSimulatorCard";
import { FinOpsDashboard } from "./components/finops/FinOpsDashboard";
import { NAV_ITEMS, Sidebar } from "./components/layout/Sidebar";
import { TopNav } from "./components/layout/TopNav";
import { GlobalTopologyMap } from "./components/map/GlobalTopologyMap";
import { KpiRibbon } from "./components/metrics/KpiRibbon";
import { RegionHealthCard } from "./components/metrics/RegionHealthCard";
import { RtoIncidentLog } from "./components/metrics/RtoIncidentLog";
import { TrafficSplitChart } from "./components/metrics/TrafficSplitChart";
import { ChaosPanel } from "./components/ops/ChaosPanel";
import { GitOpsStatusPanel } from "./components/ops/GitOpsStatusPanel";
import { formatTimestamp } from "./utils/formatters";

const PLANNED_DETAILS = {
  kubernetes: {
    phase: "Phase 4",
    title: "Kubernetes (Kind) Multi-Namespace Topology",
    summary:
      "Local Kind cluster with control-plane, region-us-east, and region-eu-west namespaces, HPAs, and least-privilege RBAC.",
    items: [
      "infra/kind/kind-config.yaml (Apple Silicon ARM64 profile)",
      "infra/k8s/base/ Deployments, Services, and HPAs",
      "Real pod-level termination and recovery verification",
    ],
  },
  deployments: {
    phase: "Phase 5",
    title: "GitOps (Argo CD) & CI/CD Rollback Pipeline",
    summary:
      "Declarative GitOps synchronization via single-replica Argo CD and automated validation workflows in GitHub Actions.",
    items: [
      ".github/workflows/ci.yml (pytest, Vite build, tf validate, kubeconform)",
      ".github/workflows/cd-rollback-demo.yml",
      "infra/k8s/gitops/argocd-app.yaml",
    ],
  },
  monitoring: {
    phase: "Phase 6",
    title: "Prometheus & Grafana Observability",
    summary:
      "Lightweight standalone Prometheus scraping /metrics from Control Plane & region nodes with pre-provisioned Grafana dashboards.",
    items: [
      "Live HTTP probe latency histograms and error counters",
      "Active traffic distribution & failover dip visualizations",
      "Container CPU & memory telemetry (~400 MB RAM footprint)",
    ],
  },
  finops: {
    phase: "Phase 7",
    title: "FinOps Cost Modeling & Infracost",
    summary:
      "Static cost estimation from Terraform reference blueprints combined with interactive Autoscaling, Spot Mix, and Right-Sizing policies.",
    items: [
      "infra/terraform/finops-blueprint/infracost-baseline.json",
      "SQLite-backed FinOps optimization policy persistence",
      "Modeled hourly/monthly cost savings calculator",
    ],
  },
  "chaos-engineering": {
    phase: "Phase 6",
    title: "Controlled Chaos Engineering",
    summary:
      "Time-bounded PodChaos and latency fault experiments with automatic safety rollbacks and M1-compatible Python/K8s fallback.",
    items: [
      "infra/k8s/chaos/pod-kill-us-east.yaml",
      "Chaos experiment audit log in SQLite",
      "Automatic failover & RTO validation under fault injection",
    ],
  },
};

export function App() {
  const [activeSection, setActiveSection] = useState("overview");
  const [health, setHealth] = useState(null);
  const [backendRegions, setBackendRegions] = useState([]);
  const [apiLatencyMs, setApiLatencyMs] = useState(null);
  const [error, setError] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [selectedRegionId, setSelectedRegionId] = useState("us-east");
  const [demoOutageRegionId, setDemoOutageRegionId] = useState(null);
  const [outageState, setOutageState] = useState({
    phase: "idle",
    step: null,
    elapsedMs: 0,
  });
  const [incidents, setIncidents] = useState([]);
  const [trafficHistory, setTrafficHistory] = useState([
    { us: 50, eu: 50 },
    { us: 50, eu: 50 },
    { us: 50, eu: 50 },
    { us: 50, eu: 50 },
  ]);
  const [systemEvents, setSystemEvents] = useState([]);
  const timersRef = useRef([]);
  const initialLoggedRef = useRef(false);

  const appendEvent = useCallback((source, message, level = "info") => {
    setSystemEvents((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        source,
        message,
        level,
        timestamp: new Date().toISOString(),
      },
      ...prev.slice(0, 14),
    ]);
  }, []);

  const loadTelemetry = useCallback(
    async (manual = false) => {
      setIsRefreshing(true);
      try {
        const [healthRes, regionsRes] = await Promise.all([
          fetchControlPlaneHealth(),
          fetchRegions(),
        ]);
        setHealth(healthRes.data);
        setApiLatencyMs(healthRes.elapsedMs);
        setBackendRegions(regionsRes.data.regions || []);
        setError("");

        if (manual || !initialLoggedRef.current) {
          initialLoggedRef.current = true;
          appendEvent(
            "API",
            `GET /api/v1/health 200 OK (${healthRes.elapsedMs.toFixed(1)} ms) · SQLite ${
              healthRes.data.regions_registered
            } regions`,
            "info"
          );
        }
      } catch (err) {
        const msg = err.message || "Unable to connect to Control Plane API";
        setError(msg);
        setHealth(null);
        appendEvent("API", `Health check failed: ${msg}`, "error");
      } finally {
        setIsRefreshing(false);
      }
    },
    [appendEvent]
  );

  useEffect(() => {
    loadTelemetry(false);
    const interval = setInterval(() => loadTelemetry(false), 5000);
    return () => {
      clearInterval(interval);
      timersRef.current.forEach((id) => clearTimeout(id));
    };
  }, [loadTelemetry]);

  // Combine real SQLite region payloads with any active UI demo outage overlay
  const displayRegions = useMemo(() => {
    if (!demoOutageRegionId) return backendRegions;
    return backendRegions.map((region) => {
      const isDown = region.id === demoOutageRegionId;
      return {
        ...region,
        status: isDown ? "OUTAGE" : "HEALTHY",
        traffic_weight: isDown ? 0 : 100,
        latency_ms: isDown ? 0 : 18.4,
      };
    });
  }, [backendRegions, demoOutageRegionId]);

  const handleSimulateOutage = useCallback(
    (targetId) => {
      timersRef.current.forEach((id) => clearTimeout(id));
      timersRef.current = [];

      const startedPerf = performance.now();
      const startedIso = new Date().toISOString();
      const fallbackId = targetId === "us-east" ? "eu-west" : "us-east";

      setOutageState({ phase: "running", step: "injected", elapsedMs: 0 });
      appendEvent("DEMO", `Outage injected on ${targetId} (UI simulation preview)`, "demo");

      const tickInterval = setInterval(() => {
        setOutageState((prev) =>
          prev.phase === "running"
            ? { ...prev, elapsedMs: performance.now() - startedPerf }
            : prev
        );
      }, 40);

      const t1 = setTimeout(() => {
        setOutageState((prev) => ({ ...prev, step: "detected" }));
      }, 420);

      const t2 = setTimeout(() => {
        setDemoOutageRegionId(targetId);
        setOutageState((prev) => ({ ...prev, step: "rerouted" }));
        setTrafficHistory((prev) => [
          ...prev.slice(-11),
          targetId === "us-east" ? { us: 0, eu: 100 } : { us: 100, eu: 0 },
        ]);
      }, 640);

      const t3 = setTimeout(() => {
        clearInterval(tickInterval);
        const totalRtoMs = performance.now() - startedPerf;
        const detectionMs = 420;
        const switchoverMs = 220;
        const verificationMs = Math.max(40, totalRtoMs - detectionMs - switchoverMs);

        setOutageState({
          phase: "completed",
          step: "verified",
          elapsedMs: totalRtoMs,
        });

        setIncidents((prev) => [
          {
            id: Date.now(),
            targetRegion: targetId,
            fallbackRegion: fallbackId,
            startedAt: startedIso,
            detectionMs,
            switchoverMs,
            verificationMs,
            totalRtoMs,
            status: "FAILED_OVER",
            tag: "UI DEMO",
          },
          ...prev,
        ]);

        appendEvent(
          "DEMO",
          `Failover verified: 100% traffic routed to ${fallbackId} in ${Math.round(totalRtoMs)} ms`,
          "demo"
        );
      }, 920);

      timersRef.current = [tickInterval, t1, t2, t3];
    },
    [appendEvent]
  );

  const handleRestoreRegion = useCallback(
    (targetId) => {
      timersRef.current.forEach((id) => clearTimeout(id));
      timersRef.current = [];

      setDemoOutageRegionId(null);
      setOutageState({ phase: "idle", step: null, elapsedMs: 0 });
      setTrafficHistory((prev) => [...prev.slice(-11), { us: 50, eu: 50 }]);
      setIncidents((prev) =>
        prev.map((inc, idx) => (idx === 0 ? { ...inc, status: "RECOVERED" } : inc))
      );
      appendEvent("DEMO", `Region ${targetId} restored to 50/50 active-active blueprint`, "info");
    },
    [appendEvent]
  );

  const isConnected = Boolean(health && health.status === "ok");
  const lastRtoRecord = incidents[0] || null;
  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeSection);
  const plannedMeta = PLANNED_DETAILS[activeSection];

  return (
    <div className="command-grid-bg min-h-screen">
      <TopNav
        isConnected={isConnected}
        isRefreshing={isRefreshing}
        onRefresh={() => loadTelemetry(true)}
        environment={health?.environment}
        isOutageActive={Boolean(demoOutageRegionId)}
      />

      <main className="mx-auto flex max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
        <Sidebar activeSection={activeSection} onSelectSection={setActiveSection} />

        <div className="min-w-0 flex-1 space-y-6">
          {error && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/40 bg-rose-950/35 px-4 py-3 text-xs text-rose-200">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>
                  Control Plane unreachable ({API_BASE_URL}): <strong>{error}</strong>
                </span>
              </div>
              <span className="font-mono text-[11px] text-rose-300/80">
                Run FastAPI on port 8000
              </span>
            </div>
          )}

          {activeSection === "overview" && (
            <>
              <KpiRibbon
                health={health}
                regions={displayRegions}
                apiLatencyMs={apiLatencyMs}
                isConnected={isConnected}
                lastRtoRecord={lastRtoRecord}
              />

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                <div className="xl:col-span-7">
                  <GlobalTopologyMap
                    regions={displayRegions}
                    selectedRegionId={selectedRegionId}
                    onSelectRegion={setSelectedRegionId}
                    simulationMode={Boolean(demoOutageRegionId)}
                    isBackendConnected={isConnected}
                  />
                </div>
                <div className="xl:col-span-5">
                  <OutageSimulatorCard
                    regions={displayRegions}
                    selectedRegionId={selectedRegionId}
                    onSelectRegion={setSelectedRegionId}
                    outageState={outageState}
                    onSimulateOutage={handleSimulateOutage}
                    onRestoreRegion={handleRestoreRegion}
                    lastRtoRecord={lastRtoRecord}
                  />
                </div>
              </div>

              <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {displayRegions.map((region) => (
                  <RegionHealthCard
                    key={region.id}
                    region={region}
                    isSelected={selectedRegionId === region.id}
                    onSelect={setSelectedRegionId}
                  />
                ))}
              </section>

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <TrafficSplitChart
                  regions={displayRegions}
                  trafficHistory={trafficHistory}
                  isDemoActive={Boolean(demoOutageRegionId)}
                />
                <RtoIncidentLog incidents={incidents} />
              </div>

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <FinOpsDashboard />
                <ChaosPanel regions={displayRegions} />
              </div>

              <GitOpsStatusPanel health={health} systemEvents={systemEvents} />
            </>
          )}

          {activeSection === "global-infrastructure" && (
            <div className="space-y-6">
              <GlobalTopologyMap
                regions={displayRegions}
                selectedRegionId={selectedRegionId}
                onSelectRegion={setSelectedRegionId}
                simulationMode={Boolean(demoOutageRegionId)}
                isBackendConnected={isConnected}
              />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {displayRegions.map((region) => (
                  <RegionHealthCard
                    key={region.id}
                    region={region}
                    isSelected={selectedRegionId === region.id}
                    onSelect={setSelectedRegionId}
                  />
                ))}
              </div>
            </div>
          )}

          {activeSection === "failover-recovery" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <OutageSimulatorCard
                  regions={displayRegions}
                  selectedRegionId={selectedRegionId}
                  onSelectRegion={setSelectedRegionId}
                  outageState={outageState}
                  onSimulateOutage={handleSimulateOutage}
                  onRestoreRegion={handleRestoreRegion}
                  lastRtoRecord={lastRtoRecord}
                />
                <TrafficSplitChart
                  regions={displayRegions}
                  trafficHistory={trafficHistory}
                  isDemoActive={Boolean(demoOutageRegionId)}
                />
              </div>
              <RtoIncidentLog incidents={incidents} />
            </div>
          )}

          {plannedMeta && (
            <div className="space-y-6">
              <section className="luxury-panel luxury-panel-highlight rounded-2xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold-500/35 bg-navy-900">
                      <Lock className="h-5 w-5 text-gold-300" />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-slate-100">
                        {plannedMeta.title}
                      </h2>
                      <p className="text-xs text-slate-400">
                        Scheduled for implementation in {plannedMeta.phase}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-gold-500/35 bg-gold-500/10 px-3 py-1 font-mono text-xs text-gold-200">
                    PLANNED · {plannedMeta.phase.toUpperCase()}
                  </span>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-slate-300">
                  {plannedMeta.summary}
                </p>

                <ul className="mt-4 space-y-2 rounded-xl border border-slate-800/80 bg-navy-950/70 p-4 text-xs text-slate-300">
                  {plannedMeta.items.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Info className="h-3.5 w-3.5 shrink-0 text-gold-300" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {activeSection === "finops" && <FinOpsDashboard />}
              {(activeSection === "monitoring" || activeSection === "chaos-engineering") && (
                <ChaosPanel regions={displayRegions} />
              )}
              {(activeSection === "kubernetes" || activeSection === "deployments") && (
                <GitOpsStatusPanel health={health} systemEvents={systemEvents} />
              )}
            </div>
          )}

          {activeSection === "settings" && (
            <section className="luxury-panel luxury-panel-highlight rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold-500/15 pb-3">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-gold-300" />
                  <h2 className="text-sm font-semibold text-slate-100">
                    Control Plane Connection &amp; Environment Diagnostics
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-slate-400">
                  Last check: {formatTimestamp(health?.timestamp)}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-800/80 bg-navy-950/75 p-4 font-mono text-xs">
                  <div className="mb-2 text-[10px] uppercase tracking-widest text-gold-300">
                    Live /api/v1/health Response
                  </div>
                  <pre className="overflow-x-auto leading-relaxed text-slate-300">
                    {health
                      ? JSON.stringify(health, null, 2)
                      : "// Control Plane API unavailable"}
                  </pre>
                </div>

                <div className="rounded-xl border border-slate-800/80 bg-navy-950/75 p-4 text-xs">
                  <div className="text-[10px] font-semibold uppercase tracking-widest text-gold-300">
                    Active Endpoint &amp; Verification
                  </div>
                  <div className="mt-3 space-y-2.5 text-slate-300">
                    <div>
                      <span className="text-slate-500">API Base URL: </span>
                      <code className="font-mono text-gold-200">{API_BASE_URL}</code>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2
                        className={`h-4 w-4 ${
                          isConnected ? "text-emerald-400" : "text-slate-600"
                        }`}
                      />
                      <span>
                        Current View: <strong>{activeNavMeta?.label}</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2
                        className={`h-4 w-4 ${
                          health?.database_connected ? "text-emerald-400" : "text-slate-600"
                        }`}
                      />
                      <span>SQLite Path: {health?.database_path || "—"}</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
