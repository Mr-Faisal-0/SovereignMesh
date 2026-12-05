"""Phase 1 integration tests for SovereignMesh Control Plane."""

from pathlib import Path
import sqlite3
import sys

from fastapi.testclient import TestClient
import pytest

# Ensure backend/control_plane is on sys.path regardless of where pytest is invoked.
CONTROL_PLANE_ROOT = Path(__file__).resolve().parents[1]
if str(CONTROL_PLANE_ROOT) not in sys.path:
    sys.path.insert(0, str(CONTROL_PLANE_ROOT))

from app.config import settings
from app.database import init_db
from app.main import app


@pytest.fixture()
def isolated_db(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    """Point settings.sqlite_db_path to a temporary SQLite file for isolated tests."""
    test_db = tmp_path / "sovereignmesh_test.db"
    monkeypatch.setattr(settings, "sqlite_db_path", str(test_db))
    init_db(test_db)
    return test_db


def test_root_endpoint(isolated_db: Path) -> None:
    """Root endpoint should return service metadata without errors."""
    with TestClient(app) as client:
        response = client.get("/")

    assert response.status_code == 200
    payload = response.json()
    assert payload["service"] == "SovereignMesh Control Plane"
    assert payload["health"] == "/api/v1/health"


def test_health_endpoint_returns_ok_and_db_status(isolated_db: Path) -> None:
    """Health endpoint should verify SQLite connectivity and registered regions."""
    with TestClient(app) as client:
        response = client.get("/api/v1/health")

    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["database_connected"] is True
    assert payload["regions_registered"] == 2
    assert payload["simulation_mode"] is True
    assert payload["environment"] == "local"


def test_regions_endpoint_returns_seeded_standby_regions(isolated_db: Path) -> None:
    """Regions endpoint should return the two seeded simulated regions in STANDBY."""
    with TestClient(app) as client:
        response = client.get("/api/v1/regions")

    assert response.status_code == 200
    payload = response.json()
    assert payload["mode"] == "phase1-standby"
    assert len(payload["regions"]) == 2

    region_ids = {region["id"] for region in payload["regions"]}
    assert region_ids == {"us-east", "eu-west"}
    for region in payload["regions"]:
        assert region["status"] == "STANDBY"
        assert region["traffic_weight"] == 50
        assert region["simulated"] is True


def test_sqlite_schema_contains_all_approved_tables(isolated_db: Path) -> None:
    """SQLite database initialization must create all five approved tables."""
    conn = sqlite3.connect(str(isolated_db))
    try:
        rows = conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
        ).fetchall()
        table_names = {row[0] for row in rows}
    finally:
        conn.close()

    expected_tables = {
        "regions",
        "failover_incidents",
        "traffic_samples",
        "finops_policies",
        "chaos_experiments",
    }
    assert expected_tables.issubset(table_names)


def test_cors_allows_local_vite_origin(isolated_db: Path) -> None:
    """CORS headers should allow requests from the local Vite dev server."""
    with TestClient(app) as client:
        response = client.get(
            "/api/v1/health",
            headers={"Origin": "http://localhost:5173"},
        )

    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"
    assert response.headers.get("access-control-allow-credentials") is None


def test_cors_blocks_untrusted_origin(isolated_db: Path) -> None:
    """CORS headers must not allow arbitrary third-party origins."""
    with TestClient(app) as client:
        response = client.get(
            "/api/v1/health",
            headers={"Origin": "https://untrusted.example.com"},
        )

    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") is None


def test_health_does_not_leak_host_filesystem_path(isolated_db: Path) -> None:
    """Health response must expose only DB filename, never full host path."""
    with TestClient(app) as client:
        response = client.get("/api/v1/health")

    assert response.status_code == 200
    db_path = response.json()["database_path"]
    assert db_path == "sovereignmesh_test.db"
    assert "/" not in db_path and "\\" not in db_path


def test_database_error_returns_sanitized_503(
    isolated_db: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """SQLite failures must return generic 503 messages without raw exception leaks."""

    def raise_db_error():
        raise sqlite3.OperationalError("simulated internal table corruption")

    monkeypatch.setattr("app.main.check_db_health", raise_db_error)
    monkeypatch.setattr("app.routers.regions.list_regions", raise_db_error)

    with TestClient(app) as client:
        health_res = client.get("/api/v1/health")
        regions_res = client.get("/api/v1/regions")

    assert health_res.status_code == 503
    assert health_res.json()["detail"] == "Database health check failed"
    assert regions_res.status_code == 503
    assert regions_res.json()["detail"] == "Failed to read regions from database"
