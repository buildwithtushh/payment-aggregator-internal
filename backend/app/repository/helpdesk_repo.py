"""HelpDeskRepository — Tier 3 (Data Access Layer) for HelpDesk query tickets."""

from datetime import datetime
from typing import List, Optional
from sqlalchemy.orm import Session

from app.model.models import HelpDesk
from app.repository.base_repo import BaseRepository


class HelpDeskRepository(BaseRepository[HelpDesk]):
    """Encapsulates persistence and read-receipt lookups for query tickets."""

    def __init__(self, db: Session):
        super().__init__(db, HelpDesk)

    def get_by_id(self, ticket_id: int) -> Optional[HelpDesk]:
        return self.get_by_pk(HelpDesk.id, ticket_id)

    def list_by_application(self, application_no: int) -> List[HelpDesk]:
        return (
            self.db.query(HelpDesk)
            .filter(HelpDesk.applicationNo == application_no)
            .order_by(HelpDesk.id.desc())
            .all()
        )

    def list_unread_for_role(self, role: str) -> List[HelpDesk]:
        norm_role = str(role or "").upper().strip()
        return (
            self.db.query(HelpDesk)
            .filter(HelpDesk.pendingForRole == norm_role, HelpDesk.isReadByTarget == False)
            .order_by(HelpDesk.id.desc())
            .all()
        )

    def mark_ticket_read(self, ticket: HelpDesk, user_id: str, user_name: str) -> HelpDesk:
        return self.update(
            ticket,
            {
                "isReadByTarget": True,
                "pendingForRole": None,
                "readByUserId": user_id,
                "readByName": user_name,
                "readAt": datetime.utcnow(),
            },
        )
