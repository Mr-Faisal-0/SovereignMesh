"""Application configuration loaded from environment variables or defaults."""

from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

# Repository root: backend/control_plane/app/config.py -> parents[3]
REPO_ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    """Typed configuration for the SovereignMesh Control Plane."""

    app_name: str = "SovereignMesh Control Plane"
    app_version: str = "0.1.0"
    app_phase: str = "Phase 1 — Basic Backend & Frontend"
    app_env: str = "local"

    control_plane_host: str = "127.0.0.1"
    control_plane_port: int = 8000
    sqlite_db_path: str = "backend/control_plane/sovereignmesh.db"
    cors_origins: str = "http://localhost:5173,http://localhost:3000"

    region_us_east_url: str = "http://localhost:8001"
    region_eu_west_url: str = "http://localhost:8002"
    health_probe_interval_sec: float = 2.0
    probe_failure_threshold: int = 2
    probe_recovery_threshold: int = 3

    model_config = SettingsConfigDict(
        env_file=str(REPO_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def resolved_db_path(self) -> Path:
        """Resolve SQLite database path relative to repo root when not absolute."""
        raw_path = Path(self.sqlite_db_path)
        if raw_path.is_absolute():
            return raw_path
        return REPO_ROOT / raw_path

    @property
    def cors_origin_list(self) -> list[str]:
        """Parse comma-separated CORS origins cleanly."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
