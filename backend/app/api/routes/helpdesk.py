import json
import logging
from typing import Optional, List, Any
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect, status, Body
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from app.api.deps.dependencies import get_db, get_current_user, verify_write_permission
from app.model.models import HelpDesk, User, ApplicationsInDB
from app.schemas.schemas import HelpDeskCreate, HelpDeskUpdate, HelpDeskResponse
from app.core.websocket_manager import query_ws_manager

logger = logging.getLogger(__name__)

router = APIRouter()

import re

TIMESTAMP_META_RE = re.compile(r"\b\d{1,2}\s+[A-Za-z]{3}\s+\d{4}\b|\b\d{4}-\d{2}-\d{2}\b")
PAREN_MESSAGE_RE = re.compile(r"^([^:\n]+?)\s*\(([^)]+)\)\s*:\s*([\s\S]*)$")


def _clean_meta(val: Any) -> str:
    if not val:
        return ""
    return re.sub(r"\s+", " ", re.sub(r"[|•:()]", " ", str(val))).strip()


def _format_user_office(user: Any, role: str) -> str:
    branch_name = str(getattr(user, "Branch_Name", "") or getattr(user, "branch_name", "") or "").strip()
    branch_id = getattr(user, "Locationid", None) or getattr(user, "branchId", None) or ""
    region_name = str(getattr(user, "Region_Name", "") or getattr(user, "region_name", "") or "").strip()
    zone_name = str(getattr(user, "Zone_Name", "") or getattr(user, "zone_name", "") or "").strip()
    dept = str(getattr(user, "deptDescription", "") or getattr(user, "department", "") or "").strip()

    r = role.upper().strip()
    if r in ("CO", "ADMIN"):
        return dept if dept and dept.lower() != "operations" else "Central Office"
    if r == "ZO":
        return zone_name or branch_name or "Zonal Office"
    if r == "RO":
        return region_name or branch_name or "Regional Office"
    if branch_name:
        return f"{branch_name} ({branch_id})" if branch_id and str(branch_id) not in branch_name else branch_name
    return region_name or zone_name or "Branch Office"


def _build_sender_header(current_user: Any, fallback_name: Optional[str] = None, fallback_role: Optional[str] = None) -> str:
    """
    Builds an authentic sender header from the verified current_user principal:
    `Name (ROLE • PF: 145538 • Office • Designation • 23 Dec 2026, 11:16 AM)`
    """
    role = str(
        getattr(current_user, "role", "")
        or getattr(current_user, "LocationType", "")
        or fallback_role
        or "USER"
    ).upper().strip()

    pf_id = str(
        getattr(current_user, "EmployeeId", "")
        or getattr(current_user, "id", "")
        or getattr(current_user, "username", "")
        or ""
    ).strip()

    raw_name = str(
        getattr(current_user, "Name", "")
        or getattr(current_user, "name", "")
        or ""
    ).strip()
    if not raw_name and fallback_name and "official" not in str(fallback_name).lower():
        raw_name = str(fallback_name).strip()
    if not raw_name:
        raw_name = f"Officer ({pf_id})" if pf_id else "Bank Officer"
    safe_name = re.sub(r"\s+", " ", re.sub(r"[|:]", " ", raw_name)).strip()

    office = _clean_meta(_format_user_office(current_user, role))
    designation = _clean_meta(getattr(current_user, "Designation", "") or getattr(current_user, "designation", "") or "")
    ts = datetime.now().strftime("%d %b %Y, %I:%M %p")

    meta_parts = [role]
    if pf_id and pf_id.lower() != "user":
        meta_parts.append(f"PF: {_clean_meta(pf_id)}")
    if office:
        meta_parts.append(office)
    if designation and designation.lower() != "officer":
        meta_parts.append(designation)
    meta_parts.append(ts)

    return f"{safe_name} ({' • '.join(meta_parts)})"


