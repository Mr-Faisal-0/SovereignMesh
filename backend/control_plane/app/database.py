"""SQLite persistence layer and schema initialization for SovereignMesh."""

from datetime import datetime, timezone
from pathlib import Path
import sqlite3

from app.config import settings


def utc_now_iso() -> str:
    """Return current UTC timestamp in ISO-8601 format."""
    return datetime.now(timezone.utc).isoformat()


def get_connection(db_path: Path | None = None) -> sqlite3.Connection:
    """Open a SQLite connection with row access, timeout, and WAL durability enabled."""
    target = db_path or settings.resolved_db_path
    target.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(target), timeout=10.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    conn.execute("PRAGMA journal_mode = WAL;")
    return conn


def init_db(db_path: Path | None = None) -> None:
    """Create approved SovereignMesh tables and seed baseline configuration if empty."""
    conn = get_connection(db_path)
    try:
        cursor = conn.cursor()

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS regions (
                id TEXT PRIMARY KEY,
                display_name TEXT NOT NULL,
                endpoint_url TEXT NOT NULL,
                status TEXT NOT NULL,
                traffic_weight INTEGER NOT NULL,
                replicas INTEGER NOT NULL,
                latency_ms REAL NOT NULL,
                error_rate REAL NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS failover_incidents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                target_region TEXT NOT NULL,
                fallback_region TEXT NOT NULL,
                trigger_type TEXT NOT NULL,
                started_at TEXT NOT NULL,
                detected_at TEXT,
                rerouted_at TEXT,
                verified_at TEXT,
                resolved_at TEXT,
                detection_ms REAL,
                switchover_ms REAL,
                total_rto_ms REAL,
                dropped_requests INTEGER DEFAULT 0,
                status TEXT NOT NULL
            )
            """
        )

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS traffic_samples (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT NOT NULL,
                region_id TEXT NOT NULL,
                requests_ok INTEGER NOT NULL,
                requests_err INTEGER NOT NULL,
                avg_latency_ms REAL NOT NULL
            )
            """
        )

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS finops_policies (
                id INTEGER PRIMARY KEY,
                autoscaling_enabled INTEGER NOT NULL,
                spot_percentage INTEGER NOT NULL,
                right_sizing_enabled INTEGER NOT NULL,
                baseline_monthly_usd REAL NOT NULL,
                optimized_monthly_usd REAL NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS chaos_experiments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                experiment_type TEXT NOT NULL,
                target_region TEXT NOT NULL,
                duration_sec INTEGER NOT NULL,
                started_at TEXT NOT NULL,
                ended_at TEXT,
                outcome TEXT NOT NULL,
                notes TEXT
            )
            """
        )

        now = utc_now_iso()
        existing_regions = cursor.execute("SELECT COUNT(*) FROM regions").fetchone()[0]
        if existing_regions == 0:
            # Phase 1 seeds topology metadata in STANDBY until Phase 2 region probes start.
            cursor.executemany(
                """
                INSERT INTO regions (
                    id, display_name, endpoint_url, status,
                    traffic_weight, replicas, latency_ms, error_rate, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                [
                    (
                        "us-east",
                        "US-East (AWS Sim)",
                        settings.region_us_east_url,
                        "STANDBY",
                        50,
                        2,
                        0.0,
                        0.0,
                        now,
                    ),
                    (
                        "eu-west",
                        "EU-West (GCP Sim)",
                        settings.region_eu_west_url,
                        "STANDBY",
                        50,
                        2,
                        0.0,
                        0.0,
                        now,
                    ),
                ],
            )

        existing_finops = cursor.execute("SELECT COUNT(*) FROM finops_policies").fetchone()[0]
        if existing_finops == 0:
            cursor.execute(
                """
                INSERT INTO finops_policies (
                    id, autoscaling_enabled, spot_percentage, right_sizing_enabled,
                    baseline_monthly_usd, optimized_monthly_usd, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (1, 0, 0, 0, 0.0, 0.0, now),
            )

        conn.commit()
    finally:
        conn.close()


def check_db_health(db_path: Path | None = None) -> tuple[bool, int]:
    """Verify SQLite connectivity and return (is_connected, registered_regions_count)."""
    conn = get_connection(db_path)
    try:
        count = conn.execute("SELECT COUNT(*) FROM regions").fetchone()[0]
        return True, int(count)
    finally:
        conn.close()


def list_regions(db_path: Path | None = None) -> list[dict]:
    """Return all registered region records ordered consistently."""
    conn = get_connection(db_path)
    try:
        rows = conn.execute(
            """
            SELECT id, display_name, endpoint_url, status,
                   traffic_weight, replicas, latency_ms, error_rate, updated_at
            FROM regions
            ORDER BY id DESC
            """
        ).fetchall()
        return [dict(row) for row in rows]
    finally:
        conn.close()
