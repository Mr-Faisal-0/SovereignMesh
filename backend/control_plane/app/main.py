"""FastAPI entrypoint for the SovereignMesh Control Plane."""

from contextlib import asynccontextmanager
import logging
import sqlite3
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import check_db_health, init_db, utc_now_iso
from app.models import HealthResponse
from app.routers import regions

logger = logging.getLogger("sovereignmesh.control_plane")


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Initialize SQLite schema and baseline rows on application startup."""
    init_db()
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Local Multi-Cloud Resilience & FinOps Control Plane (Phase 1 Core)",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Accept", "Content-Type", "Authorization"],
)


@app.get("/", tags=["System"])
def root() -> dict[str, str]:
    """Basic root endpoint pointing callers to health and OpenAPI docs."""
    return {
        "service": settings.app_name,
        "phase": settings.app_phase,
        "health": "/api/v1/health",
        "docs": "/docs",
    }


@app.get("/api/v1/health", response_model=HealthResponse, tags=["System"])
def get_health() -> HealthResponse:
    """Verify Control Plane API liveness and SQLite database connectivity."""
    try:
        db_ok, region_count = check_db_health()
    except sqlite3.Error as exc:
        logger.exception("Database health check failed")
        raise HTTPException(
            status_code=503,
            detail="Database health check failed",
        ) from exc

    return HealthResponse(
        status="ok" if db_ok else "degraded",
        service=settings.app_name,
        version=settings.app_version,
        phase=settings.app_phase,
        environment=settings.app_env,
        database_connected=db_ok,
        database_path=settings.resolved_db_path.name,
        regions_registered=region_count,
        simulation_mode=True,
        timestamp=utc_now_iso(),
    )


app.include_router(regions.router, prefix="/api/v1")