def _parse_chat_messages(chat_str: Optional[str]) -> List[dict]:
    if not chat_str or not isinstance(chat_str, str):
        return []
    messages: List[dict] = []
    for seg in (s.strip() for s in chat_str.split("|")):
        if not seg:
            continue
        m = PAREN_MESSAGE_RE.match(seg)
        if m:
            sender_name = m.group(1).strip()
            raw_meta = m.group(2).strip()
            text = m.group(3).strip()
            role = ""
            pf_id = ""
            office = ""
            designation = ""
            timestamp = ""
            for idx, part in enumerate(p.strip() for p in raw_meta.split("•") if p.strip()):
                if idx == 0 and part.upper() in ("BO", "RO", "ZO", "CO", "ADMIN", "USER"):
                    role = part.upper()
                elif re.match(r"^PF\s*:?\s*", part, re.IGNORECASE):
                    pf_id = re.sub(r"^PF\s*:?\s*", "", part, flags=re.IGNORECASE).strip()
                elif TIMESTAMP_META_RE.search(part):
                    timestamp = part
                elif not office:
                    office = part
                elif not designation:
                    designation = part
                else:
                    designation = f"{designation} - {part}"
            messages.append({
                "sender": f"{sender_name} ({raw_meta})",
                "senderName": sender_name,
                "role": role or "USER",
                "pfId": pf_id,
                "office": office,
                "designation": designation,
                "timestamp": timestamp,
                "text": text,
            })
        elif ":" in seg:
            prefix, text = seg.split(":", 1)
            prefix = prefix.strip()
            text = text.strip()
            role_guess = "BO" if prefix == "Branch" else ("CO" if prefix in ("CO", "Central Office") else (prefix.upper() if prefix.upper() in ("BO", "RO", "ZO", "CO", "ADMIN") else ""))
            sender_name = "Branch Office" if prefix == "Branch" else prefix
            messages.append({
                "sender": sender_name,
                "senderName": sender_name,
                "role": role_guess,
                "pfId": "",
                "office": "",
                "designation": "",
                "timestamp": "",
                "text": text,
            })
        else:
            messages.append({
                "sender": "Official",
                "senderName": "Official",
                "role": "",
                "pfId": "",
                "office": "",
                "designation": "",
                "timestamp": "",
                "text": seg,
            })
    return messages


def _normalize_role(role: Optional[str]) -> str:
    r = str(role or "").upper().strip()
    return "CO" if r == "ADMIN" else r


def _get_effective_pending_role(ticket: Any) -> str:
    pending = getattr(ticket, "pendingForRole", None)
    if pending:
        return _normalize_role(pending)
    last_reply_role = getattr(ticket, "lastReplyByRole", None)
    if last_reply_role:
        raiser_r = _normalize_role(getattr(ticket, "raisedByRole", None))
        replier_r = _normalize_role(last_reply_role)
        if replier_r and raiser_r and replier_r == raiser_r:
            return _normalize_role(getattr(ticket, "targetOffice", None) or "CO")
        return raiser_r or "BO"
    return _normalize_role(getattr(ticket, "targetOffice", None) or "CO")


def _extract_user_details(current_user: Any, fallback_name: Optional[str] = None, fallback_role: Optional[str] = None) -> dict:
    role = str(
        getattr(current_user, "role", "")
        or getattr(current_user, "LocationType", "")
        or fallback_role
        or "USER"
    ).upper().strip()
    pf_id = str(
        getattr(current_user, "EmployeeId", "")
        or getattr(current_user, "id", "")
        or getattr(current_user, "username", "")
        or ""
    ).strip()
    username = str(
        getattr(current_user, "username", "")
        or pf_id
        or ""
    ).strip()
    raw_name = str(
        getattr(current_user, "Name", "")
        or getattr(current_user, "name", "")
        or ""
    ).strip()
    if not raw_name and fallback_name and "official" not in str(fallback_name).lower():
        raw_name = str(fallback_name).strip()
    if not raw_name:
        raw_name = f"Officer ({pf_id})" if pf_id else "Bank Officer"
    office = _format_user_office(current_user, role)
    designation = str(getattr(current_user, "Designation", "") or getattr(current_user, "designation", "") or "").strip()
    department = str(getattr(current_user, "deptDescription", "") or getattr(current_user, "department", "") or "").strip()
    email = str(getattr(current_user, "email_addr", "") or getattr(current_user, "email", "") or "").strip()
    phone = str(getattr(current_user, "phone", "") or "").strip()
    return {
        "id": pf_id,
        "username": username,
        "name": raw_name,
        "role": role,
        "designation": designation,
        "department": department,
        "office": office,
        "email": email,
        "phone": phone,
    }


