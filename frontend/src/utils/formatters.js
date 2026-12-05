export function formatTimestamp(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function formatLatencyMs(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "—";
  }
  return `${Number(value).toFixed(1)} ms`;
}

export function formatCurrencyUsd(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "—";
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

export function formatDurationMs(ms) {
  if (ms === null || ms === undefined || Number.isNaN(Number(ms))) {
    return "—";
  }
  const num = Number(ms);
  if (num < 1000) return `${Math.round(num)} ms`;
  return `${(num / 1000).toFixed(2)} s`;
}

export function getStatusTone(status) {
  switch (status) {
    case "HEALTHY":
    case "ACTIVE":
    case "SYNCED":
    case "ok":
      return {
        dot: "bg-emerald-400",
        ring: "ring-emerald-400/25",
        text: "text-emerald-300",
        badge: "bg-emerald-500/10 text-emerald-300 border-emerald-500/35",
      };
    case "STANDBY":
    case "PLANNED":
      return {
        dot: "bg-gold-400",
        ring: "ring-gold-400/25",
        text: "text-gold-200",
        badge: "bg-gold-500/10 text-gold-200 border-gold-500/35",
      };
    case "DEGRADED":
    case "FAILING_OVER":
      return {
        dot: "bg-amber-400",
        ring: "ring-amber-400/25",
        text: "text-amber-300",
        badge: "bg-amber-500/10 text-amber-300 border-amber-500/35",
      };
    default:
      return {
        dot: "bg-rose-400",
        ring: "ring-rose-400/30",
        text: "text-rose-300",
        badge: "bg-rose-500/12 text-rose-300 border-rose-500/40",
      };
  }
}
