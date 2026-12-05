"""Pydantic schemas for SovereignMesh Phase 1 API responses."""

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    """Control Plane health and database status payload."""

    status: str = Field(..., examples=["ok"])
    service: str
    version: str
    phase: str
    environment: str
    database_connected: bool
    database_path: str
    regions_registered: int
    simulation_mode: bool = True
    timestamp: str


class RegionInfo(BaseModel):
    """Registered simulated cloud region state."""

    id: str
    display_name: str
    endpoint_url: str
    status: str
    traffic_weight: int = Field(..., ge=0, le=100)
    replicas: int = Field(..., ge=0)
    latency_ms: float = Field(..., ge=0.0)
    error_rate: float = Field(..., ge=0.0, le=100.0)
    updated_at: str
    simulated: bool = True


class RegionsListResponse(BaseModel):
    """List of configured regions with current simulation phase context."""

    regions: list[RegionInfo]
    mode: str
    note: str