def _get_app_query_counts(db: Session, application_no: Optional[int]) -> dict:
    empty_unread = {"CO": 0, "RO": 0, "ZO": 0, "BO": 0}
    if not application_no:
        return {"openQueryCount": 0, "totalQueryCount": 0, "unreadByRole": empty_unread, "latestQueryBy": None}
    try:
        rows = (
            db.query(
                HelpDesk.status,
                HelpDesk.targetOffice,
                HelpDesk.pendingForRole,
                HelpDesk.isReadByTarget,
                HelpDesk.raisedByName,
                HelpDesk.raisedByUsername,
                HelpDesk.raisedByRole,
                HelpDesk.raisedById,
                HelpDesk.raisedByOffice,
                HelpDesk.lastReplyByRole,
                HelpDesk.createdAt,
            )
            .filter(HelpDesk.applicationNo == int(application_no))
            .order_by(HelpDesk.createdAt.desc())
            .all()
        )
        open_cnt = 0
        unread_by_role = {"CO": 0, "RO": 0, "ZO": 0, "BO": 0}
        for r in rows:
            is_closed = str(r.status or "").lower() in ["resolved", "closed"]
            if not is_closed:
                open_cnt += 1
                if not bool(r.isReadByTarget):
                    target_r = _get_effective_pending_role(r)
                    if target_r:
                        unread_by_role[target_r] = unread_by_role.get(target_r, 0) + 1
        latest = None
        if rows and (rows[0].raisedByName or rows[0].raisedById):
            latest = {
                "name": rows[0].raisedByName or "",
                "username": rows[0].raisedByUsername or "",
                "role": rows[0].raisedByRole or "",
                "pfId": rows[0].raisedById or "",
                "office": rows[0].raisedByOffice or "",
            }
        return {
            "openQueryCount": open_cnt,
            "totalQueryCount": len(rows),
            "unreadByRole": unread_by_role,
            "latestQueryBy": latest,
        }
    except Exception:
        return {"openQueryCount": 0, "totalQueryCount": 0, "unreadByRole": empty_unread, "latestQueryBy": None}


