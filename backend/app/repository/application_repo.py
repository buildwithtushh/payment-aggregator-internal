"""ApplicationRepository — Tier 3 (Data Access Layer) for ApplicationsInDB."""

from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.model.models import ApplicationsInDB
from app.repository.base_repo import BaseRepository


class ApplicationRepository(BaseRepository[ApplicationsInDB]):
    """Encapsulates scoped queries and persistence for merchant applications."""

    def __init__(self, db: Session):
        super().__init__(db, ApplicationsInDB)

    def get_by_id(self, application_id: int) -> Optional[ApplicationsInDB]:
        return self.get_by_pk(ApplicationsInDB.applicationId, application_id)

    def list_scoped(
        self,
        role: str,
        branch_id: Optional[int] = None,
        region_id: Optional[int] = None,
        zone_id: Optional[int] = None,
        include_deleted: bool = False,
    ) -> List[ApplicationsInDB]:
        query = self.db.query(ApplicationsInDB)
        if not include_deleted:
            query = query.filter(
                or_(ApplicationsInDB.isDeleted.is_(None), ApplicationsInDB.isDeleted == False)
            )

        norm_role = str(role or "CO").upper().strip()
        if norm_role == "BO" and branch_id is not None:
            query = query.filter(ApplicationsInDB.branchId == branch_id)
        elif norm_role == "RO" and region_id is not None:
            query = query.filter(ApplicationsInDB.regionId == region_id)
        elif norm_role == "ZO" and zone_id is not None:
            query = query.filter(ApplicationsInDB.zoneId == zone_id)

        return query.order_by(ApplicationsInDB.applicationId.desc()).all()
