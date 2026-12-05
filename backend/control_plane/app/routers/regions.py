"""Region configuration and status endpoints."""

import logging
import sqlite3
from fastapi import APIRouter, HTTPException

from app.database import list_regions
from app.models import RegionInfo, RegionsListResponse

logger = logging.getLogger("sovereignmesh.regions")
router = APIRouter(prefix="/regions", tags=["Regions"])


@router.get("", response_model=RegionsListResponse)
def get_regions() -> RegionsListResponse:
    """Return seeded region topology records from SQLite."""
    try:
        rows = list_regions()
    except sqlite3.Error as exc:
        logger.exception("Failed to read regions from SQLite")
        raise HTTPException(
            status_code=503,
            detail="Failed to read regions from database",
        ) from exc

    return RegionsListResponse(
        regions=[RegionInfo(**row, simulated=True) for row in rows],
        mode="phase1-standby",
        note="Regions are initialized in STANDBY. Live health probes and traffic routing activate in Phase 2.",
    )