def serialize_ticket(ticket: HelpDesk) -> dict:
    if not ticket:
        return {}
    chat_messages = _parse_chat_messages(ticket.chats)
    first = chat_messages[0] if chat_messages else {}
    last = chat_messages[-1] if chat_messages else {}

    # Prefer dedicated DB columns; fall back to parsed chat header for legacy rows
    db_raised_name = getattr(ticket, "raisedByName", None)
    db_raised_id = getattr(ticket, "raisedById", None)
    db_raised_username = getattr(ticket, "raisedByUsername", None)
    if db_raised_name or db_raised_id or first:
        raised_by = {
            "name": db_raised_name or first.get("senderName") or "Bank Officer",
            "username": db_raised_username or db_raised_id or first.get("pfId") or "",
            "role": getattr(ticket, "raisedByRole", None) or first.get("role") or "",
            "pfId": db_raised_id or first.get("pfId") or "",
            "office": getattr(ticket, "raisedByOffice", None) or first.get("office") or "",
            "designation": getattr(ticket, "raisedByDesignation", None) or first.get("designation") or "",
            "department": getattr(ticket, "raisedByDepartment", None) or "",
            "email": getattr(ticket, "raisedByEmail", None) or "",
            "phone": getattr(ticket, "raisedByPhone", None) or "",
            "timestamp": first.get("timestamp") or "",
        }
    else:
        raised_by = None

    db_last_name = getattr(ticket, "lastReplyByName", None)
    db_last_id = getattr(ticket, "lastReplyById", None)
    db_last_username = getattr(ticket, "lastReplyByUsername", None)
    db_last_at = getattr(ticket, "lastReplyAt", None)
    if db_last_name or db_last_id or last:
        last_message_by = {
            "name": db_last_name or last.get("senderName") or "",
            "username": db_last_username or db_last_id or last.get("pfId") or "",
            "role": getattr(ticket, "lastReplyByRole", None) or last.get("role") or "",
            "pfId": db_last_id or last.get("pfId") or "",
            "office": last.get("office") or "",
            "designation": last.get("designation") or "",
            "timestamp": db_last_at.isoformat() if hasattr(db_last_at, "isoformat") else (last.get("timestamp") or ""),
        }
    else:
        last_message_by = None

    is_closed = str(ticket.status or "").lower() in ["resolved", "closed"]
    pending_for_role = None if is_closed else _get_effective_pending_role(ticket)
    is_read_by_target = True if is_closed else bool(getattr(ticket, "isReadByTarget", False))
    read_at = getattr(ticket, "readAt", None)

    return {
        "id": ticket.id,
        "ticketId": ticket.id,
        "ticketName": ticket.ticketName,
        "subject": ticket.ticketName,
        "customerName": ticket.customerName,
        "branchName": ticket.branchName,
        "zoneName": ticket.zoneName,
        "regionName": ticket.regionName,
        "accountNo": ticket.accountNo,
        "customerEmail": ticket.customerEmail,
        "customerMobileNo": ticket.customerMobileNo,
        "description": ticket.description,
        "message": ticket.description,
        "priority": ticket.priority or "Medium",
        "status": ticket.status or "Open",
        "createdAt": ticket.createdAt.isoformat() if hasattr(ticket.createdAt, "isoformat") else str(ticket.createdAt),
        "updatedAt": ticket.updatedAt.isoformat() if hasattr(ticket.updatedAt, "isoformat") and ticket.updatedAt else (str(ticket.updatedAt) if ticket.updatedAt else None),
        "applicationNo": ticket.applicationNo,
        "applicationId": ticket.applicationNo,
        "chats": ticket.chats,
        "comments": ticket.chats,
        "chatMessages": chat_messages,
        "messageCount": len(chat_messages),
        "raisedById": getattr(ticket, "raisedById", None) or (raised_by.get("pfId") if raised_by else None),
        "raisedByUsername": db_raised_username or getattr(ticket, "raisedById", None) or (raised_by.get("username") if raised_by else None),
        "raisedByName": getattr(ticket, "raisedByName", None) or (raised_by.get("name") if raised_by else None),
        "raisedByRole": getattr(ticket, "raisedByRole", None) or (raised_by.get("role") if raised_by else None),
        "raisedByDesignation": getattr(ticket, "raisedByDesignation", None) or (raised_by.get("designation") if raised_by else None),
        "raisedByDepartment": getattr(ticket, "raisedByDepartment", None) or None,
        "raisedByOffice": getattr(ticket, "raisedByOffice", None) or (raised_by.get("office") if raised_by else None),
        "raisedByEmail": getattr(ticket, "raisedByEmail", None) or None,
        "raisedByPhone": getattr(ticket, "raisedByPhone", None) or None,
        "lastReplyById": db_last_id,
        "lastReplyByUsername": db_last_username,
        "lastReplyByName": db_last_name,
        "lastReplyByRole": getattr(ticket, "lastReplyByRole", None),
        "lastReplyAt": db_last_at.isoformat() if hasattr(db_last_at, "isoformat") else (str(db_last_at) if db_last_at else None),
        "pendingForRole": pending_for_role,
        "isReadByTarget": is_read_by_target,
        "readByUserId": getattr(ticket, "readByUserId", None),
        "readByName": getattr(ticket, "readByName", None),
        "readAt": read_at.isoformat() if hasattr(read_at, "isoformat") else (str(read_at) if read_at else None),
        "raisedBy": raised_by,
        "lastMessageBy": last_message_by,
        "remark": ticket.remark,
        "attachmentUrl": ticket.attachmentUrl,
        "attachmentName": ticket.attachmentName,
        "attachments": ticket.attachments,
        "changedFields": ticket.changedFields,
        "targetOffice": ticket.targetOffice or "BO",
        "queryType": ticket.queryType or "APPLICATION_QUERY",
    }


def is_application_completed(db: Session, application_no: Optional[int]) -> bool:
    """Helper to check if an application is completed and marked isFinalApproved."""
    if not application_no:
        return False
    try:
        app = db.query(ApplicationsInDB).filter(ApplicationsInDB.applicationId == int(application_no)).first()
        if app and (app.isFinalApproved is True or str(app.status or "").lower() in ["final approved", "approved"]):
            return True
    except Exception as e:
        logger.warning(f"Error checking application completion status: {e}")
    return False


