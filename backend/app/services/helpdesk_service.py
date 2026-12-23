"""HelpDeskService — Tier 2 (Business Logic Layer) for HelpDesk query tickets."""

from typing import Dict, List, Optional
from sqlalchemy.orm import Session

from app.model.models import HelpDesk
from app.repository.helpdesk_repo import HelpDeskRepository


class HelpDeskService:
    """Coordinates query ticket operations and targeted unread badge counts."""

    def __init__(self, db: Session):
        self.repo = HelpDeskRepository(db)

    def get_ticket(self, ticket_id: int) -> Optional[HelpDesk]:
        return self.repo.get_by_id(ticket_id)

    def list_tickets_for_application(self, application_no: int) -> List[HelpDesk]:
        return self.repo.list_by_application(application_no)

    def get_unread_badge_counts_by_role(self, application_no: int) -> Dict[str, int]:
        counts: Dict[str, int] = {"BO": 0, "RO": 0, "ZO": 0, "CO": 0}
        for ticket in self.repo.list_by_application(application_no):
            target = str(ticket.pendingForRole or "").upper().strip()
            if target in counts and not ticket.isReadByTarget:
                counts[target] += 1
        return counts

    def mark_ticket_read(self, ticket_id: int, user_id: str, user_name: str) -> Optional[HelpDesk]:
        ticket = self.repo.get_by_id(ticket_id)
        if not ticket:
            return None
        return self.repo.mark_ticket_read(ticket, user_id=user_id, user_name=user_name)
