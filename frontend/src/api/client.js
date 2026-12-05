const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1";

async function requestJson(path, options = {}, timeoutMs = 4000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const startedAt = performance.now();

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });

    const elapsedMs = performance.now() - startedAt;

    if (!response.ok) {
      let detail = `HTTP ${response.status}`;
      try {
        const body = await response.json();
        if (body?.detail) detail = body.detail;
      } catch {
        // Ignore JSON parse fallback errors
      }
      const error = new Error(detail);
      error.status = response.status;
      throw error;
    }

    const data = await response.json();
    return { data, elapsedMs };
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error("Control Plane request timed out");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchControlPlaneHealth() {
  return requestJson("/health");
}

export async function fetchRegions() {
  return requestJson("/regions");
}

export { API_BASE_URL };