# ─────────────────────────────────────────────────────────────────────────────
# WEBSOCKET REAL-TIME CHANNEL
# ─────────────────────────────────────────────────────────────────────────────
@router.websocket("/ws/queries/{app_id}")
async def websocket_query_endpoint(websocket: WebSocket, app_id: str):
    """
    WebSocket endpoint for real-time application queries, live badges, and discussions.
    app_id can be a specific application ID (e.g. '123') or 'global' for table observers.
    """
    await query_ws_manager.connect(websocket, app_id)
    try:
        while True:
            data = await websocket.receive_text()
            try:
                msg = json.loads(data)
                if msg.get("type") == "PING":
                    await websocket.send_json({"type": "PONG", "timestamp": datetime.now().isoformat()})
            except Exception:
                pass
    except WebSocketDisconnect:
        await query_ws_manager.disconnect(websocket, app_id)
    except Exception as exc:
        logger.debug(f"WebSocket connection error: {exc}")
        await query_ws_manager.disconnect(websocket, app_id)


# ─────────────────────────────────────────────────────────────────────────────
# HELPDESK REST ENDPOINTS
# ─────────────────────────────────────────────────────────────────────────────
@router.post("/api/helpdesk", status_code=status.HTTP_201_CREATED)
@router.post("/helpdesk", status_code=status.HTTP_201_CREATED)
@router.post("/api/helpdesk/create-ticket", status_code=status.HTTP_201_CREATED)
async def create_ticket(
    data: HelpDeskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(verify_write_permission)
):
    ticket_dict = data.dict() if hasattr(data, "dict") else dict(data)
    ticket_dict.pop("id", None)

    # Normalize ticketName from subject / title / ticketName
    if not ticket_dict.get("ticketName"):
        ticket_dict["ticketName"] = ticket_dict.get("subject") or ticket_dict.get("title") or "Application Query"

    # Normalize description from message / comments / description
    if not ticket_dict.get("description"):
        ticket_dict["description"] = ticket_dict.get("message") or ticket_dict.get("comments") or ""

    # Build authentic initial chat entry stamped with verified user details & server timestamp
    raw_msg_body = (ticket_dict.get("message") or ticket_dict.get("description") or "").strip()
    if raw_msg_body:
        sender_header = _build_sender_header(
            current_user,
            fallback_name=ticket_dict.get("senderName"),
            fallback_role=ticket_dict.get("senderRole"),
        )
        ticket_dict["chats"] = f"{sender_header}: {raw_msg_body}"
    elif not ticket_dict.get("chats"):
        if ticket_dict.get("comments"):
            parsed_comments = _parse_chat_messages(ticket_dict.get("comments"))
            if parsed_comments and not parsed_comments[0].get("pfId"):
                sender_header = _build_sender_header(
                    current_user,
                    fallback_name=ticket_dict.get("senderName"),
                    fallback_role=ticket_dict.get("senderRole"),
                )
                ticket_dict["chats"] = f"{sender_header}: {parsed_comments[0]['text']}"
            else:
                ticket_dict["chats"] = ticket_dict.get("comments")

    # Check if target application is completed & final approved
    raw_app = ticket_dict.get("applicationNo") if ticket_dict.get("applicationNo") is not None else ticket_dict.get("applicationId")
    if raw_app is not None and str(raw_app).strip():
        try:
            app_id = int(raw_app)
            ticket_dict["applicationNo"] = app_id
            if is_application_completed(db, app_id):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="This application is fully completed and final approved. Raising new queries is disabled (View-Only mode)."
                )
        except HTTPException:
            raise
        except (ValueError, TypeError):
            ticket_dict["applicationNo"] = None

    # Normalize accountNo safely
    raw_acc = ticket_dict.get("accountNo")
    if raw_acc is not None and str(raw_acc).strip():
        try:
            ticket_dict["accountNo"] = int(raw_acc)
        except (ValueError, TypeError):
            ticket_dict["accountNo"] = None
    else:
        ticket_dict["accountNo"] = None

    # Normalize customerMobileNo safely
    raw_mob = ticket_dict.get("customerMobileNo")
    if raw_mob is not None and str(raw_mob).strip():
        try:
            cleaned = str(raw_mob).strip().replace("+91", "").replace("-", "").replace(" ", "")
            ticket_dict["customerMobileNo"] = int(cleaned)
        except (ValueError, TypeError):
            ticket_dict["customerMobileNo"] = None
    else:
        ticket_dict["customerMobileNo"] = None

    # Persist verified officer details who raised this query
    raiser = _extract_user_details(
        current_user,
        fallback_name=ticket_dict.get("senderName"),
        fallback_role=ticket_dict.get("senderRole"),
    )
    ticket_dict["raisedById"] = raiser["id"] or None
    ticket_dict["raisedByUsername"] = raiser["username"] or None
    ticket_dict["raisedByName"] = raiser["name"] or None
    ticket_dict["raisedByRole"] = raiser["role"] or None
    ticket_dict["raisedByDesignation"] = raiser["designation"] or None
    ticket_dict["raisedByDepartment"] = raiser["department"] or None
    ticket_dict["raisedByOffice"] = raiser["office"] or None
    ticket_dict["raisedByEmail"] = raiser["email"] or None
    ticket_dict["raisedByPhone"] = raiser["phone"] or None
    # Tag the target office so ONLY the tagged role sees the unread badge
    target_role_norm = _normalize_role(ticket_dict.get("targetOffice") or "CO")
    ticket_dict["targetOffice"] = target_role_norm
    ticket_dict["pendingForRole"] = target_role_norm
    ticket_dict["isReadByTarget"] = False

    valid_cols = {c.key for c in HelpDesk.__table__.columns if c.name != "id"}
    filtered = {k: v for k, v in ticket_dict.items() if k in valid_cols}

    new_ticket = HelpDesk(**filtered)
    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)

    # Broadcast real-time event with updated application query counts
    serialized = serialize_ticket(new_ticket)
    counts = _get_app_query_counts(db, new_ticket.applicationNo)
    app_id_str = str(new_ticket.applicationNo) if new_ticket.applicationNo else "global"
    try:
        await query_ws_manager.broadcast_to_app(app_id_str, {
            "type": "NEW_QUERY",
            "applicationId": new_ticket.applicationNo,
            "ticket": serialized,
            **counts,
        })
    except Exception as ws_err:
        logger.warning(f"Failed to broadcast NEW_QUERY websocket event: {ws_err}")

    return JSONResponse(content=serialized, status_code=status.HTTP_201_CREATED)


