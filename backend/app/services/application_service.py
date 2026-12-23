"""ApplicationService — Tier 2 (Business Logic Layer) for merchant applications."""

from typing import Any, List, Optional
from sqlalchemy.orm import Session

from app.model.models import ApplicationsInDB
from app.repository.application_repo import ApplicationRepository


class ApplicationService:
    """Coordinates role-scoped application retrieval and updates via ApplicationRepository."""

    def __init__(self, db: Session):
        self.repo = ApplicationRepository(db)

    def get_application(self, application_id: int) -> Optional[ApplicationsInDB]:
        return self.repo.get_by_id(application_id)

    def list_applications_for_user(self, current_user: Any) -> List[ApplicationsInDB]:
        role = str(
            getattr(current_user, "role", None)
            or getattr(current_user, "LocationType", None)
            or "CO"
        ).upper().strip()
        branch_id = getattr(current_user, "Locationid", None)
        region_id = getattr(current_user, "RegionId", None)
        zone_id = getattr(current_user, "ZoneId", None)

        return self.repo.list_scoped(
            role=role,
            branch_id=branch_id,
            region_id=region_id,
            zone_id=zone_id,
        )

    def create_application(self, payload: dict) -> ApplicationsInDB:
        entity = ApplicationsInDB(**payload)
        return self.repo.add(entity)

    def update_application(self, application_id: int, updates: dict) -> Optional[ApplicationsInDB]:
        entity = self.repo.get_by_id(application_id)
        if not entity:
            return None
        return self.repo.update(entity, updates)