@router.get("/api/helpdesk/")
@router.get("/api/helpdesk")
@router.get("/helpdesk/")
@router.get("/helpdesk")
@router.get("/api/helpdesk/get-tickets")
def get_all_tickets(
    applicationNo: Optional[int] = None,
    applicationId: Optional[int] = None,
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    query = db.query(HelpDesk)
    app_target = applicationNo or applicationId
    if app_target:
        query = query.filter(HelpDesk.applicationNo == app_target)
    
    tickets_list = query.order_by(HelpDesk.createdAt.desc()).all()
    open_count = len([t for t in tickets_list if str(t.status or "").lower() in ["open", "reverted_by_branch", "inprogress", "in review"]])
    resolved_count = len([t for t in tickets_list if str(t.status or "").lower() in ["resolved", "closed"]])
    pending_count = len([t for t in tickets_list if str(t.status or "").lower() in ["pending", "inprogress"]])

    return {
        "ticketsList": [serialize_ticket(t) for t in tickets_list],
        "openTkCount": open_count,
        "resolvedTkCount": resolved_count,
        "pendingTkCount": pending_count
    }


@router.get("/api/helpdesk/{ticket_id}")
@router.get("/helpdesk/{ticket_id}")
def get_ticket(ticket_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    ticket = db.query(HelpDesk).filter(HelpDesk.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return serialize_ticket(ticket)


@router.get("/api/helpdesk/application/{application_id}/summary")
@router.get("/helpdesk/application/{application_id}/summary")
@router.get("/api/helpdesk/application/{application_id}")
@router.get("/helpdesk/application/{application_id}")
def get_application_queries_summary(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Returns query counts, list of tickets, and completion read-only status for a specific application.
    """
    is_completed = is_application_completed(db, application_id)
    app_tickets = db.query(HelpDesk).filter(HelpDesk.applicationNo == application_id).order_by(HelpDesk.createdAt.desc()).all()

    open_count = len([t for t in app_tickets if str(t.status or "").lower() not in ["resolved", "closed"]])
    resolved_count = len([t for t in app_tickets if str(t.status or "").lower() in ["resolved", "closed"]])

    serialized_tickets = [serialize_ticket(t) for t in app_tickets]
    return {
        "applicationId": application_id,
        "isReadOnly": is_completed,
        "totalQueries": len(app_tickets),
        "openQueries": open_count,
        "resolvedQueries": resolved_count,
        "tickets": serialized_tickets,
        "data": serialized_tickets,
    }


@router.post("/api/helpdesk/{ticket_id}/comment")
@router.post("/helpdesk/{ticket_id}/comment")
async def add_ticket_comment(
    ticket_id: int,
    payload: dict = Body(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(verify_write_permission)
):
    """
    Adds a message / comment / branch revert to an existing ticket, with real-time WebSocket broadcast.
    Rejects action if the application is completed & final approved.
    """
    ticket = db.query(HelpDesk).filter(HelpDesk.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    if is_application_completed(db, ticket.applicationNo):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This application is fully completed and final approved. Adding comments or modifying queries is disabled."
        )

    comment_text = payload.get("comment", "").strip()
    sender_label = _build_sender_header(
        current_user,
        fallback_name=payload.get("senderName") or payload.get("senderLabel"),
        fallback_role=payload.get("senderRole"),
    )
    status_update = payload.get("status")
    attachment_name = payload.get("attachmentName")
    attachment_url = payload.get("attachmentUrl")
    new_attachments = payload.get("attachments") # JSON string or list

    if not comment_text and not attachment_url and not new_attachments:
        raise HTTPException(status_code=400, detail="Comment text or attachment is required")

    # Format attachment tag if present
    message_content = comment_text
    if attachment_name and attachment_url:
        message_content = f"{comment_text} [Attachment: {attachment_name}]({attachment_url})".strip()

    # Append to existing chats pipe string
    new_entry = f"{sender_label}: {message_content}"
    if ticket.chats:
        ticket.chats = f"{ticket.chats} | {new_entry}"
    else:
        ticket.chats = new_entry

    replier = _extract_user_details(
        current_user,
        fallback_name=payload.get("senderName") or payload.get("senderLabel"),
        fallback_role=payload.get("senderRole"),
    )
    ticket.lastReplyById = replier["id"] or None
    ticket.lastReplyByUsername = replier["username"] or None
    ticket.lastReplyByName = replier["name"] or None
    ticket.lastReplyByRole = replier["role"] or None
    ticket.lastReplyAt = datetime.now()

    # Flip pending/unread badge strictly to the OTHER party
    replier_role_norm = _normalize_role(replier["role"])
    raiser_role_norm = _normalize_role(ticket.raisedByRole)
    target_office_norm = _normalize_role(ticket.targetOffice or "CO")
    if status_update and str(status_update).lower() in ["resolved", "closed"]:
        ticket.pendingForRole = None
        ticket.isReadByTarget = True
    else:
        ticket.pendingForRole = target_office_norm if (raiser_role_norm and replier_role_norm == raiser_role_norm) else (raiser_role_norm or "BO")
        ticket.isReadByTarget = False
        ticket.readByUserId = None
        ticket.readByName = None
        ticket.readAt = None

    if status_update:
        ticket.status = status_update
    if payload.get("remark"):
        ticket.remark = payload.get("remark")
    if payload.get("changedFields"):
        ticket.changedFields = payload.get("changedFields") if isinstance(payload.get("changedFields"), str) else json.dumps(payload.get("changedFields"))
    if new_attachments:
        ticket.attachments = new_attachments if isinstance(new_attachments, str) else json.dumps(new_attachments)

    db.commit()
    db.refresh(ticket)

    serialized = serialize_ticket(ticket)
    counts = _get_app_query_counts(db, ticket.applicationNo)
    app_id_str = str(ticket.applicationNo) if ticket.applicationNo else "global"
    try:
        await query_ws_manager.broadcast_to_app(app_id_str, {
            "type": "NEW_COMMENT",
            "applicationId": ticket.applicationNo,
            "ticketId": ticket.id,
            "ticket": serialized,
            **counts,
            "newComment": {
                "senderLabel": sender_label,
                "msg": message_content,
                "timestamp": datetime.now().isoformat()
            }
        })
    except Exception as ws_err:
        logger.warning(f"Failed to broadcast NEW_COMMENT websocket event: {ws_err}")

    return serialized


@router.post("/api/helpdesk/{ticket_id}/mark-read")
@router.post("/helpdesk/{ticket_id}/mark-read")
async def mark_ticket_read(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Marks a query ticket as viewed/read by the tagged target role and broadcasts
    updated unreadByRole counts over WebSocket so the red badge clears immediately.
    """
    ticket = db.query(HelpDesk).filter(HelpDesk.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    viewer = _extract_user_details(current_user)
    viewer_role = _normalize_role(viewer["role"])
    pending_role = _get_effective_pending_role(ticket)
    is_closed = str(ticket.status or "").lower() in ["resolved", "closed"]

    updated = False
    if not is_closed and not bool(ticket.isReadByTarget):
        if pending_role and viewer_role == pending_role:
            ticket.isReadByTarget = True
            ticket.readByUserId = viewer["id"] or viewer["username"] or None
            ticket.readByName = viewer["name"] or None
            ticket.readAt = datetime.now()
            ticket.pendingForRole = pending_role
            db.commit()
            db.refresh(ticket)
            updated = True

    serialized = serialize_ticket(ticket)
    counts = _get_app_query_counts(db, ticket.applicationNo)
    if updated:
        app_id_str = str(ticket.applicationNo) if ticket.applicationNo else "global"
        try:
            await query_ws_manager.broadcast_to_app(app_id_str, {
                "type": "QUERY_READ",
                "applicationId": ticket.applicationNo,
                "ticketId": ticket.id,
                "readByRole": viewer_role,
                "readByName": viewer["name"],
                "ticket": serialized,
                **counts,
            })
        except Exception as ws_err:
            logger.warning(f"Failed to broadcast QUERY_READ websocket event: {ws_err}")

    return {"ticket": serialized, "updated": updated, **counts}


@router.put("/api/helpdesk/{ticket_id}")
@router.put("/helpdesk/{ticket_id}")
async def update_ticket(
    ticket_id: int,
    data: HelpDeskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(verify_write_permission)
):
    ticket = db.query(HelpDesk).filter(HelpDesk.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    if is_application_completed(db, ticket.applicationNo):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This application is fully completed and final approved. Updating queries is disabled."
        )

    update_dict = data.dict(exclude_unset=True) if hasattr(data, "dict") else dict(data)

    # Normalize alias fields from frontend callers to canonical DB columns
    if update_dict.get("subject") is not None and update_dict.get("ticketName") is None:
        update_dict["ticketName"] = update_dict.pop("subject")
    if update_dict.get("message") is not None and update_dict.get("description") is None:
        update_dict["description"] = update_dict.pop("message")
    if update_dict.get("comments") is not None and update_dict.get("chats") is None:
        update_dict["chats"] = update_dict.pop("comments")
    if update_dict.get("applicationId") is not None and update_dict.get("applicationNo") is None:
        try:
            update_dict["applicationNo"] = int(update_dict.pop("applicationId"))
        except (ValueError, TypeError):
            update_dict.pop("applicationId", None)

    valid_cols = {c.key for c in HelpDesk.__table__.columns if c.name != "id"}
    for key, value in update_dict.items():
        if key in valid_cols and value is not None:
            setattr(ticket, key, value)

    if str(ticket.status or "").lower() in ["resolved", "closed"]:
        ticket.pendingForRole = None
        ticket.isReadByTarget = True

    db.commit()
    db.refresh(ticket)

    serialized = serialize_ticket(ticket)
    counts = _get_app_query_counts(db, ticket.applicationNo)
    app_id_str = str(ticket.applicationNo) if ticket.applicationNo else "global"
    try:
        await query_ws_manager.broadcast_to_app(app_id_str, {
            "type": "QUERY_UPDATED",
            "applicationId": ticket.applicationNo,
            "ticketId": ticket.id,
            "ticket": serialized,
            **counts,
        })
    except Exception as ws_err:
        logger.warning(f"Failed to broadcast QUERY_UPDATED websocket event: {ws_err}")

    return serialized


@router.delete("/api/helpdesk/{ticket_id}")
@router.delete("/helpdesk/{ticket_id}")
async def delete_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(verify_write_permission)
):
    ticket = db.query(HelpDesk).filter(HelpDesk.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    if is_application_completed(db, ticket.applicationNo):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This application is fully completed and final approved. Deleting queries is disabled."
        )

    app_id = ticket.applicationNo
    ticket_id_val = ticket.id
    db.delete(ticket)
    db.commit()

    counts = _get_app_query_counts(db, app_id)
    app_id_str = str(app_id) if app_id else "global"
    try:
        await query_ws_manager.broadcast_to_app(app_id_str, {
            "type": "QUERY_DELETED",
            "applicationId": app_id,
            "ticketId": ticket_id_val,
            **counts,
        })
    except Exception as ws_err:
        logger.warning(f"Failed to broadcast QUERY_DELETED websocket event: {ws_err}")

    return {"message": "Ticket deleted successfully"}
