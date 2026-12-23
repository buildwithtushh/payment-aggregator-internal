# Payment Aggregator & RFQ Portal (PAPG) — Complete Project Report

> **Single Consolidated Master Document** — Covers full project overview, 3-tier development architecture, end-to-end project flows (with Mermaid diagrams), security & encrypted storage, complete directory tree, all **163** FastAPI/WebSocket endpoints, all **12** SQLAlchemy database tables, and detailed per-file static analysis for all **260** source files.

---

## Table of Contents

1. [Executive Summary & Statistics](#1-executive-summary--statistics)
2. [Complete Project Flow & 3-Tier Architecture](#2-complete-project-flow--3-tier-architecture)
3. [Security, Encryption & Recent Updates](#3-security-encryption--recent-updates)
4. [Complete Repository Directory Tree](#4-complete-repository-directory-tree)
5. [Complete API Endpoints & Database Schema Reference](#5-complete-api-endpoints--database-schema-reference)
6. [Detailed Per-File Code Reference (All 260 Files)](#6-detailed-per-file-code-reference-all-260-files)
   - [6.1 Project Root Files](#61-project-root-files)
   - [6.2 Backend (`backend/`)](#62-backend-backend)
   - [6.3 Admin & Bank Frontend (`frontend/`)](#63-admin--bank-frontend-frontend)
   - [6.4 External Aggregator Portal (`aggregator-portal/`)](#64-external-aggregator-portal-aggregator-portal)
   - [6.5 DevOps & Utility Scripts (`scripts/`)](#65-devops--utility-scripts-scripts)
7. [Local / UAT 3-Tier Setup & Test Accounts](#7-local--uat-3-tier-setup--test-accounts)

---

## 1. Executive Summary & Statistics

The **Central Bank of India — Payment Aggregator & RFQ Portal (PAPG)** is a full-stack banking operations platform automating merchant onboarding, multi-tier approval (`BO → RO → ZO → CO`), Payment Aggregator RFQ bidding, quote comparison, purchase order & sanction letter generation, and real-time query resolution.

### Key Metrics

- **Total documented files:** 260
- **Total source lines analyzed:** 59,468
- **FastAPI / WebSocket endpoints:** 163
- **SQLAlchemy database tables:** 12

### Breakdown by Architecture Tier

| Architecture Tier | File Count |
| --- | ---: |
| Backend Tooling / Scripts | 8 |
| DevOps / Launcher / Migration Scripts | 13 |
| Project Root / Documentation | 4 |
| Tier 1 — Automated Tests (Frontend) | 7 |
| Tier 1 — Presentation Tier (Admin & Bank Portal UI) | 164 |
| Tier 1 — Presentation Tier (External Aggregator RFQ Portal) | 19 |
| Tier 2 — API Controller & Middleware Layer (Backend) | 17 |
| Tier 2 — Business Logic / Core Layer (Backend) | 19 |
| Tier 3 — Data Access / Persistence Layer (Backend) | 9 |

### Breakdown by File Extension

| Extension | Count |
| --- | ---: |
| `.jsx` | 112 |
| `.js` | 64 |
| `.py` | 46 |
| `.bat` | 10 |
| `.md` | 8 |
| `.json` | 4 |
| `.example` | 3 |
| `.css` | 3 |
| `.html` | 2 |
| `.txt` | 2 |
| `.sql` | 2 |
| `.cjs` | 2 |
| `.mjs` | 1 |
| `.ps1` | 1 |

---

## 2. Complete Project Flow & 3-Tier Architecture

### 1. High-Level System Architecture (3-Tier Development Stack)

```mermaid
flowchart LR
  subgraph Tier1["Tier 1 — Presentation Tier"]
    FE["Admin & Bank Portal (frontend/ :5174)<br/>React 18 + MUI + Redux Toolkit + Formik/Yup"]
    AP["External Aggregator Portal (aggregator-portal/)<br/>React + Vite + Tailwind"]
    SEC["secureStorage.js<br/>AES-256-GCM localStorage + sessionStorage"]
    FE --> SEC
  end

  subgraph Tier2["Tier 2 — Application / Business Logic Tier (:8000)"]
    MW["Middleware Stack:<br/>Security Headers • E2E AES-256-GCM Crypto • Global Audit"]
    RT["API Controllers (backend/app/api/routes/*)<br/>Auth, Applications, Aggregators, HelpDesk, Files, WS"]
    SVC["Service Layer (backend/app/services/*)<br/>auth, location, application, helpdesk, email, PO, sanction"]
    MW --> RT --> SVC
  end

  subgraph Tier3["Tier 3 — Data Access / Persistence Tier"]
    REPO["Repositories (backend/app/repository/*)<br/>base, auth, employee, location, application, helpdesk"]
    ORM["SQLAlchemy Models (backend/app/model/models.py)"]
    DB[("Oracle DB (Primary) / SQLite (paws.db)")]
    REPO --> ORM --> DB
  end

  FE -->|"REST /api + WebSocket /ws"| MW
  AP -->|"REST /api/aggregator-portal"| MW
  SVC --> REPO
```

### 2. End-to-End Business Workflow (BO → RO → ZO → CO → Aggregator → Final Approval)

```mermaid
flowchart TD
  A["1. BO Creates & Submits Merchant Application<br/>(Locks form fields for all roles once submitted)"] --> B["2. RO Reviews & Recommends<br/>(Region-scoped 1:1 hierarchy)"]
  B --> C["3. ZO Reviews & Recommends<br/>(Zone-scoped 1:1 hierarchy)"]
  C --> D["4. CO Reviews, Adds Projections & Invites Aggregators<br/>(All-India view + sends RFQ credentials email)"]
  D --> E["5. External Aggregator Submits Quote<br/>(aggregator-portal/)"]
  E --> F["6. CO Reviews Quotes, Adds Markup & Compares Versions<br/>(Cost Benefit Analysis exported as genuine .xlsx)"]
  F --> G["7. RO / Customer Accepts Quote<br/>(Negotiation loop supported)"]
  G --> H["8. CO Final Approval<br/>(Generates PO & Sanction Letter PDFs + Emails)"]
```

### 3. Authentication, 2-Hierarchy RBAC & Strict Isolation

- **Login Modes**:
  - **UAT / DEV Mode**: Loads non-sensitive role presets from `backend/app/config/uat_users.json` via `GET /api/auth/uat-roles`. On initial load, `CO` (`145538`, *Tarun Sharma*) is auto-selected and its PF ID populates the input box with an inline `Selected:` preview strip.
  - **PROD Mode**: Validates against LDAP/Active Directory (`LDAPAuthRepository`) and employee directory tables (`EmployeeRepository`).
- **Two Strictly Isolated 1:1 UAT Hierarchies**:
  - **CO (All India)**: `145538` — Tarun Sharma (Zone `0`, Region `100`, Branch `1000`)
  - **Hierarchy 1 (West Zone / Mumbai)**: ZO `145539` (Roshan Kulkarni) ↔ RO `145540` (Rajesh Nair) ↔ BO `145541` (Parvesh Verma) — `Zone 1 / Region 10 / Branch 1001`
  - **Hierarchy 2 (North Zone / Delhi)**: ZO `145542` (Sunita Rao) ↔ RO `145543` (Amit Joshi) ↔ BO `145544` (Priya Deshmukh) — `Zone 2 / Region 20 / Branch 2001`
  - Backend `_apply_role_scope` enforces authenticated `current_user`'s `Locationid` / `RegionId` / `ZoneId` first so Hierarchy 1 and Hierarchy 2 never see each other's applications.

### 4. Security & Encrypted Browser Storage Flow

```mermaid
sequenceDiagram
  participant User
  participant Main as main.jsx
  participant Sec as secureStorage.js
  participant LS as localStorage / sessionStorage
  participant API as FastAPI EndToEndCryptoMiddleware

  Main->>Sec: await hydrateSecureStorage()
  Sec->>LS: Read stored entries
  alt Starts with enc:aes256gcm:
    Sec->>Sec: Decrypt via Web Crypto AES-256-GCM into memory cache
  else Legacy plaintext
    Sec->>Sec: Load into memory cache & re-encrypt in place
  end
  Main->>User: Render React App (synchronous cache reads)
  User->>API: Login / API calls (AES-256-GCM payload encryption)
  API-->>User: JWT + EmployeeDetails
  Sec->>LS: Encrypt & persist enc:aes256gcm:<base64>
```

- **PII Masking Removed**: `backend/app/core/compliance.py`, `frontend/src/utils/masking.js`, and unused aggregator masking helpers were removed. `GlobalAuditMiddleware` logs unmasked API requests directly.
- **No Plaintext Browser Storage**: All `localStorage` and `sessionStorage` writes across `frontend/src/` go through `secureStorage.js` (`enc:aes256gcm:<base64>`), and legacy plaintext auth cookies are expired.

### 5. Real-Time HelpDesk Query & Role-Targeted Badge Flow (WebSocket)

```mermaid
sequenceDiagram
  participant Sender as Sender (e.g. CO / RO / BO)
  participant HD as backend/app/api/routes/helpdesk.py
  participant WS as websocket_manager.py (/ws)
  participant Target as Tagged Target Role Browser

  Sender->>HD: POST /api/helpdesk (with targetOffice, description, officer metadata)
  HD->>HD: Stamp server-side officer identity, username, office, pendingForRole=targetOffice, isReadByTarget=false
  HD->>WS: Broadcast NEW_QUERY + unreadByRole map
  WS-->>Target: Live push -> red badge increments ONLY for tagged role
  Target->>HD: Opens query -> POST /api/helpdesk/{id}/mark-read
  HD->>WS: Broadcast QUERY_READ + updated unreadByRole map
  WS-->>Target: Badge clears immediately
```

- All query tickets store full officer metadata (`raisedById`, `raisedByUsername`, `raisedByName`, `raisedByRole`, `raisedByDesignation`, `raisedByDepartment`, `raisedByOffice`, `raisedByEmail`, `raisedByPhone`, plus `lastReplyBy*` and read-receipt columns).

### 6. Document & Excel Export Pipeline

- **Frontend Exports** (`frontend/src/utils/excelExport.js`): Genuine compressed OOXML `.xlsx` workbooks (`XLSX_MIME_TYPE` without `;charset=UTF-8`, sanitized filenames/sheet names/XML control characters) so bank-domain PCs never show extension mismatch warnings.
- **Backend Exports** (`backend/app/utils/excel.py`, `backend/app/api/routes/applications.py`): Quoted `Content-Disposition` headers and sanitized cell/sheet names.
- **PDF Generators**: `generate_po_service.py` (Purchase Order) and `generate_sanction_letter_service.py` (Sanction Letter).

### 7. Quick Start (3-Tier Development)

```bat
scripts\run\Start-Dev-3Tier.bat
```
1. Checks **Tier 3** database health (`Oracle` / `SQLite`).
2. Launches **Tier 2** FastAPI server on `http://127.0.0.1:8000` (Swagger UI at `/docs`).
3. Launches **Tier 1** Vite dev server on `http://localhost:5174` (proxies `/api` and `/ws` to `:8000`).

---

## 3. Security, Encryption & Recent Updates

### End-to-End & Client-Side Storage Encryption
- **Transport / Payload Layer**: `EndToEndCryptoMiddleware` (`backend/app/middleware/crypto_middleware.py`) + Axios interceptors (`frontend/src/services/axiosConfig.js`, `frontend/src/utils/crypto.js`) encrypt request/response payloads using **AES-256-GCM**.
- **Browser Storage Layer**: `frontend/src/utils/secureStorage.js` encrypts **all** `localStorage` and `sessionStorage` values as `enc:aes256gcm:<base64>` with a synchronized in-memory decrypted cache. `frontend/src/main.jsx` awaits `hydrateSecureStorage()` before rendering React, and automatically migrates legacy plaintext entries in place. Legacy plaintext auth cookies are expired in `cookies.js`.
- **PII Masking Removal**: `backend/app/core/compliance.py`, `frontend/src/utils/masking.js`, and unused `mask_email_str`/`mask_phone_str` helpers were removed. `GlobalAuditMiddleware` logs API requests directly without PII masking.

### Key Portal Features & Fixes Included
- **Excel Downloads**: Genuine compressed OOXML `.xlsx` exports via `frontend/src/utils/excelExport.js` (no `;charset=UTF-8` on binary MIME types, sanitized filenames/sheet names/XML control chars, quoted backend `Content-Disposition`).
- **Real-Time Query Chat & Role-Targeted Badges**: WebSocket `/ws/queries/{app_id}` broadcasts `unreadByRole` counts, full officer identity metadata (`raisedBy*`, `lastReplyBy*`, username, designation, department, office, email, phone), and read receipts (`POST /api/helpdesk/{ticket_id}/mark-read`).
- **Submitted Form Locking**: Once submitted, all application form fields (Sections 1–3) are locked and visually disabled across all roles (`BO`, `RO`, `ZO`, `CO`).
- **Login UX**: Default `CO` selection automatically populates `PF ID / USERNAME` (`145538`) and displays an inline `Selected:` officer preview strip.

---

## 4. Complete Repository Directory Tree

> Excludes `.env*` secrets, `*.pem` keys, `node_modules/`, `.venv/`, `__pycache__/`, `dist/`, `sent_emails/`, logs, and binary assets.

```text
├── aggregator-portal/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ForcePasswordResetModal.jsx
│   │   │   ├── Icons.jsx
│   │   │   └── Navbar.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── QuoteHistory.jsx
│   │   │   └── RfqDetails.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   ├── crypto.js
│   │   │   └── masking.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── deps/
│   │   │   │   └── dependencies.py
│   │   │   └── routes/
│   │   │       ├── aggregator_portal.py
│   │   │       ├── aggregators.py
│   │   │       ├── annexures.py
│   │   │       ├── applications.py
│   │   │       ├── audit.py
│   │   │       ├── auth.py
│   │   │       ├── crypto_routes.py
│   │   │       ├── helpdesk.py
│   │   │       ├── location.py
│   │   │       ├── notifications.py
│   │   │       └── users.py
│   │   ├── config/
│   │   │   └── uat_users.json
│   │   ├── core/
│   │   │   ├── aggregator_security.py
│   │   │   ├── config.py
│   │   │   ├── encryption.py
│   │   │   ├── security.py
│   │   │   ├── uat_config.py
│   │   │   └── websocket_manager.py
│   │   ├── database/
│   │   │   └── engine.py
│   │   ├── middleware/
│   │   │   ├── audit_middleware.py
│   │   │   ├── crypto_middleware.py
│   │   │   └── security_headers_middleware.py
│   │   ├── model/
│   │   │   └── models.py
│   │   ├── repository/
│   │   │   ├── __init__.py
│   │   │   ├── application_repo.py
│   │   │   ├── auth_repo.py
│   │   │   ├── base_repo.py
│   │   │   ├── employee_repo.py
│   │   │   ├── helpdesk_repo.py
│   │   │   └── location_repo.py
│   │   ├── schemas/
│   │   │   └── schemas.py
│   │   ├── services/
│   │   │   ├── alert_service.py
│   │   │   ├── application_service.py
│   │   │   ├── auth_service.py
│   │   │   ├── email_service.py
│   │   │   ├── email_templates.py
│   │   │   ├── generate_po_service.py
│   │   │   ├── generate_sanction_letter_service.py
│   │   │   ├── helpdesk_service.py
│   │   │   └── location_service.py
│   │   ├── utils/
│   │   │   ├── excel.py
│   │   │   ├── helpers.py
│   │   │   └── location_lookup.py
│   │   └── main.py
│   ├── scripts/
│   │   └── mysql_employee_schema.sql
│   ├── .env.example
│   ├── check_db_connection.py
│   ├── how to create .venv folder command.txt
│   ├── requirements.txt
│   ├── start_fastapi.bat
│   ├── start_paws_venv.bat
│   └── test_all_endpoints.py
├── frontend/
│   ├── scripts/
│   │   ├── build-prod.js
│   │   └── deploy-dist.mjs
│   ├── src/
│   │   ├── __tests__/
│   │   │   ├── devModeGuard.test.js
│   │   │   ├── rbac.test.js
│   │   │   ├── secureStorage.test.js
│   │   │   ├── tableFormatters.test.js
│   │   │   ├── validation.test.js
│   │   │   └── workflow.test.js
│   │   ├── components/
│   │   │   ├── AutocompleteDropdown/
│   │   │   │   └── index.jsx
│   │   │   ├── common/
│   │   │   │   ├── PageHeader/
│   │   │   │   │   └── BrandingHeader.jsx
│   │   │   │   ├── CommonKpiCards.jsx
│   │   │   │   └── NetworkStatusBanner.jsx
│   │   │   ├── DatePicker/
│   │   │   │   └── index.jsx
│   │   │   ├── Dialog/
│   │   │   │   ├── ConfirmationDialogWithReason.jsx
│   │   │   │   └── DialogWithHeader.jsx
│   │   │   ├── feedback/
│   │   │   │   ├── NoData/
│   │   │   │   │   └── index.jsx
│   │   │   │   ├── ToastNotifications/
│   │   │   │   │   ├── index.jsx
│   │   │   │   │   ├── ToastNotificationsProvider.jsx
│   │   │   │   │   ├── useStatusWiseAlert.js
│   │   │   │   │   └── useToastNotifications.js
│   │   │   │   ├── FullScreenLoader.jsx
│   │   │   │   ├── index.js
│   │   │   │   └── LoadingIndicator.jsx
│   │   │   ├── FileUploadOrView/
│   │   │   │   └── index.jsx
│   │   │   ├── Filters/
│   │   │   │   ├── CommonTableFilterSection.jsx
│   │   │   │   └── index.js
│   │   │   ├── form/
│   │   │   │   └── FormFields/
│   │   │   │       └── index.jsx
│   │   │   ├── Headers/
│   │   │   │   └── SectionHeader.jsx
│   │   │   ├── Label/
│   │   │   │   └── index.jsx
│   │   │   ├── layout/
│   │   │   │   ├── Appbar/
│   │   │   │   │   └── index.jsx
│   │   │   │   ├── ErrorBoundary/
│   │   │   │   │   └── index.jsx
│   │   │   │   ├── PageErrorBoundary/
│   │   │   │   │   └── index.jsx
│   │   │   │   ├── Sidebar/
│   │   │   │   │   └── index.jsx
│   │   │   │   ├── index.js
│   │   │   │   └── ProtectedLayout.jsx
│   │   │   ├── modal/
│   │   │   │   └── AdminRoleSwitcherModal.jsx
│   │   │   ├── table/
│   │   │   │   ├── common/
│   │   │   │   │   ├── ActionColumn.jsx
│   │   │   │   │   ├── CenterAlign.jsx
│   │   │   │   │   ├── CommonAppTable.jsx
│   │   │   │   │   ├── CommonTableCell.jsx
│   │   │   │   │   ├── CommonTableEmptyState.jsx
│   │   │   │   │   ├── CommonTableHeader.jsx
│   │   │   │   │   ├── CommonTableRow.jsx
│   │   │   │   │   ├── CommonTableTotalRow.jsx
│   │   │   │   │   ├── EndAlignedCell.jsx
│   │   │   │   │   ├── index.js
│   │   │   │   │   └── StatusChipOrSelect.jsx
│   │   │   │   ├── ExpandableTable.jsx
│   │   │   │   └── TransactionRateTable.jsx
│   │   │   └── TicketChatSection/
│   │   │       └── index.jsx
│   │   ├── constants/
│   │   │   └── PaymentAggregratorConstant.jsx
│   │   ├── features/
│   │   │   ├── application-flow/
│   │   │   │   ├── AggregatorQuote/
│   │   │   │   │   ├── AggregatorEmailDialog.jsx
│   │   │   │   │   ├── AggregatorListView.jsx
│   │   │   │   │   ├── AggregatorSelectionView.jsx
│   │   │   │   │   ├── CostBenefitAnalysisView.jsx
│   │   │   │   │   ├── index.js
│   │   │   │   │   └── WaiverForwardDialog.jsx
│   │   │   │   ├── AcceptedQuoteTable.jsx
│   │   │   │   ├── AddChannelModal.jsx
│   │   │   │   ├── AddCharges.jsx
│   │   │   │   ├── AggregatorQuotesModal.jsx
│   │   │   │   ├── AggregatorQuoteTable.jsx
│   │   │   │   ├── AggregatorSelectionModal.jsx
│   │   │   │   ├── ApplicationFlowDialog.jsx
│   │   │   │   ├── ApplicationFlowRejectDialog.jsx
│   │   │   │   ├── ApplicationFlowRow.jsx
│   │   │   │   ├── ApplicationFlowStepper.jsx
│   │   │   │   ├── ApplicationFlowTable.jsx
│   │   │   │   ├── ApplicationHelpdeskSection.jsx
│   │   │   │   ├── ApplicationQueryModal.jsx
│   │   │   │   ├── CustomerAcceptanceModal.jsx
│   │   │   │   ├── GetRates.jsx
│   │   │   │   ├── index.js
│   │   │   │   ├── POForm.jsx
│   │   │   │   ├── POFreezeModal.jsx
│   │   │   │   ├── ProjectDetailsTable.jsx
│   │   │   │   ├── ProjectionTableRow.jsx
│   │   │   │   ├── ProjectionUpdateModal.jsx
│   │   │   │   ├── QuoteTable.jsx
│   │   │   │   ├── RoleBasedStepper.jsx
│   │   │   │   ├── RoleBasedWorkflowStepper.jsx
│   │   │   │   ├── UpdateProjectionPercentage.jsx
│   │   │   │   └── WorkflowTabs.jsx
│   │   │   ├── helpdesk/
│   │   │   │   ├── HelpDeskTicketFields.jsx
│   │   │   │   └── ManageHelpDeskForm.jsx
│   │   │   ├── manage-aggregator/
│   │   │   │   └── ManageAggregatorForm.jsx
│   │   │   └── payment-aggregator/
│   │   │       ├── ApplicationForm.jsx
│   │   │       ├── ApplicationFormActionButtons.jsx
│   │   │       ├── FormSectionHeader.jsx
│   │   │       ├── MerchantContactSection.jsx
│   │   │       ├── MerchantDocumentsSection.jsx
│   │   │       ├── MerchantEntityProfileSection.jsx
│   │   │       ├── MerchantIntegrationSection.jsx
│   │   │       └── MerchantProjectionsSection.jsx
│   │   ├── hooks/
│   │   │   ├── ScrollTop.js
│   │   │   ├── useAdminRoleSwitcher.js
│   │   │   ├── useAggregatorDetails.js
│   │   │   ├── useApplicationFlowTable.js
│   │   │   ├── useApplicationForm.js
│   │   │   ├── useApplicationQuery.js
│   │   │   ├── useHelpDesk.js
│   │   │   ├── useManageAggregator.js
│   │   │   ├── useManageHelpDeskForm.js
│   │   │   ├── usePOGenerator.js
│   │   │   ├── useQueryWebSocket.js
│   │   │   └── useToggle.js
│   │   ├── pages/
│   │   │   ├── Annexures/
│   │   │   │   └── index.jsx
│   │   │   ├── Applications/
│   │   │   │   ├── AggregatorApplicationsTable.jsx
│   │   │   │   └── index.jsx
│   │   │   ├── Errors/
│   │   │   │   ├── AccessDenied.jsx
│   │   │   │   ├── NotFound.jsx
│   │   │   │   ├── ServerError.jsx
│   │   │   │   └── ServiceDown.jsx
│   │   │   ├── Login/
│   │   │   │   ├── index.jsx
│   │   │   │   └── useLogin.js
│   │   │   ├── QADashboard/
│   │   │   │   ├── components/
│   │   │   │   │   ├── DatabaseTablesManager.jsx
│   │   │   │   │   └── TruncateConfirmModal.jsx
│   │   │   │   └── index.jsx
│   │   │   ├── AggregratorDashboard.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── HelpDesk.jsx
│   │   │   └── ManageAggregator.jsx
│   │   ├── routes/
│   │   │   ├── index.jsx
│   │   │   └── routesConfig.jsx
│   │   ├── services/
│   │   │   ├── aggregatorByApplication.js
│   │   │   ├── aggregatorProjections.js
│   │   │   ├── apiUrls.js
│   │   │   ├── applications.js
│   │   │   ├── authServices.js
│   │   │   ├── axiosConfig.js
│   │   │   ├── helpdesk.js
│   │   │   ├── locationServices.js
│   │   │   └── manageAggregator.js
│   │   ├── store/
│   │   │   ├── applicationFlowSlice.js
│   │   │   └── index.js
│   │   ├── test/
│   │   │   └── setup.js
│   │   ├── theme/
│   │   │   ├── cbiTableTheme.js
│   │   │   ├── components.jsx
│   │   │   ├── index.jsx
│   │   │   ├── palette.jsx
│   │   │   ├── shadows.jsx
│   │   │   ├── themeTokens.js
│   │   │   └── typography.jsx
│   │   ├── utils/
│   │   │   ├── auth.js
│   │   │   ├── calculation.js
│   │   │   ├── cookies.js
│   │   │   ├── crypto.js
│   │   │   ├── downloadFile.js
│   │   │   ├── excelExport.js
│   │   │   ├── index.jsx
│   │   │   ├── lazyWithRetry.js
│   │   │   ├── numberFormatter.js
│   │   │   ├── queryChat.js
│   │   │   ├── secureStorage.js
│   │   │   ├── storage.js
│   │   │   └── validationSchemas.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── .eslintrc.cjs
│   ├── .prettierrc.cjs
│   ├── eslint.config.js
│   ├── index.html
│   ├── jsconfig.json
│   ├── package.json
│   ├── postcss.config.js
│   ├── README.md
│   ├── tailwind.config.js
│   └── vite.config.js
├── scripts/
│   ├── run/
│   │   ├── README.md
│   │   ├── Start-Backend.bat
│   │   ├── Start-Dev-3Tier.bat
│   │   ├── Start-Dev.bat
│   │   └── Start-Frontend.bat
│   ├── share-projects-files/
│   │   ├── Apply-Changes.bat
│   │   ├── Pack-Changes.bat
│   │   ├── README.md
│   │   └── Test-Deploy.bat
│   ├── kill-ports.bat
│   ├── phase2_oracle_migration.sql
│   ├── README.md
│   └── setup_git.ps1
├── AUDIT_REPORT_CBI_PAPG.md
├── SOP_PAYMENT_AGGREGATOR_WORKFLOW.md
└── SOP_WORKFLOW_DIAGRAMS.md
```

---

## 5. Complete API Endpoints & Database Schema Reference

Total FastAPI HTTP/WebSocket routes extracted: **163** | Total SQLAlchemy tables extracted: **12**

### Backend API & WebSocket Routes

| Method | Path | Handler | Source File | Description |
| --- | --- | --- | --- | --- |
| `GET` | `/auth/captcha` | `get_captcha_challenge` | `backend/app/api/routes/aggregator_portal.py` | Generates a visual SVG CAPTCHA challenge for bank-grade login. |
| `POST` | `/auth/login` | `aggregator_login` | `backend/app/api/routes/aggregator_portal.py` | Bank-grade login for Aggregators with CAPTCHA validation, |
| `GET` | `/auth/me` | `get_aggregator_profile` | `backend/app/api/routes/aggregator_portal.py` | Returns authenticated aggregator profile & account details. |
| `POST` | `/auth/reset-password` | `reset_aggregator_password` | `backend/app/api/routes/aggregator_portal.py` | Enforces mandatory password reset for first login. |
| `GET` | `/rfqs` | `list_assigned_rfqs` | `backend/app/api/routes/aggregator_portal.py` | Returns list of all RFQs assigned to this aggregator from payment_aggregators + applications. |
| `GET` | `/rfqs/{applicationId}` | `get_rfq_details` | `backend/app/api/routes/aggregator_portal.py` | Returns the complete RFQ details matching EXACTLY the Central Bank of India |
| `POST` | `/rfqs/{applicationId}/quote` | `submit_quote` | `backend/app/api/routes/aggregator_portal.py` | Submits quotation rates for an RFQ application. |
| `GET` | `/all-manage-aggregator` | `get_all_manageAggregator` | `backend/app/api/routes/aggregators.py` | — |
| `GET` | `/all-payment-aggregator/{applicationId}` | `get_all_paymentAggregator` | `backend/app/api/routes/aggregators.py` | — |
| `GET` | `/api/all-manage-aggregator` | `get_all_manageAggregator` | `backend/app/api/routes/aggregators.py` | — |
| `GET` | `/api/all-payment-aggregator/{applicationId}` | `get_all_paymentAggregator` | `backend/app/api/routes/aggregators.py` | — |
| `POST` | `/api/applications/payment-aggregators` | `create_paymentAggregator` | `backend/app/api/routes/aggregators.py` | — |
| `POST` | `/api/manage-aggregator` | `create_manageAggregator` | `backend/app/api/routes/aggregators.py` | — |
| `GET` | `/api/manage-aggregator/audit-logs` | `get_all_aggregator_audit_logs` | `backend/app/api/routes/aggregators.py` | Query aggregator audit trail logs with optional filters. |
| `GET` | `/api/manage-aggregator/{aggregatorId}/audit-logs` | `get_specific_aggregator_audit_logs` | `backend/app/api/routes/aggregators.py` | Fetch complete audit history for a specific payment aggregator partner. |
| `POST` | `/api/manage-aggregator/{aggregatorId}/reset-credentials` | `reset_aggregator_credentials` | `backend/app/api/routes/aggregators.py` | — |
| `DELETE` | `/api/manage-aggregator/{id}` | `delete_manageAggregator` | `backend/app/api/routes/aggregators.py` | — |
| `PUT` | `/api/manage-aggregator/{id}` | `update_manageAggregator` | `backend/app/api/routes/aggregators.py` | — |
| `PUT` | `/api/payment-aggregator/application/{applicationId}/aggregator/{aggregatorId}` | `update_paymentAggregator` | `backend/app/api/routes/aggregators.py` | — |
| `DELETE` | `/api/payment-aggregator/{id}` | `delete_paymentAggregator` | `backend/app/api/routes/aggregators.py` | — |
| `GET` | `/api/single-manage-aggregator/{manageAggregatorId}` | `get_single_manageAggregator` | `backend/app/api/routes/aggregators.py` | — |
| `GET` | `/api/single-payment-aggregator/{paymentAggregatorId}` | `get_single_paymentAggregator` | `backend/app/api/routes/aggregators.py` | — |
| `POST` | `/api/test-email` | `test_email_dispatch` | `backend/app/api/routes/aggregators.py` | — |
| `POST` | `/manage-aggregator` | `create_manageAggregator` | `backend/app/api/routes/aggregators.py` | — |
| `POST` | `/manage-aggregator/{aggregatorId}/reset-credentials` | `reset_aggregator_credentials` | `backend/app/api/routes/aggregators.py` | — |
| `DELETE` | `/manage-aggregator/{id}` | `delete_manageAggregator` | `backend/app/api/routes/aggregators.py` | — |
| `PUT` | `/manage-aggregator/{id}` | `update_manageAggregator` | `backend/app/api/routes/aggregators.py` | — |
| `GET` | `/single-manage-aggregator/{manageAggregatorId}` | `get_single_manageAggregator` | `backend/app/api/routes/aggregators.py` | — |
| `GET` | `/api/annexures` | `list_annexures` | `backend/app/api/routes/annexures.py` | Returns the list of available annexure documents with dynamic disk file size and status. |
| `POST` | `/api/annexures` | `create_annexure` | `backend/app/api/routes/annexures.py` | Creates a new annexure with doc/docx file upload <= 5MB. |
| `GET` | `/api/annexures/download-all` | `download_all_annexures` | `backend/app/api/routes/annexures.py` | Exports and downloads all official agreement annexure Word documents as a single ZIP archive. |
| `GET` | `/api/annexures/download/{filename}` | `download_annexure` | `backend/app/api/routes/annexures.py` | Serves the static annexure .doc/.docx file from disk. |
| `GET` | `/api/annexures/export-all` | `download_all_annexures` | `backend/app/api/routes/annexures.py` | Exports and downloads all official agreement annexure Word documents as a single ZIP archive. |
| `POST` | `/api/annexures/upload/{filename}` | `upload_annexure_legacy` | `backend/app/api/routes/annexures.py` | Allows Central Office (CO) or ADMIN to update or replace an official static annexure document. |
| `DELETE` | `/api/annexures/{annexure_id}` | `delete_annexure` | `backend/app/api/routes/annexures.py` | Deletes an annexure and its associated document. |
| `PUT` | `/api/annexures/{annexure_id}` | `update_annexure` | `backend/app/api/routes/annexures.py` | Updates an existing annexure's title and optionally replaces the document. |
| `POST` | `/api/applications` | `create_application` | `backend/app/api/routes/applications.py` | — |
| `POST` | `/api/applications/aggregators/complex-projections` | `create_complex_projectionDetails` | `backend/app/api/routes/applications.py` | — |
| `POST` | `/api/applications/bulk-update-charges/{applicationId}` | `bulk_update_charges` | `backend/app/api/routes/applications.py` | — |
| `GET` | `/api/applications/generate-sanction-letter/{applicationId}` | `generate_sanction_letter_document` | `backend/app/api/routes/applications.py` | Generates an editable Sanction Letter in .docx format with real application data. |
| `GET` | `/api/applications/stage-metrics` | `get_stage_metrics` | `backend/app/api/routes/applications.py` | — |
| `PUT` | `/api/applications/test/{id}` | `update_applications_test` | `backend/app/api/routes/applications.py` | — |
| `GET` | `/api/applications/trial-api` | `application_trial_api` | `backend/app/api/routes/applications.py` | — |
| `GET` | `/api/applications/{applicationId}/aggregators/{aggregatorId}/projections` | `get_all_projectionDetails` | `backend/app/api/routes/applications.py` | — |
| `POST` | `/api/applications/{applicationId}/aggregators/{aggregatorId}/projections` | `create_projectionDetails` | `backend/app/api/routes/applications.py` | — |
| `DELETE` | `/api/applications/{applicationId}/aggregators/{aggregatorId}/projections/{projectionId}` | `delete_projectionDetails` | `backend/app/api/routes/applications.py` | — |
| `GET` | `/api/applications/{applicationId}/aggregators/{aggregatorId}/projections/{projectionId}` | `get_single_projectionDetails` | `backend/app/api/routes/applications.py` | — |
| `PUT` | `/api/applications/{applicationId}/aggregators/{aggregatorId}/projections/{projectionId}` | `update_projectionDetails` | `backend/app/api/routes/applications.py` | — |
| `GET` | `/api/applications/{applicationId}/aggregators/{aggregatorId}/quote-versions` | `get_quote_versions` | `backend/app/api/routes/applications.py` | — |
| `GET` | `/api/applications/{applicationId}/aggregators/{aggregatorId}/quote-versions-compare` | `compare_quote_versions` | `backend/app/api/routes/applications.py` | — |
| `GET` | `/api/applications/{applicationId}/aggregators/{aggregatorId}/quote-versions/{version}` | `get_quote_version_details` | `backend/app/api/routes/applications.py` | — |
| `POST` | `/api/applications/{applicationId}/aggregators/{aggregatorId}/resend-quote-email` | `resend_quote_email` | `backend/app/api/routes/applications.py` | — |
| `POST` | `/api/applications/{applicationId}/request-negotiation` | `request_quote_negotiation` | `backend/app/api/routes/applications.py` | — |
| `GET` | `/api/applications/{applicationId}/sanction-letter` | `generate_sanction_letter_document` | `backend/app/api/routes/applications.py` | Generates an editable Sanction Letter in .docx format with real application data. |
| `DELETE` | `/api/applications/{id}` | `delete_applications` | `backend/app/api/routes/applications.py` | — |
| `PUT` | `/api/applications/{id}` | `update_applications` | `backend/app/api/routes/applications.py` | — |
| `POST` | `/api/applications/{id}/dispatch-outcome-emails` | `resend_po_email` | `backend/app/api/routes/applications.py` | Manual trigger to dispatch outcome emails: |
| `POST` | `/api/applications/{id}/resend-po-email` | `resend_po_email` | `backend/app/api/routes/applications.py` | Manual trigger to dispatch outcome emails: |
| `DELETE` | `/api/files/delete/{file_id}` | `deleteFile` | `backend/app/api/routes/applications.py` | — |
| `GET` | `/api/files/download/{file_id}` | `downloadFile` | `backend/app/api/routes/applications.py` | — |
| `POST` | `/api/files/upload` | `uploadFile` | `backend/app/api/routes/applications.py` | — |
| `DELETE` | `/api/files/{file_id}` | `deleteFile` | `backend/app/api/routes/applications.py` | — |
| `GET` | `/api/generate-purchase-order/applicationId/{applicationId}/aggregatorId/{aggregatorId}` | `create_purchase_order_details_for_print` | `backend/app/api/routes/applications.py` | — |
| `GET` | `/api/get-all-applications/{zoneId}` | `get_all_application` | `backend/app/api/routes/applications.py` | — |
| `GET` | `/api/get-single-applications/{applicationId}` | `get_single_application` | `backend/app/api/routes/applications.py` | — |
| `DELETE` | `/api/qa/applications/all` | `wipe_all_qa_applications` | `backend/app/api/routes/applications.py` | Wipes all test applications and all linked projection items, aggregator quotes, helpdesk queries, audit logs, and notifications. |
| `DELETE` | `/api/qa/applications/{application_id}/force` | `force_delete_qa_application` | `backend/app/api/routes/applications.py` | Hard deletes a single test application along with its projections, quotes, tickets, and logs. |
| `GET` | `/api/qa/tables-summary` | `get_qa_tables_summary` | `backend/app/api/routes/applications.py` | Returns live record count and table metadata for QA diagnostics & database management. |
| `DELETE` | `/api/qa/truncate-table/{table_name}` | `truncate_qa_table` | `backend/app/api/routes/applications.py` | Truncates/deletes all records from the selected QA table. |
| `POST` | `/applications` | `create_application` | `backend/app/api/routes/applications.py` | — |
| `GET` | `/applications/stage-metrics` | `get_stage_metrics` | `backend/app/api/routes/applications.py` | — |
| `DELETE` | `/applications/{id}` | `delete_applications` | `backend/app/api/routes/applications.py` | — |
| `PUT` | `/applications/{id}` | `update_applications` | `backend/app/api/routes/applications.py` | — |
| `GET` | `/get-all-applications/{zoneId}` | `get_all_application` | `backend/app/api/routes/applications.py` | — |
| `GET` | `/get-single-applications/{applicationId}` | `get_single_application` | `backend/app/api/routes/applications.py` | — |
| `DELETE` | `/qa/applications/all` | `wipe_all_qa_applications` | `backend/app/api/routes/applications.py` | Wipes all test applications and all linked projection items, aggregator quotes, helpdesk queries, audit logs, and notifications. |
| `DELETE` | `/qa/applications/{application_id}/force` | `force_delete_qa_application` | `backend/app/api/routes/applications.py` | Hard deletes a single test application along with its projections, quotes, tickets, and logs. |
| `GET` | `/qa/tables-summary` | `get_qa_tables_summary` | `backend/app/api/routes/applications.py` | Returns live record count and table metadata for QA diagnostics & database management. |
| `DELETE` | `/qa/truncate-table/{table_name}` | `truncate_qa_table` | `backend/app/api/routes/applications.py` | Truncates/deletes all records from the selected QA table. |
| `GET` | `/api/applications/{applicationId}/audit-trail` | `get_application_audit_trail` | `backend/app/api/routes/audit.py` | Fetch audit trail logs for a specific application sorted chronologically. |
| `GET` | `/api/audit-logs` | `get_all_audit_logs` | `backend/app/api/routes/audit.py` | Query audit logs with optional filters. |
| `POST` | `/api/audit-logs` | `record_audit_log` | `backend/app/api/routes/audit.py` | API endpoint to record an audit log directly from frontend or services. |
| `GET` | `/api/auth/dev-token` | `dev_token_get` | `backend/app/api/routes/auth.py` | — |
| `POST` | `/api/auth/login` | `login_unified` | `backend/app/api/routes/auth.py` | — |
| `GET` | `/api/auth/uat-roles` | `get_uat_roles` | `backend/app/api/routes/auth.py` | Returns configured UAT role profiles from uat_users.json only when UAT/DEV mode is active. |
| `POST` | `/api/dev-login` | `dev_login` | `backend/app/api/routes/auth.py` | — |
| `GET` | `/api/dev-token` | `dev_token_get` | `backend/app/api/routes/auth.py` | — |
| `POST` | `/api/login` | `login_unified` | `backend/app/api/routes/auth.py` | — |
| `POST` | `/api/token` | `login_for_access_token` | `backend/app/api/routes/auth.py` | — |
| `GET` | `/auth/dev-token` | `dev_token_get` | `backend/app/api/routes/auth.py` | — |
| `POST` | `/auth/login` | `login_unified` | `backend/app/api/routes/auth.py` | — |
| `GET` | `/auth/uat-roles` | `get_uat_roles` | `backend/app/api/routes/auth.py` | Returns configured UAT role profiles from uat_users.json only when UAT/DEV mode is active. |
| `POST` | `/dev-login` | `dev_login` | `backend/app/api/routes/auth.py` | — |
| `GET` | `/dev-token` | `dev_token_get` | `backend/app/api/routes/auth.py` | — |
| `POST` | `/ldaplogin` | `login_ldap_legacy` | `backend/app/api/routes/auth.py` | — |
| `GET` | `/secure-data` | `secure_data` | `backend/app/api/routes/auth.py` | — |
| `POST` | `/token` | `login_for_access_token` | `backend/app/api/routes/auth.py` | — |
| `POST` | `/decrypt` | `api_decrypt_data` | `backend/app/api/routes/crypto_routes.py` | Decrypts an AES-256-GCM encrypted ciphertext and validates cryptographic integrity. |
| `GET` | `/demo` | `api_crypto_demo` | `backend/app/api/routes/crypto_routes.py` | Live interactive demonstration of AES-256-GCM encryption, decryption, |
| `POST` | `/encrypt` | `api_encrypt_data` | `backend/app/api/routes/crypto_routes.py` | Encrypts a plaintext string or JSON payload using AES-256-GCM. |
| `GET` | `/api/helpdesk` | `get_all_tickets` | `backend/app/api/routes/helpdesk.py` | — |
| `POST` | `/api/helpdesk` | `create_ticket` | `backend/app/api/routes/helpdesk.py` | — |
| `GET` | `/api/helpdesk/` | `get_all_tickets` | `backend/app/api/routes/helpdesk.py` | — |
| `GET` | `/api/helpdesk/application/{application_id}` | `get_application_queries_summary` | `backend/app/api/routes/helpdesk.py` | Returns query counts, list of tickets, and completion read-only status for a specific application. |
| `GET` | `/api/helpdesk/application/{application_id}/summary` | `get_application_queries_summary` | `backend/app/api/routes/helpdesk.py` | Returns query counts, list of tickets, and completion read-only status for a specific application. |
| `POST` | `/api/helpdesk/create-ticket` | `create_ticket` | `backend/app/api/routes/helpdesk.py` | — |
| `GET` | `/api/helpdesk/get-tickets` | `get_all_tickets` | `backend/app/api/routes/helpdesk.py` | — |
| `DELETE` | `/api/helpdesk/{ticket_id}` | `delete_ticket` | `backend/app/api/routes/helpdesk.py` | — |
| `GET` | `/api/helpdesk/{ticket_id}` | `get_ticket` | `backend/app/api/routes/helpdesk.py` | — |
| `PUT` | `/api/helpdesk/{ticket_id}` | `update_ticket` | `backend/app/api/routes/helpdesk.py` | — |
| `POST` | `/api/helpdesk/{ticket_id}/comment` | `add_ticket_comment` | `backend/app/api/routes/helpdesk.py` | Adds a message / comment / branch revert to an existing ticket, with real-time WebSocket broadcast. |
| `POST` | `/api/helpdesk/{ticket_id}/mark-read` | `mark_ticket_read` | `backend/app/api/routes/helpdesk.py` | Marks a query ticket as viewed/read by the tagged target role and broadcasts |
| `GET` | `/helpdesk` | `get_all_tickets` | `backend/app/api/routes/helpdesk.py` | — |
| `POST` | `/helpdesk` | `create_ticket` | `backend/app/api/routes/helpdesk.py` | — |
| `GET` | `/helpdesk/` | `get_all_tickets` | `backend/app/api/routes/helpdesk.py` | — |
| `GET` | `/helpdesk/application/{application_id}` | `get_application_queries_summary` | `backend/app/api/routes/helpdesk.py` | Returns query counts, list of tickets, and completion read-only status for a specific application. |
| `GET` | `/helpdesk/application/{application_id}/summary` | `get_application_queries_summary` | `backend/app/api/routes/helpdesk.py` | Returns query counts, list of tickets, and completion read-only status for a specific application. |
| `DELETE` | `/helpdesk/{ticket_id}` | `delete_ticket` | `backend/app/api/routes/helpdesk.py` | — |
| `GET` | `/helpdesk/{ticket_id}` | `get_ticket` | `backend/app/api/routes/helpdesk.py` | — |
| `PUT` | `/helpdesk/{ticket_id}` | `update_ticket` | `backend/app/api/routes/helpdesk.py` | — |
| `POST` | `/helpdesk/{ticket_id}/comment` | `add_ticket_comment` | `backend/app/api/routes/helpdesk.py` | Adds a message / comment / branch revert to an existing ticket, with real-time WebSocket broadcast. |
| `POST` | `/helpdesk/{ticket_id}/mark-read` | `mark_ticket_read` | `backend/app/api/routes/helpdesk.py` | Marks a query ticket as viewed/read by the tagged target role and broadcasts |
| `WEBSOCKET` | `/ws/queries/{app_id}` | `websocket_query_endpoint` | `backend/app/api/routes/helpdesk.py` | WebSocket endpoint for real-time application queries, live badges, and discussions. |
| `GET` | `/api/applications/locations/branches` | `get_all_branches` | `backend/app/api/routes/location.py` | — |
| `GET` | `/api/applications/locations/hierarchy` | `get_zone_region_branch_hierarchy` | `backend/app/api/routes/location.py` | — |
| `GET` | `/api/applications/locations/regions` | `get_all_regions` | `backend/app/api/routes/location.py` | — |
| `GET` | `/api/applications/locations/zones` | `get_all_zones` | `backend/app/api/routes/location.py` | — |
| `GET` | `/api/branches` | `get_all_branches` | `backend/app/api/routes/location.py` | — |
| `GET` | `/api/locations/branches` | `get_all_branches` | `backend/app/api/routes/location.py` | — |
| `GET` | `/api/locations/hierarchy` | `get_zone_region_branch_hierarchy` | `backend/app/api/routes/location.py` | — |
| `GET` | `/api/locations/regions` | `get_all_regions` | `backend/app/api/routes/location.py` | — |
| `GET` | `/api/locations/zones` | `get_all_zones` | `backend/app/api/routes/location.py` | — |
| `GET` | `/api/regions` | `get_all_regions` | `backend/app/api/routes/location.py` | — |
| `GET` | `/api/zones` | `get_all_zones` | `backend/app/api/routes/location.py` | — |
| `GET` | `/applications/locations/branches` | `get_all_branches` | `backend/app/api/routes/location.py` | — |
| `GET` | `/applications/locations/hierarchy` | `get_zone_region_branch_hierarchy` | `backend/app/api/routes/location.py` | — |
| `GET` | `/applications/locations/regions` | `get_all_regions` | `backend/app/api/routes/location.py` | — |
| `GET` | `/applications/locations/zones` | `get_all_zones` | `backend/app/api/routes/location.py` | — |
| `GET` | `/branches` | `get_all_branches` | `backend/app/api/routes/location.py` | — |
| `GET` | `/locations/branches` | `get_all_branches` | `backend/app/api/routes/location.py` | — |
| `GET` | `/locations/hierarchy` | `get_zone_region_branch_hierarchy` | `backend/app/api/routes/location.py` | — |
| `GET` | `/locations/regions` | `get_all_regions` | `backend/app/api/routes/location.py` | — |
| `GET` | `/locations/zones` | `get_all_zones` | `backend/app/api/routes/location.py` | — |
| `GET` | `/regions` | `get_all_regions` | `backend/app/api/routes/location.py` | — |
| `GET` | `/zones` | `get_all_zones` | `backend/app/api/routes/location.py` | — |
| `GET` | `/api/application-notifications` | `get_application_notifications` | `backend/app/api/routes/notifications.py` | Returns actionable application event notifications filtered by role and region/branch/zone. |
| `POST` | `/api/application-notifications/mark-all-read` | `mark_all_notifications_read` | `backend/app/api/routes/notifications.py` | Marks all notifications read for the given user role and scope. |
| `PUT` | `/api/application-notifications/{id}/read` | `mark_notification_read` | `backend/app/api/routes/notifications.py` | Marks a single notification as read. |
| `GET` | `/api/get-user-details/{pfId}` | `read_employees` | `backend/app/api/routes/users.py` | — |
| `POST` | `/users/` | `create_user` | `backend/app/api/routes/users.py` | — |
| `GET` | `/` | `serve_index` | `backend/app/main.py` | — |
| `GET` | `/api/email-preview/{mail_type}` | `get_email_template_preview` | `backend/app/main.py` | Browser-renderable preview for each email type: |
| `GET` | `/api/health` | `health_check` | `backend/app/main.py` | — |
| `GET` | `/api/latest-email-preview` | `get_latest_email_preview` | `backend/app/main.py` | — |
| `GET` | `/api/system/alerts/status` | `system_alerts_status` | `backend/app/main.py` | Returns active DB/crash alerting configuration and health watchdog state. |
| `POST` | `/api/system/alerts/test` | `trigger_test_system_alert` | `backend/app/main.py` | Triggers a controlled test alert (`db_down`, `app_crash`, or `db_recovered`) to verify |
| `GET` | `/api/system/db-status` | `system_db_status` | `backend/app/main.py` | — |
| `GET` | `/api/system/email-config` | `get_system_email_config` | `backend/app/main.py` | Returns non-sensitive Bank SMTP relay configuration, 5 sender IDs, and per-flow toggle status. |
| `GET` | `/email-preview/{mail_type}` | `get_email_template_preview` | `backend/app/main.py` | Browser-renderable preview for each email type: |
| `GET` | `/health` | `health_check` | `backend/app/main.py` | — |
| `GET` | `/health/db` | `health_db` | `backend/app/main.py` | — |
| `GET` | `/latest-email-preview` | `get_latest_email_preview` | `backend/app/main.py` | — |
| `GET` | `/{full_path:path}` | `serve_catch_all` | `backend/app/main.py` | — |

### Database Tables & Columns (SQLAlchemy ORM)

#### `VEmployeeAllDetails` (`VEmployeeAllDetailsInDB`)
Defined in `backend/app/model/models.py` (line 438)

| Column | Type | Attributes |
| --- | --- | --- |
| `Name` | `String` | — |
| `EmployeeId` | `Integer` | primary_key=True |
| `Branch_Name` | `String` | — |
| `LocationType` | `String` | — |
| `Locationid` | `Integer` | — |
| `RegionId` | `Integer` | — |
| `Region_Name` | `String` | — |
| `ZoneId` | `Integer` | — |
| `Zone_Name` | `String` | — |
| `email_addr` | `String` | — |
| `phone` | `String` | — |
| `deptDescription` | `String` | — |
| `Designation` | `String` | — |
| `GRADE` | `String` | — |
| `Active` | `String` | — |
| `deptCd` | `String` | — |

#### `aggregator_audit_logs` (`AggregatorAuditLogInDB`)
Defined in `backend/app/model/models.py` (line 486)

| Column | Type | Attributes |
| --- | --- | --- |
| `id` | `Integer` | primary_key=True |
| `aggregatorId` | `Integer` | nullable=True |
| `aggregatorName` | `String(255)` | nullable=True |
| `action` | `String(255)` | nullable=False |
| `performedBy` | `String(255)` | nullable=True |
| `userRole` | `String(50)` | nullable=True |
| `details` | `String(2000)` | nullable=True |
| `ipAddress` | `String(255)` | nullable=True |
| `createdAt` | `DateTime(timezone=True)` | — |

#### `app_notifications` (`NotificationInDB`)
Defined in `backend/app/model/models.py` (line 470)

| Column | Type | Attributes |
| --- | --- | --- |
| `id` | `Integer` | primary_key=True |
| `applicationId` | `Integer` | nullable=True |
| `title` | `String(255)` | nullable=False |
| `message` | `String(1020)` | nullable=False |
| `type` | `String(50)` | default='info' |
| `stage` | `String(100)` | nullable=True |
| `targetRole` | `String(50)` | nullable=True |
| `targetUserId` | `String(255)` | nullable=True |
| `branchName` | `String(255)` | nullable=True |
| `regionName` | `String(255)` | nullable=True |
| `zoneName` | `String(255)` | nullable=True |
| `isRead` | `Boolean` | default=False |
| `createdAt` | `DateTime(timezone=True)` | — |

#### `application_audit_logs` (`ApplicationAuditLogInDB`)
Defined in `backend/app/model/models.py` (line 458)

| Column | Type | Attributes |
| --- | --- | --- |
| `id` | `Integer` | primary_key=True |
| `applicationId` | `Integer` | nullable=True |
| `action` | `String(255)` | nullable=False |
| `stage` | `String(255)` | nullable=True |
| `performedBy` | `String(255)` | nullable=True |
| `userRole` | `String(255)` | nullable=True |
| `details` | `String(2000)` | nullable=True |
| `ipAddress` | `String(255)` | nullable=True |
| `createdAt` | `DateTime(timezone=True)` | — |

#### `applications` (`ApplicationsInDB`)
Defined in `backend/app/model/models.py` (line 119)

| Column | Type | Attributes |
| --- | --- | --- |
| `applicationId` | `Integer` | primary_key=True |
| `userType` | `String(1020)` | nullable=True |
| `customerName` | `String(1020)` | nullable=True |
| `accountNo` | `BigInteger` | nullable=True |
| `averageBalance` | `BigInteger` | nullable=True |
| `email` | `String(1020)` | nullable=True |
| `mobileNo` | `BigInteger` | nullable=True |
| `address` | `String(1020)` | nullable=True |
| `integrateWith` | `String(1020)` | nullable=True |
| `category` | `String(1020)` | nullable=True |
| `businessCategory` | `String(255)` | nullable=True |
| `customerAcceptanceRequired` | `Boolean` | default=True, nullable=True |
| `poMailStatus` | `String(50)` | default='PENDING', nullable=True |
| `poMailSentAt` | `DateTime(timezone=True)` | nullable=True |
| `poMailRecipient` | `String(255)` | nullable=True |
| `rejectedBy` | `String(255)` | nullable=True |
| `rejectedRole` | `String(50)` | nullable=True |
| `rejectedDate` | `DateTime(timezone=True)` | nullable=True |
| `avgTransactionYearly` | `BigInteger` | nullable=True |
| `avgTransactionSize` | `BigInteger` | nullable=True |
| `accountBalanceToday` | `BigInteger` | nullable=True |
| `customerApplicationFile` | `Integer` | nullable=True |
| `status` | `String(1020)` | nullable=True |
| `rhRecommendationFile` | `Integer` | nullable=True |
| `rhRecommendationType` | `String(100)` | nullable=True |
| `rhRecommendationRemarks` | `String(1020)` | nullable=True |
| `zhRecommendationFile` | `Integer` | nullable=True |
| `zhRecommendationType` | `String(100)` | nullable=True |
| `zhRecommendationRemarks` | `String(1020)` | nullable=True |
| `brRecommendationFile` | `Integer` | nullable=True |
| `brRecommendationType` | `String(100)` | nullable=True |
| `brRecommendationRemarks` | `String(1020)` | nullable=True |
| `customerAcceptanceFile` | `Integer` | nullable=True |
| `kycFile` | `Integer` | nullable=True |
| `kycDocumentType` | `String(1020)` | nullable=True |
| `projection` | `String(1020)` | nullable=True |
| `isApplicationSubmittedBR` | `Boolean` | nullable=True |
| `isReviewByRO` | `Boolean` | nullable=True |
| `isReviewByZO` | `Boolean` | nullable=True |
| `isReviewByCO` | `Boolean` | nullable=True |
| `isProjectionAdded` | `Boolean` | nullable=True |
| `isAggregatorAdded` | `Boolean` | nullable=True |
| `isQuoteAddedPA` | `Boolean` | nullable=True |
| `isQuoteReviewCO` | `Boolean` | nullable=True |
| `isMarkUpAddedCO` | `Boolean` | nullable=True |
| `isQuoteAcceptRO` | `Boolean` | nullable=True |
| `isQuoteAcceptReviewByCO` | `Boolean` | nullable=True |
| `isFinalApproved` | `Boolean` | nullable=True |
| `isDeleted` | `Boolean` | nullable=True |
| `totalAnnualTransaction` | `BigInteger` | nullable=True |
| `totalBankCollection` | `BigInteger` | nullable=True |
| `aggregateDepositAmt` | `BigInteger` | nullable=True |
| `finalizedAggregatorId` | `Integer` | nullable=True |
| `finalizedAggregatorName` | `String(1020)` | nullable=True |
| `purchaseOrderId` | `Integer` | nullable=True |
| `createdByBRId` | `String(1020)` | nullable=True |
| `approvedByROId` | `String(1020)` | nullable=True |
| `approvedByZOId` | `String(1020)` | nullable=True |
| `approvedByCOId` | `String(1020)` | nullable=True |
| `approvedByQuoteId` | `String(1020)` | nullable=True |
| `selectedAggregatorId` | `Integer` | nullable=True |
| `selectedAggregatorName` | `String(1020)` | nullable=True |
| `reasonOfRejection` | `String(1020)` | nullable=True |
| `regionId` | `Integer` | nullable=True |
| `branchId` | `Integer` | nullable=True |
| `zoneId` | `Integer` | nullable=True |
| `createdAt` | `DateTime(timezone=True)` | — |
| `rccMailId` | `String(1020)` | nullable=True |
| `rccMobileNo` | `BigInteger` | nullable=True |
| `rccContactPersonName` | `String(1020)` | nullable=True |
| `authorisedPersonName` | `String(1020)` | nullable=True |
| `authorisedPersonDesignation` | `String(1020)` | nullable=True |
| `branchName` | `String(1020)` | nullable=True |
| `regionName` | `String(1020)` | nullable=True |
| `zoneName` | `String(1020)` | nullable=True |
| `currentQuoteVersion` | `Integer` | default=1 |
| `isNegotiationRequested` | `Boolean` | default=False |
| `negotiationRemarks` | `String(1020)` | nullable=True |
| `negotiationRequestedBy` | `String(255)` | nullable=True |
| `negotiationRequestedDate` | `DateTime(timezone=True)` | nullable=True |
| `approvedByRODate` | `DateTime(timezone=True)` | nullable=True |
| `approvedByCODate` | `DateTime(timezone=True)` | nullable=True |
| `quoteAddedPADate` | `DateTime(timezone=True)` | nullable=True |
| `quoteReviewCODate` | `DateTime(timezone=True)` | nullable=True |
| `quoteAcceptRODate` | `DateTime(timezone=True)` | nullable=True |
| `finalApprovedDate` | `DateTime(timezone=True)` | nullable=True |

#### `employees` (`EmployeeInDB`)
Defined in `backend/app/model/models.py` (line 291)

| Column | Type | Attributes |
| --- | --- | --- |
| `id` | `Integer` | primary_key=True |
| `name` | `String(255)` | nullable=False |
| `email` | `String(255)` | nullable=True |
| `phone` | `String(50)` | nullable=True |
| `designation` | `String(255)` | nullable=True |
| `grade` | `String(50)` | nullable=True |
| `department` | `String(255)` | nullable=True |
| `dept_cd` | `String(50)` | nullable=True |
| `location_type` | `String(20)` | default='BO', nullable=False |
| `branch_id` | `Integer` | nullable=True |
| `branch_name` | `String(255)` | nullable=True |
| `region_id` | `Integer` | nullable=True |
| `region_name` | `String(255)` | nullable=True |
| `zone_id` | `Integer` | nullable=True |
| `zone_name` | `String(255)` | nullable=True |
| `is_active` | `String(5)` | default='Y', nullable=False |
| `password_hash` | `String(255)` | nullable=True |

#### `files` (`FileStoreInDB`)
Defined in `backend/app/model/models.py` (line 234)

| Column | Type | Attributes |
| --- | --- | --- |
| `fileId` | `Integer` | primary_key=True |
| `filename` | `String(256)` | — |
| `content_type` | `String(128)` | — |
| `uploaded_at` | `DateTime` | default=datetime.now |
| `file_contents` | `LargeBinary` | — |
| `file_size` | `Integer` | — |

#### `helpdesk` (`HelpDesk`)
Defined in `backend/app/model/models.py` (line 243)

| Column | Type | Attributes |
| --- | --- | --- |
| `id` | `Integer` | primary_key=True |
| `ticketName` | `String(150)` | — |
| `customerName` | `String(150)` | nullable=True |
| `branchName` | `String(150)` | nullable=True |
| `zoneName` | `String(150)` | nullable=True |
| `regionName` | `String(150)` | nullable=True |
| `accountNo` | `BigInteger` | nullable=True |
| `customerEmail` | `String(150)` | nullable=True |
| `customerMobileNo` | `BigInteger` | nullable=True |
| `description` | `Text` | nullable=True |
| `priority` | `String(50)` | nullable=True |
| `status` | `String(50)` | nullable=True |
| `createdAt` | `DateTime` | — |
| `updatedAt` | `DateTime` | — |
| `applicationNo` | `Integer` | nullable=True |
| `chats` | `Text` | nullable=True |
| `remark` | `Text` | nullable=True |
| `attachmentUrl` | `String(512)` | nullable=True |
| `attachmentName` | `String(256)` | nullable=True |
| `attachments` | `Text` | nullable=True |
| `changedFields` | `Text` | nullable=True |
| `targetOffice` | `String(50)` | default='BO', nullable=True |
| `queryType` | `String(100)` | default='APPLICATION_QUERY', nullable=True |
| `raisedById` | `String(100)` | nullable=True |
| `raisedByUsername` | `String(100)` | nullable=True |
| `raisedByName` | `String(255)` | nullable=True |
| `raisedByRole` | `String(50)` | nullable=True |
| `raisedByDesignation` | `String(255)` | nullable=True |
| `raisedByDepartment` | `String(255)` | nullable=True |
| `raisedByOffice` | `String(255)` | nullable=True |
| `raisedByEmail` | `String(255)` | nullable=True |
| `raisedByPhone` | `String(50)` | nullable=True |
| `lastReplyById` | `String(100)` | nullable=True |
| `lastReplyByUsername` | `String(100)` | nullable=True |
| `lastReplyByName` | `String(255)` | nullable=True |
| `lastReplyByRole` | `String(50)` | nullable=True |
| `lastReplyAt` | `DateTime` | nullable=True |
| `pendingForRole` | `String(50)` | nullable=True |
| `isReadByTarget` | `Boolean` | default=False, nullable=True |
| `readByUserId` | `String(100)` | nullable=True |
| `readByName` | `String(255)` | nullable=True |
| `readAt` | `DateTime` | nullable=True |

#### `manage_aggregators` (`ManageAggregatorInDB`)
Defined in `backend/app/model/models.py` (line 42)

| Column | Type | Attributes |
| --- | --- | --- |
| `aggregatorId` | `Integer` | primary_key=True |
| `aggregatorName` | `String(255)` | — |
| `contactPersonName` | `String(255)` | — |
| `email` | `String(255)` | — |
| `mobileNo` | `BigInteger` | — |
| `location` | `String(255)` | — |
| `services` | `String(255)` | — |
| `alternateEmail` | `String(255)` | nullable=True |
| `status` | `String(50)` | default='active', nullable=True |
| `isDeleted` | `Boolean` | default=False |
| `hashedPassword` | `String(255)` | nullable=True |
| `mustResetPassword` | `Boolean` | default=True, nullable=True |
| `failedLoginAttempts` | `Integer` | default=0, nullable=True |
| `lockedUntil` | `DateTime(timezone=True)` | nullable=True |
| `lastLoginAt` | `DateTime(timezone=True)` | nullable=True |
| `lastLoginIp` | `String(255)` | nullable=True |
| `createdAt` | `DateTime(timezone=True)` | nullable=True |

#### `payment_aggregators` (`PaymentAggregatorInDB`)
Defined in `backend/app/model/models.py` (line 20)

| Column | Type | Attributes |
| --- | --- | --- |
| `id` | `Integer` | primary_key=True |
| `aggregatorId` | `Integer` | — |
| `aggregatorName` | `String(255)` | — |
| `createdAt` | `String(255)` | — |
| `endDate` | `String(255)` | — |
| `isDeleted` | `Boolean` | default=False |
| `applicationId` | `Integer` | — |
| `totalEstimatedTransactions` | `Float` | — |
| `totalAggregateAmount` | `Float` | — |
| `totalGrossAmount` | `Float` | — |
| `totalVendorShare` | `Float` | — |
| `totalExpectedRevenue` | `Float` | — |
| `status` | `String(255)` | — |
| `quoteStatus` | `String(255)` | — |
| `sumOfRate` | `Float` | nullable=True |
| `email` | `String(255)` | nullable=True |
| `avgTransactionYearly` | `Float` | nullable=True |
| `avgTransactionSize` | `Float` | nullable=True |
| `category` | `String(255)` | nullable=True |

#### `projection_details` (`ProjectionDetailsInDB`)
Defined in `backend/app/model/models.py` (line 208)

| Column | Type | Attributes |
| --- | --- | --- |
| `id` | `Integer` | primary_key=True |
| `transactionCount` | `String(255)` | nullable=True |
| `transactionValue` | `String(255)` | nullable=True |
| `transactionType` | `String(255)` | nullable=True |
| `transactionTypePercent` | `String(255)` | nullable=True |
| `isIB` | `Boolean` | nullable=True |
| `estimatedTransactions` | `Float` | nullable=True |
| `aggregateAmount` | `Float` | nullable=True |
| `rate` | `Float` | nullable=True |
| `unit` | `String(255)` | nullable=True |
| `chargesProposed` | `Float` | nullable=True |
| `grossAmount` | `Float` | nullable=True |
| `vendorShare` | `Float` | nullable=True |
| `expectedRevenue` | `Float` | nullable=True |
| `isDeleted` | `Boolean` | nullable=True |
| `applicationId` | `Integer` | nullable=True |
| `aggregatorId` | `Integer` | nullable=True |
| `order` | `Integer` | nullable=True |
| `allow` | `Boolean` | nullable=True |
| `bankUnit` | `String(255)` | nullable=True |
| `quoteVersion` | `Integer` | default=1 |
| `revisionRemarks` | `String(1020)` | nullable=True |
| `createdAt` | `DateTime(timezone=True)` | — |

#### `users` (`User`)
Defined in `backend/app/model/models.py` (line 6)

| Column | Type | Attributes |
| --- | --- | --- |
| `id` | `Integer` | primary_key=True |
| `username` | `String(255)` | unique=True |
| `hashed_password` | `String(255)` | nullable=True |

---

## 6. Detailed Per-File Code Reference (All 260 Files)

Every source file's metadata, tier classification, docstring/overview, imports, exports, classes, methods, functions, endpoints, and DB columns are consolidated below.

### 6.1 Project Root Files (4 files)

#### `ARCHITECTURE_3_TIER_DEV.md`

| Property | Value |
| --- | --- |
| **Source File** | [ARCHITECTURE_3_TIER_DEV.md](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/ARCHITECTURE_3_TIER_DEV.md) |
| **Repository Path** | `ARCHITECTURE_3_TIER_DEV.md` |
| **Architecture Tier** | Project Root / Documentation |
| **Language / Type** | Markdown |
| **Lines** | 78 |
| **Size** | 3,824 bytes |

##### Overview

3-Tier Development Architecture — PAPG Portal

##### Headings

- # 3-Tier Development Architecture — PAPG Portal
- ## Architecture Overview
- ## Tier Breakdown
- ### Tier 1 — Presentation Tier (`frontend/`)
- ### Tier 2 — Application / Business Logic Tier (`backend/app/api/`, `backend/app/middleware/`, `backend/app/services/`)
- ### Tier 3 — Data Access / Persistence Tier (`backend/app/repository/`, `backend/app/model/`, `backend/app/database/`)
- ## Starting the 3-Tier Development Stack

---

#### `AUDIT_REPORT_CBI_PAPG.md`

| Property | Value |
| --- | --- |
| **Source File** | [AUDIT_REPORT_CBI_PAPG.md](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/AUDIT_REPORT_CBI_PAPG.md) |
| **Repository Path** | `AUDIT_REPORT_CBI_PAPG.md` |
| **Architecture Tier** | Project Root / Documentation |
| **Language / Type** | Markdown |
| **Lines** | 164 |
| **Size** | 9,943 bytes |

##### Overview

STATUTORY INFORMATION SECURITY & REGULATORY COMPLIANCE AUDIT REPORT

##### Headings

- # STATUTORY INFORMATION SECURITY & REGULATORY COMPLIANCE AUDIT REPORT
- ## 1. Executive Summary & Audit Scorecard
- ## 2. Detailed Technical Audit Findings
- ### A. Cryptographic & Data Protection Engine (AES-256-GCM)
- ### B. RBI Master Direction on Cyber Security & PII Privacy Controls
- ### C. Banking HTTP Security Headers & Traffic Hardening
- ### D. Infrastructure & Database Schema Integrity
- ## 3. Automated Test Verification Log
- ## 4. Auditor Certification

---

#### `SOP_PAYMENT_AGGREGATOR_WORKFLOW.md`

| Property | Value |
| --- | --- |
| **Source File** | [SOP_PAYMENT_AGGREGATOR_WORKFLOW.md](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/SOP_PAYMENT_AGGREGATOR_WORKFLOW.md) |
| **Repository Path** | `SOP_PAYMENT_AGGREGATOR_WORKFLOW.md` |
| **Architecture Tier** | Project Root / Documentation |
| **Language / Type** | Markdown |
| **Lines** | 336 |
| **Size** | 19,328 bytes |

##### Overview

Central Bank of India — Payment Aggregator Request Automation Portal (PAPG)

##### Headings

- # Central Bank of India — Payment Aggregator Request Automation Portal (PAPG)
- ## Standard Operating Procedure (SOP) & Complete Workflow Manual
- ## Table of Contents
- ## 1. Executive Summary & Regulatory Framework
- ### Key Objectives:
- ## 2. End-to-End Visual Workflow Swimlanes
- ## 3. Role-Based Access Control (RBAC) & Authority Matrix
- ## 4. Step-by-Step SOP — All Pages & Operational Modules
- ### 4.1 Authentication & Admin Role Switcher
- #### Production Mode vs Development Mode Behavior:
- ### 4.2 Central Dashboard & Application Flow Table
- #### Table Layout & UI Enhancements:
- ### 4.3 Multi-Step Application Workflow Engine (Steps 1–5)
- #### Step 1: Projection & Volume Estimation (BO/CO)
- #### Step 2: Aggregator Selection & RFP Dispatch (CO)
- #### Step 3: Commercial Quote Evaluation & Cost-Benefit Analysis (CBA) Matrix (CO)
- #### Step 4: Quotation Preview & Merchant Acceptance (RO/CO)
- #### Step 5: Purchase Order (PO) Details & Sanction Letter Generation (CO)
- ### 4.4 All Applications Repository & Multi-Criteria Filtering
- ### 4.5 Manage Aggregator Master Registry (CO Only)
- ### 4.6 Payment Aggregators Analytics & SLA Dashboard
- ### 4.7 Help Desk & Support Ticketing System
- ### 4.8 Standard Annexures & Policy Repository
- ### 4.9 Test Flow Simulation Sandbox
- ### 4.10 Error Handling & System Recovery Protocols
- ## 5. Document Generation Specifications (Sanction Letter & PO)
- ### Official Sanction Letter Format (.docx)
- ## 6. Exception Handling, Rejections & Audit Trail Governance
- ### Rejection Workflows
- ### Audit Trail Logging

---

#### `SOP_WORKFLOW_DIAGRAMS.md`

| Property | Value |
| --- | --- |
| **Source File** | [SOP_WORKFLOW_DIAGRAMS.md](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/SOP_WORKFLOW_DIAGRAMS.md) |
| **Repository Path** | `SOP_WORKFLOW_DIAGRAMS.md` |
| **Architecture Tier** | Project Root / Documentation |
| **Language / Type** | Markdown |
| **Lines** | 191 |
| **Size** | 7,171 bytes |

##### Overview

Central Bank of India — PAPG Workflow Diagrams & Visual Architecture Repository

##### Headings

- # Central Bank of India — PAPG Workflow Diagrams & Visual Architecture Repository
- ## 1. Master Multi-Role Swimlane Workflow Diagram
- ## 2. Application State Machine Lifecycle Diagram
- ## 3. Cost-Benefit Analysis (CBA) Matrix Decision Flowchart
- ## 4. Sanction Letter & Document Generation Flow
- ## 5. System Route & Module Architecture

---

### 6.2 Backend (`backend/`) (53 files)

#### `backend/.env.example`

| Property | Value |
| --- | --- |
| **Source File** | [.env.example](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/.env.example) |
| **Repository Path** | `backend/.env.example` |
| **Architecture Tier** | Backend Tooling / Scripts |
| **Language / Type** | Environment Template |
| **Lines** | 70 |
| **Size** | 2,848 bytes |

##### Environment Variable Keys (Template Only)

- `DEV_MODE`
- `ORACLE_CONNECTION_STRING`
- `SQL_LITE_CONNECTION_STRING`
- `MSSQL_CONNECTION_STRING`
- `LDAP_SERVER`
- `LDAP_BASE_DN`
- `CENTRAL_OFFICE_DEPARTMENT_CODE`
- `ADMIN_USERS`
- `ENABLE_MAIL`
- `EMAIL_ENABLED`
- `SMTP_HOST`
- `SMTP_FALLBACK_HOST`
- `SMTP_PORT`
- `SMTP_USE_TLS`
- `SMTP_TLS_VERIFY`
- `SMTP_TIMEOUT`
- `SMTP_FROM_EMAIL`
- `SMTP_FROM_NAME`
- `MAIL_ONBOARDING_FROM_EMAIL`
- `MAIL_ONBOARDING_FROM_NAME`
- `MAIL_RFQ_FROM_EMAIL`
- `MAIL_RFQ_FROM_NAME`
- `MAIL_OUTCOME_FROM_EMAIL`
- `MAIL_OUTCOME_FROM_NAME`
- `MAIL_ALERT_FROM_EMAIL`
- `MAIL_ALERT_FROM_NAME`
- `ENABLE_AGGREGATOR_ONBOARDING_MAIL`
- `ENABLE_AGGREGATOR_RESET_CREDENTIALS_MAIL`
- `ENABLE_AGGREGATOR_PASSWORD_CHANGED_MAIL`
- `ENABLE_RFQ_MAIL`
- `ENABLE_RFQ_RESEND_MAIL`
- `ENABLE_QUOTE_SUBMITTED_ACK_MAIL`
- `ENABLE_QUOTE_ACCEPTED_MAIL`
- `ENABLE_QUOTE_REJECTED_MAIL`
- `DEV_EMAIL_OVERRIDE`
- `DEV_TEST_EMAIL`
- `PORTAL_BASE_URL`
- `AGGREGATOR_PORTAL_URL`
- `ENCRYPTION_KEY`
- `DATA_ENCRYPTION_ENABLED`
- `E2E_PAYLOAD_ENCRYPTION_FORCE`
- `SYSTEM_ALERTS_ENABLED`
- `ENABLE_SYSTEM_DOWN_ALERT_MAIL`
- `ALERT_SEND_RECOVERY_EMAIL`
- `ALERT_RECIPIENT_EMAILS`
- `ALERT_CC_EMAILS`

---

#### `backend/app/api/deps/dependencies.py`

| Property | Value |
| --- | --- |
| **Source File** | [dependencies.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/api/deps/dependencies.py) |
| **Repository Path** | `backend/app/api/deps/dependencies.py` |
| **Architecture Tier** | Tier 2 — API Controller & Middleware Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 342 |
| **Size** | 12,910 bytes |

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `_record_db_failure` | `` | L26–28 | — |
| `_acquire_employee_session` | `session_factory` | L31–45 | Attempt to open an employee directory session and verify connectivity before yielding. |
| `get_employee_db` | `` | L48–82 | Yields a database session configured for Employee Directory queries. |
| `get_db` | `` | L89–127 | Yields a primary SQLAlchemy session (Oracle or SQLite in DEV). |
| `authenticate_user` | `credentials` | L130–133 | — |
| `_resolve_effective_role` | `user, override_role` | L136–156 | Resolve canonical portal role matching auth_service and users routes. |
| `_build_user_principal` | `user, override_role` | L159–209 | Build a session-independent user snapshot for caching and route dependencies. |
| `async get_current_user` | `token, db` | L212–303 | — |
| `is_admin_user` | `user` | L309–321 | Checks if a user is in the configured ADMIN_USERS list or has CO/ADMIN role. |
| `verify_write_permission` | `current_user` | L324–331 | — |
| `verify_admin_permission` | `current_user` | L334–342 | Ensures only configured Admin users or Central Office administrators can perform administrative mutations. |

##### Imports

- `time`
- `from typing import Any, Dict, Optional`
- `from fastapi import Depends, HTTPException, status`
- `from fastapi.security import HTTPBasicCredentials`
- `from sqlalchemy.orm import Session`
- `from sqlalchemy import text`
- `from jose import JWTError, jwt`
- `from app.database.engine import SessionLocal, MySQLSessionLocal, MSSQLSessionLocal`
- `from app.model.models import EmployeeInDB, VEmployeeAllDetailsInDB`
- `from app.repository.employee_repo import EmployeeRepository`
- `from app.schemas.schemas import TokenData`
- `from app.core.security import oauth2_scheme, ALGORITHM, public_key, security`
- `from app.core import config`
- `from app.services.auth_service import ldap_authenticate`

---

#### `backend/app/api/routes/aggregator_portal.py`

| Property | Value |
| --- | --- |
| **Source File** | [aggregator_portal.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/api/routes/aggregator_portal.py) |
| **Repository Path** | `backend/app/api/routes/aggregator_portal.py` |
| **Architecture Tier** | Tier 2 — API Controller & Middleware Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 674 |
| **Size** | 25,988 bytes |

##### API / WebSocket Endpoints

| Method | Path | Handler | Line | Description |
| --- | --- | --- | ---: | --- |
| `GET` | `/auth/captcha` | `get_captcha_challenge` | 110 | Generates a visual SVG CAPTCHA challenge for bank-grade login. |
| `POST` | `/auth/login` | `aggregator_login` | 116 | Bank-grade login for Aggregators with CAPTCHA validation, |
| `POST` | `/auth/reset-password` | `reset_aggregator_password` | 248 | Enforces mandatory password reset for first login. |
| `GET` | `/auth/me` | `get_aggregator_profile` | 323 | Returns authenticated aggregator profile & account details. |
| `GET` | `/rfqs` | `list_assigned_rfqs` | 347 | Returns list of all RFQs assigned to this aggregator from payment_aggregators + applications. |
| `GET` | `/rfqs/{applicationId}` | `get_rfq_details` | 406 | Returns the complete RFQ details matching EXACTLY the Central Bank of India |
| `POST` | `/rfqs/{applicationId}/quote` | `submit_quote` | 530 | Submits quotation rates for an RFQ application. |

##### Classes

- **`AggregatorLoginRequest(BaseModel)`** (lines 80–84): —
- **`PasswordResetRequest(BaseModel)`** (lines 86–88): —
- **`QuoteProjectionItem(BaseModel)`** (lines 90–97): —
- **`SubmitQuoteRequest(BaseModel)`** (lines 99–102): —

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `get_current_aggregator` | `authorization, db` | L37–75 | — |
| `get_captcha_challenge` | `` | L110–112 | Generates a visual SVG CAPTCHA challenge for bank-grade login. |
| `aggregator_login` | `payload, request, db` | L116–244 | Bank-grade login for Aggregators with CAPTCHA validation, |
| `reset_aggregator_password` | `payload, background_tasks, request, current_aggregator, db` | L248–319 | Enforces mandatory password reset for first login. |
| `get_aggregator_profile` | `current_aggregator` | L323–339 | Returns authenticated aggregator profile & account details. |
| `list_assigned_rfqs` | `current_aggregator, db` | L347–402 | Returns list of all RFQs assigned to this aggregator from payment_aggregators + applications. |
| `get_rfq_details` | `applicationId, current_aggregator, db` | L406–526 | Returns the complete RFQ details matching EXACTLY the Central Bank of India |
| `submit_quote` | `applicationId, payload, background_tasks, current_aggregator, db` | L530–674 | Submits quotation rates for an RFQ application. |

##### Imports

- `logging`
- `from datetime import datetime, timezone, timedelta`
- `from typing import Optional, List, Dict, Any`
- `from fastapi import APIRouter, Depends, HTTPException, status, Request, Header, BackgroundTasks`
- `from fastapi.responses import JSONResponse`
- `from pydantic import BaseModel, EmailStr`
- `from sqlalchemy.orm import Session`
- `from sqlalchemy import and_, or_`
- `from app.api.deps.dependencies import get_db`
- `from app.model.models import ManageAggregatorInDB, PaymentAggregatorInDB, ApplicationsInDB, ProjectionDetailsInDB, ApplicationAuditLogInDB, AggregatorAuditLogInDB`
- `from app.api.routes.aggregators import log_aggregator_audit`
- `from app.core.aggregator_security import generate_captcha, verify_captcha, verify_password, hash_password, validate_password_strength, create_aggregator_access_token, decode_aggregator_token`
- `from app.core import config`
- `from app.services.email_service import EmailService, snapshot_application`
- `from app.api.routes.notifications import create_notification`

---

#### `backend/app/api/routes/aggregators.py`

| Property | Value |
| --- | --- |
| **Source File** | [aggregators.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/api/routes/aggregators.py) |
| **Repository Path** | `backend/app/api/routes/aggregators.py` |
| **Architecture Tier** | Tier 2 — API Controller & Middleware Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 910 |
| **Size** | 44,082 bytes |

##### API / WebSocket Endpoints

| Method | Path | Handler | Line | Description |
| --- | --- | --- | ---: | --- |
| `GET` | `/api/manage-aggregator/audit-logs` | `get_all_aggregator_audit_logs` | 71 | Query aggregator audit trail logs with optional filters. |
| `GET` | `/api/manage-aggregator/{aggregatorId}/audit-logs` | `get_specific_aggregator_audit_logs` | 88 | Fetch complete audit history for a specific payment aggregator partner. |
| `POST` | `/api/manage-aggregator` | `create_manageAggregator` | 121 | — |
| `POST` | `/manage-aggregator` | `create_manageAggregator` | 121 | — |
| `POST` | `/api/manage-aggregator/{aggregatorId}/reset-credentials` | `reset_aggregator_credentials` | 203 | — |
| `POST` | `/manage-aggregator/{aggregatorId}/reset-credentials` | `reset_aggregator_credentials` | 203 | — |
| `GET` | `/api/single-manage-aggregator/{manageAggregatorId}` | `get_single_manageAggregator` | 310 | — |
| `GET` | `/single-manage-aggregator/{manageAggregatorId}` | `get_single_manageAggregator` | 310 | — |
| `GET` | `/api/all-manage-aggregator` | `get_all_manageAggregator` | 321 | — |
| `GET` | `/all-manage-aggregator` | `get_all_manageAggregator` | 321 | — |
| `DELETE` | `/api/manage-aggregator/{id}` | `delete_manageAggregator` | 328 | — |
| `DELETE` | `/manage-aggregator/{id}` | `delete_manageAggregator` | 328 | — |
| `PUT` | `/api/manage-aggregator/{id}` | `update_manageAggregator` | 356 | — |
| `PUT` | `/manage-aggregator/{id}` | `update_manageAggregator` | 356 | — |
| `POST` | `/api/applications/payment-aggregators` | `create_paymentAggregator` | 405 | — |
| `GET` | `/api/all-payment-aggregator/{applicationId}` | `get_all_paymentAggregator` | 617 | — |
| `GET` | `/all-payment-aggregator/{applicationId}` | `get_all_paymentAggregator` | 617 | — |
| `GET` | `/api/single-payment-aggregator/{paymentAggregatorId}` | `get_single_paymentAggregator` | 733 | — |
| `DELETE` | `/api/payment-aggregator/{id}` | `delete_paymentAggregator` | 739 | — |
| `PUT` | `/api/payment-aggregator/application/{applicationId}/aggregator/{aggregatorId}` | `update_paymentAggregator` | 755 | — |
| `POST` | `/api/test-email` | `test_email_dispatch` | 812 | — |

##### Classes

- **`TestEmailRequest(BaseModel)`** (lines 803–809): —

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `log_aggregator_audit` | `db, action, aggregatorId, aggregatorName, performedBy, userRole` | L36–65 | Centrally records an immutable audit log entry for Payment Aggregator events. |
| `get_all_aggregator_audit_logs` | `aggregatorId, action, limit, db, current_user` | L71–84 | Query aggregator audit trail logs with optional filters. |
| `get_specific_aggregator_audit_logs` | `aggregatorId, db, current_user` | L88–96 | Fetch complete audit history for a specific payment aggregator partner. |
| `serialize_aggregator` | `agg, is_admin` | L99–114 | Serializes aggregator model with plain unmasked contact information. |
| `create_manageAggregator` | `manageAggregator, background_tasks, db, current_user` | L121–198 | — |
| `reset_aggregator_credentials` | `aggregatorId, db, current_user` | L203–306 | — |
| `get_single_manageAggregator` | `manageAggregatorId, db, current_user` | L310–317 | — |
| `get_all_manageAggregator` | `db, current_user` | L321–324 | — |
| `delete_manageAggregator` | `id, db, current_user` | L328–352 | — |
| `update_manageAggregator` | `id, new_manageAggregator, db, current_user` | L356–400 | — |
| `create_paymentAggregator` | `paymentAggregatorsList, background_tasks, db, current_user` | L405–613 | — |
| `get_all_paymentAggregator` | `applicationId, db, current_user` | L617–730 | — |
| `get_single_paymentAggregator` | `paymentAggregatorId, db, current_user` | L733–736 | — |
| `delete_paymentAggregator` | `id, db, current_user` | L739–752 | — |
| `update_paymentAggregator` | `applicationId, aggregatorId, new_PaymentAggregator, db, current_user` | L755–794 | — |
| `test_email_dispatch` | `payload, db, current_user` | L812–908 | — |

##### Imports

- `logging`
- `from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks`
- `from fastapi.responses import JSONResponse`
- `from sqlalchemy.orm import Session`
- `from sqlalchemy import and_`
- `from typing import List, Optional, Any`
- `from datetime import datetime, timezone`
- `from app.api.deps.dependencies import get_db, get_current_user, verify_write_permission, verify_admin_permission, is_admin_user`
- `from app.model.models import ManageAggregatorInDB, PaymentAggregatorInDB, ApplicationsInDB, ProjectionDetailsInDB, ApplicationAuditLogInDB, AggregatorAuditLogInDB, User`
- `from app.schemas.schemas import ManageAggregator, ManageAggregatorUpdate, PaymentAggregator, PaymentAggregatorUpdate, AggregatorAuditLogResponse`
- `from app.core import config`
- `from app.services.email_service import EmailService, snapshot_application, snapshot_projections`
- `from app.api.routes.notifications import create_notification`
- `from app.core.aggregator_security import generate_strong_password, hash_password`
- `from app.utils.helpers import get_user_identifier, normalize_mobile_no`
- `from types import SimpleNamespace`
- `from pydantic import BaseModel`
- `from app.services.email_templates import render_email_preview_by_type, render_quote_request_email`

---

#### `backend/app/api/routes/annexures.py`

| Property | Value |
| --- | --- |
| **Source File** | [annexures.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/api/routes/annexures.py) |
| **Repository Path** | `backend/app/api/routes/annexures.py` |
| **Architecture Tier** | Tier 2 — API Controller & Middleware Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 465 |
| **Size** | 16,147 bytes |

##### Overview

Central Bank of India - Payment Aggregator Portal

##### Module Docstring

```text
Central Bank of India - Payment Aggregator Portal
Annexures Management Router (Full CRUD, Word .doc/.docx Validation <= 5MB, Bulk Export/Download All)
```

##### API / WebSocket Endpoints

| Method | Path | Handler | Line | Description |
| --- | --- | --- | ---: | --- |
| `GET` | `/api/annexures` | `list_annexures` | 148 | Returns the list of available annexure documents with dynamic disk file size and status. |
| `GET` | `/api/annexures/download-all` | `download_all_annexures` | 185 | Exports and downloads all official agreement annexure Word documents as a single ZIP archive. |
| `GET` | `/api/annexures/export-all` | `download_all_annexures` | 185 | Exports and downloads all official agreement annexure Word documents as a single ZIP archive. |
| `POST` | `/api/annexures` | `create_annexure` | 217 | Creates a new annexure with doc/docx file upload <= 5MB. |
| `PUT` | `/api/annexures/{annexure_id}` | `update_annexure` | 287 | Updates an existing annexure's title and optionally replaces the document. |
| `DELETE` | `/api/annexures/{annexure_id}` | `delete_annexure` | 354 | Deletes an annexure and its associated document. |
| `GET` | `/api/annexures/download/{filename}` | `download_annexure` | 390 | Serves the static annexure .doc/.docx file from disk. |
| `POST` | `/api/annexures/upload/{filename}` | `upload_annexure_legacy` | 416 | Allows Central Office (CO) or ADMIN to update or replace an official static annexure document. |

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `resolve_current_user_safe` | `request` | L84–104 | — |
| `check_co_permission` | `request` | L107–116 | — |
| `load_meta` | `` | L119–130 | — |
| `save_meta` | `data` | L133–138 | — |
| `sanitize_filename` | `name` | L141–144 | — |
| `list_annexures` | `request` | L148–180 | Returns the list of available annexure documents with dynamic disk file size and status. |
| `download_all_annexures` | `request` | L185–213 | Exports and downloads all official agreement annexure Word documents as a single ZIP archive. |
| `async create_annexure` | `title, description, file, request` | L217–283 | Creates a new annexure with doc/docx file upload <= 5MB. |
| `async update_annexure` | `annexure_id, title, description, file, request` | L287–350 | Updates an existing annexure's title and optionally replaces the document. |
| `delete_annexure` | `annexure_id, request` | L354–386 | Deletes an annexure and its associated document. |
| `download_annexure` | `filename, request` | L390–412 | Serves the static annexure .doc/.docx file from disk. |
| `async upload_annexure_legacy` | `filename, file, request` | L416–465 | Allows Central Office (CO) or ADMIN to update or replace an official static annexure document. |

##### Imports

- `os`
- `re`
- `io`
- `json`
- `uuid`
- `zipfile`
- `from pathlib import Path`
- `from datetime import datetime`
- `from typing import Any, Optional`
- `from fastapi import APIRouter, HTTPException, Depends, status, File, UploadFile, Form, Request`
- `from fastapi.responses import FileResponse, StreamingResponse`
- `from jose import jwt`
- `from app.core.security import public_key, ALGORITHM`

---

#### `backend/app/api/routes/applications.py`

| Property | Value |
| --- | --- |
| **Source File** | [applications.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/api/routes/applications.py) |
| **Repository Path** | `backend/app/api/routes/applications.py` |
| **Architecture Tier** | Tier 2 — API Controller & Middleware Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 2795 |
| **Size** | 134,096 bytes |

##### API / WebSocket Endpoints

| Method | Path | Handler | Line | Description |
| --- | --- | --- | ---: | --- |
| `POST` | `/api/applications` | `create_application` | 31 | — |
| `POST` | `/applications` | `create_application` | 31 | — |
| `GET` | `/api/get-single-applications/{applicationId}` | `get_single_application` | 136 | — |
| `GET` | `/get-single-applications/{applicationId}` | `get_single_application` | 136 | — |
| `GET` | `/api/get-all-applications/{zoneId}` | `get_all_application` | 372 | — |
| `GET` | `/get-all-applications/{zoneId}` | `get_all_application` | 372 | — |
| `DELETE` | `/api/applications/{id}` | `delete_applications` | 571 | — |
| `DELETE` | `/applications/{id}` | `delete_applications` | 571 | — |
| `PUT` | `/api/applications/{id}` | `update_applications` | 1074 | — |
| `PUT` | `/applications/{id}` | `update_applications` | 1074 | — |
| `PUT` | `/api/applications/test/{id}` | `update_applications_test` | 1221 | — |
| `POST` | `/api/applications/{applicationId}/aggregators/{aggregatorId}/projections` | `create_projectionDetails` | 1239 | — |
| `GET` | `/api/applications/{applicationId}/aggregators/{aggregatorId}/projections/{projectionId}` | `get_single_projectionDetails` | 1465 | — |
| `GET` | `/api/applications/{applicationId}/aggregators/{aggregatorId}/projections` | `get_all_projectionDetails` | 1473 | — |
| `POST` | `/api/applications/{applicationId}/request-negotiation` | `request_quote_negotiation` | 1610 | — |
| `GET` | `/api/applications/{applicationId}/aggregators/{aggregatorId}/quote-versions` | `get_quote_versions` | 1668 | — |
| `GET` | `/api/applications/{applicationId}/aggregators/{aggregatorId}/quote-versions/{version}` | `get_quote_version_details` | 1730 | — |
| `GET` | `/api/applications/{applicationId}/aggregators/{aggregatorId}/quote-versions-compare` | `compare_quote_versions` | 1759 | — |
| `POST` | `/api/applications/{applicationId}/aggregators/{aggregatorId}/resend-quote-email` | `resend_quote_email` | 1848 | — |
| `DELETE` | `/api/applications/{applicationId}/aggregators/{aggregatorId}/projections/{projectionId}` | `delete_projectionDetails` | 1997 | — |
| `PUT` | `/api/applications/{applicationId}/aggregators/{aggregatorId}/projections/{projectionId}` | `update_projectionDetails` | 2006 | — |
| `POST` | `/api/applications/bulk-update-charges/{applicationId}` | `bulk_update_charges` | 2029 | — |
| `POST` | `/api/applications/aggregators/complex-projections` | `create_complex_projectionDetails` | 2244 | — |
| `GET` | `/api/applications/trial-api` | `application_trial_api` | 2300 | — |
| `POST` | `/api/files/upload` | `uploadFile` | 2310 | — |
| `GET` | `/api/files/download/{file_id}` | `downloadFile` | 2346 | — |
| `DELETE` | `/api/files/delete/{file_id}` | `deleteFile` | 2358 | — |
| `DELETE` | `/api/files/{file_id}` | `deleteFile` | 2358 | — |
| `GET` | `/api/generate-purchase-order/applicationId/{applicationId}/aggregatorId/{aggregatorId}` | `create_purchase_order_details_for_print` | 2375 | — |
| `POST` | `/api/applications/{id}/resend-po-email` | `resend_po_email` | 2416 | Manual trigger to dispatch outcome emails: |
| `POST` | `/api/applications/{id}/dispatch-outcome-emails` | `resend_po_email` | 2416 | Manual trigger to dispatch outcome emails: |
| `GET` | `/api/applications/generate-sanction-letter/{applicationId}` | `generate_sanction_letter_document` | 2462 | Generates an editable Sanction Letter in .docx format with real application data. |
| `GET` | `/api/applications/{applicationId}/sanction-letter` | `generate_sanction_letter_document` | 2462 | Generates an editable Sanction Letter in .docx format with real application data. |
| `GET` | `/api/applications/stage-metrics` | `get_stage_metrics` | 2506 | — |
| `GET` | `/applications/stage-metrics` | `get_stage_metrics` | 2506 | — |
| `GET` | `/api/qa/tables-summary` | `get_qa_tables_summary` | 2596 | Returns live record count and table metadata for QA diagnostics & database management. |
| `GET` | `/qa/tables-summary` | `get_qa_tables_summary` | 2596 | Returns live record count and table metadata for QA diagnostics & database management. |
| `DELETE` | `/api/qa/truncate-table/{table_name}` | `truncate_qa_table` | 2683 | Truncates/deletes all records from the selected QA table. |
| `DELETE` | `/qa/truncate-table/{table_name}` | `truncate_qa_table` | 2683 | Truncates/deletes all records from the selected QA table. |
| `DELETE` | `/api/qa/applications/all` | `wipe_all_qa_applications` | 2723 | Wipes all test applications and all linked projection items, aggregator quotes, helpdesk queries, audit logs, and notifications. |
| `DELETE` | `/qa/applications/all` | `wipe_all_qa_applications` | 2723 | Wipes all test applications and all linked projection items, aggregator quotes, helpdesk queries, audit logs, and notifications. |
| `DELETE` | `/api/qa/applications/{application_id}/force` | `force_delete_qa_application` | 2759 | Hard deletes a single test application along with its projections, quotes, tickets, and logs. |
| `DELETE` | `/qa/applications/{application_id}/force` | `force_delete_qa_application` | 2759 | Hard deletes a single test application along with its projections, quotes, tickets, and logs. |

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `create_application` | `application, db, current_user` | L31–101 | — |
| `parse_datetime_safe` | `val` | L103–121 | — |
| `serialize_application` | `app` | L123–132 | — |
| `get_single_application` | `applicationId, db, current_user` | L136–141 | — |
| `_parse_app_date` | `raw_created_at` | L143–155 | — |
| `_is_rejected_app` | `app` | L158–165 | — |
| `_classify_application_stage` | `app` | L168–188 | Returns canonical workflow pipeline stage index (0-6) for active/completed apps, |
| `_matches_kpi_status` | `app, status_filter` | L191–209 | — |
| `_apply_role_scope` | `query, current_user, userRole, zoneId, regionId, branchId` | L212–278 | — |
| `_filter_applications_in_memory` | `applications, status, stage, search, createdAt, financialYear` | L281–367 | — |
| `get_all_application` | `zoneId, status, stage, search, createdAt, financialYear` | L372–562 | — |
| `check_application_not_rejected` | `application_id, db` | L564–567 | — |
| `delete_applications` | `id, db, current_user` | L571–580 | — |
| `to_dict` | `obj, keys` | L582–585 | — |
| `_extract_commercial_charges_context` | `application, manage_agg, projection_details` | L587–874 | — |
| `dispatch_po_email_to_vendor` | `application_id, db, force` | L876–882 | — |
| `_background_outcome_email_worker` | `application_id, agg_name, agg_email, contact_person, po_details, other_aggregators_data` | L884–968 | Background worker executing SMTP email dispatch and audit log records asynchronously |
| `dispatch_po_email_to_vendor` | `application_id, db, force` | L971–1069 | Dispatches PO Award email to the finalized aggregator and Regret emails to all |
| `update_applications` | `id, new_application, db, current_user` | L1074–1218 | — |
| `update_applications_test` | `id, db` | L1221–1234 | — |
| `create_projectionDetails` | `applicationId, aggregatorId, projectionDetails, isRevision, revisionRemarks, db` | L1239–1462 | — |
| `get_single_projectionDetails` | `projectionId, db, current_user` | L1465–1470 | — |
| `get_all_projectionDetails` | `applicationId, aggregatorId, version, db, current_user` | L1473–1607 | — |
| `request_quote_negotiation` | `applicationId, payload, db, current_user` | L1610–1665 | — |
| `get_quote_versions` | `applicationId, aggregatorId, db, current_user` | L1668–1727 | — |
| `get_quote_version_details` | `applicationId, aggregatorId, version, db, current_user` | L1730–1756 | — |
| `compare_quote_versions` | `applicationId, aggregatorId, v1, v2, db, current_user` | L1759–1845 | — |
| `resend_quote_email` | `applicationId, aggregatorId, payload, db, current_user` | L1848–1994 | — |
| `delete_projectionDetails` | `applicationId, aggregatorId, projectionId, db, current_user` | L1997–2003 | — |
| `update_projectionDetails` | `applicationId, aggregatorId, projectionId, new_projectionDetails, db, current_user` | L2006–2026 | — |
| `async bulk_update_charges` | `applicationId, request, db, current_user` | L2029–2241 | — |
| `async create_complex_projectionDetails` | `request, db, current_user` | L2244–2297 | — |
| `async application_trial_api` | `request, db, current_user` | L2300–2305 | — |
| `async uploadFile` | `file, db, current_user` | L2310–2343 | — |
| `downloadFile` | `file_id, db, current_user` | L2346–2354 | — |
| `deleteFile` | `file_id, db, current_user` | L2358–2365 | — |
| `to_dict` | `obj, keys` | L2369–2372 | — |
| `create_purchase_order_details_for_print` | `applicationId, aggregatorId, db` | L2375–2412 | — |
| `resend_po_email` | `id, db, current_user` | L2416–2456 | Manual trigger to dispatch outcome emails: |
| `generate_sanction_letter_document` | `applicationId, db, current_user` | L2462–2500 | Generates an editable Sanction Letter in .docx format with real application data. |
| `get_stage_metrics` | `zoneId, branchId, regionId, userRole, financialYear, month` | L2506–2587 | — |
| `get_qa_tables_summary` | `db` | L2596–2678 | Returns live record count and table metadata for QA diagnostics & database management. |
| `truncate_qa_table` | `table_name, db` | L2683–2718 | Truncates/deletes all records from the selected QA table. |
| `wipe_all_qa_applications` | `db` | L2723–2754 | Wipes all test applications and all linked projection items, aggregator quotes, helpdesk queries, audit logs, and notifications. |
| `force_delete_qa_application` | `application_id, db` | L2759–2792 | Hard deletes a single test application along with its projections, quotes, tickets, and logs. |

##### Imports

- `from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile, Request, Body, ...`
- `from fastapi.responses import JSONResponse, StreamingResponse, Response, FileResponse`
- `from sqlalchemy.orm import Session`
- `from sqlalchemy import and_, or_, func`
- `from typing import List, Optional, Dict, Any`
- `from datetime import date, datetime`
- `io`
- `from pathlib import Path`
- `os`
- `logging`
- `from app.api.deps.dependencies import get_db, get_current_user, verify_write_permission`
- `from app.model.models import ApplicationsInDB, ProjectionDetailsInDB, PaymentAggregatorInDB, FileStoreInDB, ManageAggregatorInDB, User, HelpDesk, ApplicationAuditLogInDB, ...`
- `from app.schemas.schemas import Applications, ApplicationsUpdate, ProjectionDetails, ProjectionDetailsUpdate`
- `from app.services.generate_po_service import PurchaseOrderService`
- `from app.services.generate_sanction_letter_service import SanctionLetterService`
- `from app.core import config`
- `from app.services.email_service import EmailService`
- `from app.api.routes.audit import create_audit_entry`
- `from app.api.routes.notifications import create_notification`

---

#### `backend/app/api/routes/audit.py`

| Property | Value |
| --- | --- |
| **Source File** | [audit.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/api/routes/audit.py) |
| **Repository Path** | `backend/app/api/routes/audit.py` |
| **Architecture Tier** | Tier 2 — API Controller & Middleware Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 86 |
| **Size** | 3,255 bytes |

##### API / WebSocket Endpoints

| Method | Path | Handler | Line | Description |
| --- | --- | --- | ---: | --- |
| `GET` | `/api/applications/{applicationId}/audit-trail` | `get_application_audit_trail` | 44 | Fetch audit trail logs for a specific application sorted chronologically. |
| `GET` | `/api/audit-logs` | `get_all_audit_logs` | 52 | Query audit logs with optional filters. |
| `POST` | `/api/audit-logs` | `record_audit_log` | 71 | API endpoint to record an audit log directly from frontend or services. |

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `create_audit_entry` | `db, action, applicationId, stage, performedBy, userRole` | L12–41 | Helper utility to insert an audit log record cleanly. |
| `get_application_audit_trail` | `applicationId, db` | L44–49 | Fetch audit trail logs for a specific application sorted chronologically. |
| `get_all_audit_logs` | `applicationId, action, stage, limit, db` | L52–68 | Query audit logs with optional filters. |
| `record_audit_log` | `payload, request, db` | L71–86 | API endpoint to record an audit log directly from frontend or services. |

##### Imports

- `from fastapi import APIRouter, Depends, HTTPException, status, Request`
- `from sqlalchemy.orm import Session`
- `from typing import List, Optional`
- `from datetime import datetime`
- `from app.api.deps.dependencies import get_db`
- `from app.model.models import ApplicationAuditLogInDB`
- `from app.schemas.schemas import AuditLogCreate, AuditLogResponse`

---

#### `backend/app/api/routes/auth.py`

| Property | Value |
| --- | --- |
| **Source File** | [auth.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/api/routes/auth.py) |
| **Repository Path** | `backend/app/api/routes/auth.py` |
| **Architecture Tier** | Tier 2 — API Controller & Middleware Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 411 |
| **Size** | 17,347 bytes |

##### API / WebSocket Endpoints

| Method | Path | Handler | Line | Description |
| --- | --- | --- | ---: | --- |
| `POST` | `/auth/login` | `login_unified` | 57 | — |
| `POST` | `/api/auth/login` | `login_unified` | 57 | — |
| `POST` | `/api/login` | `login_unified` | 57 | — |
| `GET` | `/auth/uat-roles` | `get_uat_roles` | 204 | Returns configured UAT role profiles from uat_users.json only when UAT/DEV mode is active. |
| `GET` | `/api/auth/uat-roles` | `get_uat_roles` | 204 | Returns configured UAT role profiles from uat_users.json only when UAT/DEV mode is active. |
| `GET` | `/auth/dev-token` | `dev_token_get` | 215 | — |
| `GET` | `/api/auth/dev-token` | `dev_token_get` | 215 | — |
| `GET` | `/api/dev-token` | `dev_token_get` | 215 | — |
| `GET` | `/dev-token` | `dev_token_get` | 215 | — |
| `POST` | `/api/dev-login` | `dev_login` | 349 | — |
| `POST` | `/dev-login` | `dev_login` | 349 | — |
| `GET` | `/secure-data` | `secure_data` | 362 | — |
| `POST` | `/ldaplogin` | `login_ldap_legacy` | 366 | — |
| `POST` | `/api/token` | `login_for_access_token` | 373 | — |
| `POST` | `/token` | `login_for_access_token` | 373 | — |

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `_decode_request` | `encoded` | L34–49 | Decode base64 string -> dict |
| `async login_unified` | `request, db, primary_db` | L57–194 | — |
| `get_uat_roles` | `` | L204–208 | Returns configured UAT role profiles from uat_users.json only when UAT/DEV mode is active. |
| `dev_token_get` | `pfId, role, emp_db, primary_db` | L215–344 | — |
| `async dev_login` | `request, emp_db, primary_db` | L349–356 | — |
| `secure_data` | `user` | L362–363 | — |
| `login_ldap_legacy` | `username, password` | L366–369 | — |
| `async login_for_access_token` | `form_data, db, mssql_db` | L373–411 | — |

##### Imports

- `base64`
- `json`
- `from datetime import timedelta`
- `from typing import Optional, Union, Dict, Any`
- `from fastapi import APIRouter, Depends, HTTPException, status, Form, Request`
- `from fastapi.security import OAuth2PasswordRequestForm`
- `from sqlalchemy.orm import Session`
- `from app.api.deps.dependencies import get_db, get_employee_db, get_mssql_db, authenticate_user`
- `from app.core import config`
- `from app.core.security import create_access_token`
- `from app.schemas.schemas import Token, DevLoginRequest, Base64Request, LoginRequest`
- `from app.repository.employee_repo import EmployeeRepository`
- `from app.repository.auth_repo import LDAPAuthRepository`
- `from app.services.auth_service import login_user, _build_employee_details, DatabaseUnavailableError, AccountLockedError, InvalidCredentialsError, UserNotFoundError, AccountInactiveError, AccountDeletedError, ...`
- `from app.model.models import User`
- `from app.core.aggregator_security import verify_password`
- `from app.utils.helpers import decode_base64`
- `from app.core.uat_config import get_uat_roles_summary, get_uat_user, is_uat_enabled`

---

#### `backend/app/api/routes/crypto_routes.py`

| Property | Value |
| --- | --- |
| **Source File** | [crypto_routes.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/api/routes/crypto_routes.py) |
| **Repository Path** | `backend/app/api/routes/crypto_routes.py` |
| **Architecture Tier** | Tier 2 — API Controller & Middleware Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 134 |
| **Size** | 4,121 bytes |

##### Overview

Central Bank of India - Payment Aggregator Portal

##### Module Docstring

```text
Central Bank of India - Payment Aggregator Portal
Cryptographic API Endpoints (AES-256-GCM Encryption & Decryption)
```

##### API / WebSocket Endpoints

| Method | Path | Handler | Line | Description |
| --- | --- | --- | ---: | --- |
| `POST` | `/encrypt` | `api_encrypt_data` | 33 | Encrypts a plaintext string or JSON payload using AES-256-GCM. |
| `POST` | `/decrypt` | `api_decrypt_data` | 58 | Decrypts an AES-256-GCM encrypted ciphertext and validates cryptographic integrity. |
| `GET` | `/demo` | `api_crypto_demo` | 87 | Live interactive demonstration of AES-256-GCM encryption, decryption, |

##### Classes

- **`EncryptRequest(BaseModel)`** (lines 21–24): —
- **`DecryptRequest(BaseModel)`** (lines 27–29): —

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `api_encrypt_data` | `req` | L33–54 | Encrypts a plaintext string or JSON payload using AES-256-GCM. |
| `api_decrypt_data` | `req` | L58–83 | Decrypts an AES-256-GCM encrypted ciphertext and validates cryptographic integrity. |
| `api_crypto_demo` | `` | L87–134 | Live interactive demonstration of AES-256-GCM encryption, decryption, |

##### Imports

- `from fastapi import APIRouter, HTTPException, Depends`
- `from pydantic import BaseModel`
- `from typing import Optional, Any, Dict`
- `from app.core.encryption import encrypt_data, decrypt_data, encrypt_payload, decrypt_payload, encrypt_field, decrypt_field`

---

#### `backend/app/api/routes/helpdesk.py`

| Property | Value |
| --- | --- |
| **Source File** | [helpdesk.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/api/routes/helpdesk.py) |
| **Repository Path** | `backend/app/api/routes/helpdesk.py` |
| **Architecture Tier** | Tier 2 — API Controller & Middleware Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 873 |
| **Size** | 37,953 bytes |

##### API / WebSocket Endpoints

| Method | Path | Handler | Line | Description |
| --- | --- | --- | ---: | --- |
| `WEBSOCKET` | `/ws/queries/{app_id}` | `websocket_query_endpoint` | 401 | WebSocket endpoint for real-time application queries, live badges, and discussions. |
| `POST` | `/api/helpdesk` | `create_ticket` | 429 | — |
| `POST` | `/helpdesk` | `create_ticket` | 429 | — |
| `POST` | `/api/helpdesk/create-ticket` | `create_ticket` | 429 | — |
| `GET` | `/api/helpdesk/` | `get_all_tickets` | 555 | — |
| `GET` | `/api/helpdesk` | `get_all_tickets` | 555 | — |
| `GET` | `/helpdesk/` | `get_all_tickets` | 555 | — |
| `GET` | `/helpdesk` | `get_all_tickets` | 555 | — |
| `GET` | `/api/helpdesk/get-tickets` | `get_all_tickets` | 555 | — |
| `GET` | `/api/helpdesk/{ticket_id}` | `get_ticket` | 581 | — |
| `GET` | `/helpdesk/{ticket_id}` | `get_ticket` | 581 | — |
| `GET` | `/api/helpdesk/application/{application_id}/summary` | `get_application_queries_summary` | 592 | Returns query counts, list of tickets, and completion read-only status for a specific application. |
| `GET` | `/helpdesk/application/{application_id}/summary` | `get_application_queries_summary` | 592 | Returns query counts, list of tickets, and completion read-only status for a specific application. |
| `GET` | `/api/helpdesk/application/{application_id}` | `get_application_queries_summary` | 592 | Returns query counts, list of tickets, and completion read-only status for a specific application. |
| `GET` | `/helpdesk/application/{application_id}` | `get_application_queries_summary` | 592 | Returns query counts, list of tickets, and completion read-only status for a specific application. |
| `POST` | `/api/helpdesk/{ticket_id}/comment` | `add_ticket_comment` | 620 | Adds a message / comment / branch revert to an existing ticket, with real-time WebSocket broadcast. |
| `POST` | `/helpdesk/{ticket_id}/comment` | `add_ticket_comment` | 620 | Adds a message / comment / branch revert to an existing ticket, with real-time WebSocket broadcast. |
| `POST` | `/api/helpdesk/{ticket_id}/mark-read` | `mark_ticket_read` | 727 | Marks a query ticket as viewed/read by the tagged target role and broadcasts |
| `POST` | `/helpdesk/{ticket_id}/mark-read` | `mark_ticket_read` | 727 | Marks a query ticket as viewed/read by the tagged target role and broadcasts |
| `PUT` | `/api/helpdesk/{ticket_id}` | `update_ticket` | 779 | — |
| `PUT` | `/helpdesk/{ticket_id}` | `update_ticket` | 779 | — |
| `DELETE` | `/api/helpdesk/{ticket_id}` | `delete_ticket` | 841 | — |
| `DELETE` | `/helpdesk/{ticket_id}` | `delete_ticket` | 841 | — |

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `_clean_meta` | `val` | L23–26 | — |
| `_format_user_office` | `user, role` | L29–45 | — |
| `_build_sender_header` | `current_user, fallback_name, fallback_role` | L48–91 | Builds an authentic sender header from the verified current_user principal: |
| `_parse_chat_messages` | `chat_str` | L94–161 | — |
| `_normalize_role` | `role` | L164–166 | — |
| `_get_effective_pending_role` | `ticket` | L169–180 | — |
| `_extract_user_details` | `current_user, fallback_name, fallback_role` | L183–225 | — |
| `_get_app_query_counts` | `db, application_no` | L228–277 | — |
| `serialize_ticket` | `ticket` | L280–381 | — |
| `is_application_completed` | `db, application_no` | L384–394 | Helper to check if an application is completed and marked isFinalApproved. |
| `async websocket_query_endpoint` | `websocket, app_id` | L401–420 | WebSocket endpoint for real-time application queries, live badges, and discussions. |
| `async create_ticket` | `data, db, current_user` | L429–547 | — |
| `get_all_tickets` | `applicationNo, applicationId, db, current_user` | L555–576 | — |
| `get_ticket` | `ticket_id, db, current_user` | L581–585 | — |
| `get_application_queries_summary` | `application_id, db, current_user` | L592–615 | Returns query counts, list of tickets, and completion read-only status for a specific application. |
| `async add_ticket_comment` | `ticket_id, payload, db, current_user` | L620–722 | Adds a message / comment / branch revert to an existing ticket, with real-time WebSocket broadcast. |
| `async mark_ticket_read` | `ticket_id, db, current_user` | L727–774 | Marks a query ticket as viewed/read by the tagged target role and broadcasts |
| `async update_ticket` | `ticket_id, data, db, current_user` | L779–836 | — |
| `async delete_ticket` | `ticket_id, db, current_user` | L841–873 | — |

##### Imports

- `json`
- `logging`
- `from typing import Optional, List, Any`
- `from datetime import datetime`
- `from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect, status, Body`
- `from fastapi.responses import JSONResponse`
- `from sqlalchemy.orm import Session`
- `from app.api.deps.dependencies import get_db, get_current_user, verify_write_permission`
- `from app.model.models import HelpDesk, User, ApplicationsInDB`
- `from app.schemas.schemas import HelpDeskCreate, HelpDeskUpdate, HelpDeskResponse`
- `from app.core.websocket_manager import query_ws_manager`
- `re`

---

#### `backend/app/api/routes/location.py`

| Property | Value |
| --- | --- |
| **Source File** | [location.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/api/routes/location.py) |
| **Repository Path** | `backend/app/api/routes/location.py` |
| **Architecture Tier** | Tier 2 — API Controller & Middleware Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 80 |
| **Size** | 3,639 bytes |

##### Overview

Location hierarchy routes.

##### Module Docstring

```text
Location hierarchy routes.

GET /applications/locations/hierarchy   -> full nested Zone -> Region -> Branch
GET /applications/locations/zones       -> flat list of all zones
GET /applications/locations/regions     -> flat list of all regions (?zone_id=)
GET /applications/locations/branches    -> flat list of all branches (?zone_id=&region_id=)
```

##### API / WebSocket Endpoints

| Method | Path | Handler | Line | Description |
| --- | --- | --- | ---: | --- |
| `GET` | `/applications/locations/hierarchy` | `get_zone_region_branch_hierarchy` | 25 | — |
| `GET` | `/locations/hierarchy` | `get_zone_region_branch_hierarchy` | 25 | — |
| `GET` | `/api/locations/hierarchy` | `get_zone_region_branch_hierarchy` | 25 | — |
| `GET` | `/api/applications/locations/hierarchy` | `get_zone_region_branch_hierarchy` | 25 | — |
| `GET` | `/applications/locations/zones` | `get_all_zones` | 40 | — |
| `GET` | `/locations/zones` | `get_all_zones` | 40 | — |
| `GET` | `/api/locations/zones` | `get_all_zones` | 40 | — |
| `GET` | `/api/applications/locations/zones` | `get_all_zones` | 40 | — |
| `GET` | `/zones` | `get_all_zones` | 40 | — |
| `GET` | `/api/zones` | `get_all_zones` | 40 | — |
| `GET` | `/applications/locations/regions` | `get_all_regions` | 55 | — |
| `GET` | `/locations/regions` | `get_all_regions` | 55 | — |
| `GET` | `/api/locations/regions` | `get_all_regions` | 55 | — |
| `GET` | `/api/applications/locations/regions` | `get_all_regions` | 55 | — |
| `GET` | `/regions` | `get_all_regions` | 55 | — |
| `GET` | `/api/regions` | `get_all_regions` | 55 | — |
| `GET` | `/applications/locations/branches` | `get_all_branches` | 71 | — |
| `GET` | `/locations/branches` | `get_all_branches` | 71 | — |
| `GET` | `/api/locations/branches` | `get_all_branches` | 71 | — |
| `GET` | `/api/applications/locations/branches` | `get_all_branches` | 71 | — |
| `GET` | `/branches` | `get_all_branches` | 71 | — |
| `GET` | `/api/branches` | `get_all_branches` | 71 | — |

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `async get_zone_region_branch_hierarchy` | `db` | L25–31 | — |
| `async get_all_zones` | `db` | L40–46 | — |
| `async get_all_regions` | `zone_id, db` | L55–62 | — |
| `async get_all_branches` | `zone_id, region_id, db` | L71–79 | — |

##### Imports

- `from fastapi import APIRouter, Depends, Query`
- `from fastapi.encoders import jsonable_encoder`
- `from sqlalchemy.orm import Session`
- `from typing import Optional, Union`
- `from app.api.deps.dependencies import get_mssql_db`
- `from app.repository.location_repo import LocationRepository`
- `from app.services.location_service import LocationService`

---

#### `backend/app/api/routes/notifications.py`

| Property | Value |
| --- | --- |
| **Source File** | [notifications.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/api/routes/notifications.py) |
| **Repository Path** | `backend/app/api/routes/notifications.py` |
| **Architecture Tier** | Tier 2 — API Controller & Middleware Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 271 |
| **Size** | 10,784 bytes |

##### Overview

Central Bank of India - Payment Aggregator Portal

##### Module Docstring

```text
Central Bank of India - Payment Aggregator Portal
Actionable Application Event Notifications Router
```

##### API / WebSocket Endpoints

| Method | Path | Handler | Line | Description |
| --- | --- | --- | ---: | --- |
| `GET` | `/api/application-notifications` | `get_application_notifications` | 61 | Returns actionable application event notifications filtered by role and region/branch/zone. |
| `PUT` | `/api/application-notifications/{id}/read` | `mark_notification_read` | 217 | Marks a single notification as read. |
| `POST` | `/api/application-notifications/mark-all-read` | `mark_all_notifications_read` | 233 | Marks all notifications read for the given user role and scope. |

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `create_notification` | `db, applicationId, title, message, type, stage` | L20–57 | Inserts a persistent role-targeted notification entry into the database. |
| `get_application_notifications` | `userRole, regionName, branchName, zoneName, limit, db` | L61–213 | Returns actionable application event notifications filtered by role and region/branch/zone. |
| `mark_notification_read` | `id, db` | L217–229 | Marks a single notification as read. |
| `mark_all_notifications_read` | `userRole, regionName, branchName, db` | L233–270 | Marks all notifications read for the given user role and scope. |

##### Imports

- `logging`
- `from fastapi import APIRouter, Depends, Query, HTTPException, status`
- `from sqlalchemy.orm import Session`
- `from sqlalchemy import or_, and_`
- `from typing import Optional, List, Dict, Any`
- `from datetime import datetime`
- `from app.api.deps.dependencies import get_db, get_current_user`
- `from app.model.models import ApplicationsInDB, NotificationInDB, User`

---

#### `backend/app/api/routes/users.py`

| Property | Value |
| --- | --- |
| **Source File** | [users.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/api/routes/users.py) |
| **Repository Path** | `backend/app/api/routes/users.py` |
| **Architecture Tier** | Tier 2 — API Controller & Middleware Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 88 |
| **Size** | 3,227 bytes |

##### API / WebSocket Endpoints

| Method | Path | Handler | Line | Description |
| --- | --- | --- | ---: | --- |
| `POST` | `/users/` | `create_user` | 15 | — |
| `GET` | `/api/get-user-details/{pfId}` | `read_employees` | 28 | — |

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `create_user` | `user, db, current_user` | L15–24 | — |
| `read_employees` | `pfId, db, primary_db, current_user` | L28–88 | — |

##### Imports

- `from typing import Any`
- `from fastapi import APIRouter, Depends, HTTPException, status`
- `from sqlalchemy.orm import Session`
- `from app.core import config`
- `from app.core.security import get_password_hash`
- `from app.model.models import User`
- `from app.schemas.schemas import UserCreate, UserResponse`
- `from app.repository.employee_repo import EmployeeRepository`
- `from app.api.deps.dependencies import get_db, get_employee_db, get_current_user`

---

#### `backend/app/config/uat_users.json`

| Property | Value |
| --- | --- |
| **Source File** | [uat_users.json](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/config/uat_users.json) |
| **Repository Path** | `backend/app/config/uat_users.json` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | JSON |
| **Lines** | 180 |
| **Size** | 5,226 bytes |

**UAT Role Profiles Defined:** `8` (see `uat_users.json` for hierarchy mapping; no real secrets stored).

---

#### `backend/app/core/aggregator_security.py`

| Property | Value |
| --- | --- |
| **Source File** | [aggregator_security.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/core/aggregator_security.py) |
| **Repository Path** | `backend/app/core/aggregator_security.py` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 179 |
| **Size** | 6,015 bytes |

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `generate_strong_password` | `length` | L22–51 | Generates a cryptographically strong temporary password |
| `validate_password_strength` | `password` | L54–73 | Enforces strict enterprise password policy: |
| `hash_password` | `password` | L78–81 | — |
| `verify_password` | `plain_password, hashed_password` | L84–91 | — |
| `create_aggregator_access_token` | `aggregator_id, email, must_reset` | L94–106 | — |
| `decode_aggregator_token` | `token` | L109–116 | — |
| `generate_captcha` | `` | L119–165 | Generates a visual SVG CAPTCHA challenge and challenge ID with 5-minute expiry. |
| `verify_captcha` | `challenge_id, answer` | L168–179 | — |

##### Imports

- `os`
- `re`
- `secrets`
- `string`
- `base64`
- `time`
- `from datetime import datetime, timedelta, timezone`
- `from typing import Optional, Dict, Tuple`
- `from jose import jwt, JWTError`
- `from passlib.context import CryptContext`
- `from app.core.security import ALGORITHM, private_key, public_key`
- `bcrypt`

---

#### `backend/app/core/config.py`

| Property | Value |
| --- | --- |
| **Source File** | [config.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/core/config.py) |
| **Repository Path** | `backend/app/core/config.py` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 200 |
| **Size** | 13,111 bytes |

##### Overview

Central Bank of India - Payment Aggregator & RFQ Portal (PAPG)

##### Module Docstring

```text
Central Bank of India - Payment Aggregator & RFQ Portal (PAPG)
Core System Configuration Module

This module dynamically loads environment variables from backend/.env
and exposes strongly-typed configuration settings for all backend services.
```

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `_env_bool` | `name, default` | L92–93 | — |

##### Imports

- `os`
- `from pathlib import Path`

---

#### `backend/app/core/encryption.py`

| Property | Value |
| --- | --- |
| **Source File** | [encryption.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/core/encryption.py) |
| **Repository Path** | `backend/app/core/encryption.py` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 139 |
| **Size** | 5,119 bytes |

##### Overview

Central Bank of India - Payment Aggregator & RFQ Portal (PAPG)

##### Module Docstring

```text
Central Bank of India - Payment Aggregator & RFQ Portal (PAPG)
AES-256-GCM Cryptographic Encryption & Decryption Engine

Implements authenticated Galois/Counter Mode (GCM) symmetric encryption
for securing sensitive payloads, quotes, commercial bids, API keys, and bank details.
```

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `_derive_32byte_key` | `secret` | L24–32 | Derives a 256-bit (32-byte) symmetric key from the configured secret string |
| `encrypt_data` | `plaintext, key_secret, include_prefix` | L35–63 | Encrypts a plaintext string using AES-256-GCM authenticated encryption. |
| `decrypt_data` | `ciphertext_str, key_secret` | L66–98 | Decrypts an AES-256-GCM Base64 ciphertext string (with or without CIPHER_PREFIX) |
| `encrypt_field` | `value` | L101–108 | Field-level encryption helper for sensitive database attributes |
| `decrypt_field` | `value` | L111–123 | Field-level decryption helper. Returns plaintext unchanged if value does not carry an encrypted prefix. |
| `encrypt_payload` | `data_dict, key_secret` | L126–131 | Serializes a Python dictionary to JSON and encrypts it using AES-256-GCM. |
| `decrypt_payload` | `encrypted_payload, key_secret` | L134–139 | Decrypts an AES-256-GCM encrypted payload and deserializes it back into a Python dictionary. |

##### Imports

- `os`
- `json`
- `base64`
- `hashlib`
- `logging`
- `from typing import Optional, Any, Dict, Union`
- `from cryptography.hazmat.primitives.ciphers.aead import AESGCM`
- `from app.core import config`

---

#### `backend/app/core/security.py`

| Property | Value |
| --- | --- |
| **Source File** | [security.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/core/security.py) |
| **Repository Path** | `backend/app/core/security.py` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 39 |
| **Size** | 1,214 bytes |

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `verify_password` | `plain_password, hashed_password` | L25–26 | — |
| `get_password_hash` | `password` | L28–29 | — |
| `create_access_token` | `data, expires_delta` | L31–39 | — |

##### Imports

- `from passlib.context import CryptContext`
- `from fastapi.security import OAuth2PasswordBearer, HTTPBasic`
- `from datetime import datetime, timedelta`
- `from jose import jwt`
- `from typing import Optional`
- `os`
- `from pathlib import Path`

---

#### `backend/app/core/uat_config.py`

| Property | Value |
| --- | --- |
| **Source File** | [uat_config.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/core/uat_config.py) |
| **Repository Path** | `backend/app/core/uat_config.py` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 80 |
| **Size** | 2,814 bytes |

##### Overview

Loader for UAT/DEV role profiles stored in backend/app/config/uat_users.json.

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `is_uat_enabled` | `` | L15–17 | Returns True only when running in DEV or UAT mode. |
| `load_uat_users` | `` | L20–30 | Loads UAT user profiles from uat_users.json when UAT/DEV mode is active. |
| `get_uat_user` | `identifier, role` | L33–60 | Finds a UAT user entry by pfId or role name from uat_users.json. |
| `get_uat_roles_summary` | `` | L63–80 | Returns role selector options with hierarchy grouping for the login screen in UAT/DEV mode. |

##### Imports

- `json`
- `logging`
- `from pathlib import Path`
- `from typing import Any, Dict, List, Optional`
- `from app.core import config`

---

#### `backend/app/core/websocket_manager.py`

| Property | Value |
| --- | --- |
| **Source File** | [websocket_manager.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/core/websocket_manager.py) |
| **Repository Path** | `backend/app/core/websocket_manager.py` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 91 |
| **Size** | 3,594 bytes |

##### Classes

- **`QueryWebSocketManager`** (lines 9–88): Thread-safe WebSocket Connection Manager for real-time Helpdesk & Application Queries.
  - `def __init__(self)` (L14–19)
  - `async def connect(self, websocket, app_id)` (L21–33)
  - `async def disconnect(self, websocket, app_id)` (L35–46)
  - `async def broadcast_to_app(self, app_id, message)` (L48–70): Broadcasts an event message to all clients listening to a specific application ID,
  - `async def broadcast_global(self, message)` (L72–88): Broadcasts a message to all connected clients.

##### Imports

- `asyncio`
- `json`
- `logging`
- `from typing import Dict, List, Set`
- `from fastapi import WebSocket`

---

#### `backend/app/database/engine.py`

| Property | Value |
| --- | --- |
| **Source File** | [engine.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/database/engine.py) |
| **Repository Path** | `backend/app/database/engine.py` |
| **Architecture Tier** | Tier 3 — Data Access / Persistence Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 432 |
| **Size** | 18,042 bytes |

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `_mask_connection_url` | `url` | L29–43 | Masks credentials in connection strings for safe logging. |
| `check_oracle_health` | `` | L137–149 | — |
| `check_mysql_health` | `` | L152–161 | — |
| `check_mssql_health` | `` | L164–173 | — |
| `init_db` | `` | L176–428 | Ensures all 10 ORM models, sequences, table schemas, |

##### Imports

- `os`
- `sys`
- `logging`
- `from sqlalchemy import create_engine, Sequence, text, inspect`
- `from sqlalchemy.ext.declarative import declarative_base`
- `from sqlalchemy.orm import sessionmaker`
- `from sqlalchemy.schema import CreateSequence`
- `from sqlalchemy import event`
- `from app.core import config`

---

#### `backend/app/main.py`

| Property | Value |
| --- | --- |
| **Source File** | [main.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/main.py) |
| **Repository Path** | `backend/app/main.py` |
| **Architecture Tier** | Tier 2 — API Controller & Middleware Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 472 |
| **Size** | 21,089 bytes |

##### API / WebSocket Endpoints

| Method | Path | Handler | Line | Description |
| --- | --- | --- | ---: | --- |
| `GET` | `/health` | `health_check` | 180 | — |
| `GET` | `/api/health` | `health_check` | 180 | — |
| `GET` | `/health/db` | `health_db` | 193 | — |
| `GET` | `/api/system/db-status` | `system_db_status` | 203 | — |
| `GET` | `/api/system/alerts/status` | `system_alerts_status` | 272 | Returns active DB/crash alerting configuration and health watchdog state. |
| `POST` | `/api/system/alerts/test` | `trigger_test_system_alert` | 287 | Triggers a controlled test alert (`db_down`, `app_crash`, or `db_recovered`) to verify |
| `GET` | `/api/latest-email-preview` | `get_latest_email_preview` | 343 | — |
| `GET` | `/latest-email-preview` | `get_latest_email_preview` | 343 | — |
| `GET` | `/api/email-preview/{mail_type}` | `get_email_template_preview` | 361 | Browser-renderable preview for each email type: |
| `GET` | `/email-preview/{mail_type}` | `get_email_template_preview` | 361 | Browser-renderable preview for each email type: |
| `GET` | `/api/system/email-config` | `get_system_email_config` | 378 | Returns non-sensitive Bank SMTP relay configuration, 5 sender IDs, and per-flow toggle status. |
| `GET` | `/` | `serve_index` | 432 | — |
| `GET` | `/{full_path:path}` | `serve_catch_all` | 446 | — |

##### Classes

- **`AlertTestRequest(BaseModel)`** (lines 264–268): Request payload for triggering diagnostic DB outage, crash, or recovery email tests.

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `async lifespan` | `app` | L62–71 | Initializes DB tables, registers crash hooks, and runs the periodic DB health watchdog. |
| `async unhandled_exception_handler` | `request, exc` | L111–158 | Catches unhandled route exceptions, classifies DB connectivity failures vs application crashes, |
| `async health_check` | `` | L180–189 | — |
| `async health_db` | `` | L193–199 | — |
| `async system_db_status` | `` | L203–261 | — |
| `system_alerts_status` | `current_user` | L272–283 | Returns active DB/crash alerting configuration and health watchdog state. |
| `trigger_test_system_alert` | `req, current_user` | L287–333 | Triggers a controlled test alert (`db_down`, `app_crash`, or `db_recovered`) to verify |
| `get_latest_email_preview` | `` | L343–356 | — |
| `get_email_template_preview` | `mail_type` | L361–374 | Browser-renderable preview for each email type: |
| `get_system_email_config` | `current_user` | L378–409 | Returns non-sensitive Bank SMTP relay configuration, 5 sender IDs, and per-flow toggle status. |
| `async serve_index` | `` | L432–442 | — |
| `async serve_catch_all` | `full_path` | L446–472 | — |

##### Imports

- `logging`
- `os`
- `sys`
- `traceback`
- `from pathlib import Path`
- `from contextlib import asynccontextmanager`
- `from fastapi import Depends, FastAPI, Request`
- `from fastapi.middleware.cors import CORSMiddleware`
- `from fastapi.staticfiles import StaticFiles`
- `from fastapi.responses import FileResponse, JSONResponse`
- `from pydantic import BaseModel`
- `from starlette.exceptions import HTTPException`
- `from app.core import config`
- `from app.database.engine import init_db, check_oracle_health, check_mssql_health, oracle_engine, mssql_engine, connection_url, _mask_connection_url`
- `from app.api.deps.dependencies import verify_admin_permission`
- `from app.api.routes import auth, users, aggregators, applications, helpdesk, audit, annexures, notifications, ...`
- `from app.middleware.audit_middleware import GlobalAuditMiddleware`
- `from app.middleware.crypto_middleware import EndToEndCryptoMiddleware`
- `from app.middleware.security_headers_middleware import BankingSecurityHeadersMiddleware`
- `from app.services.alert_service import AlertService, db_health_monitor, install_process_crash_hooks, is_database_exception, notify_app_crash, notify_db_down, notify_db_recovered`
- `from fastapi.responses import HTMLResponse`

---

#### `backend/app/middleware/audit_middleware.py`

| Property | Value |
| --- | --- |
| **Source File** | [audit_middleware.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/middleware/audit_middleware.py) |
| **Repository Path** | `backend/app/middleware/audit_middleware.py` |
| **Architecture Tier** | Tier 2 — API Controller & Middleware Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 58 |
| **Size** | 2,128 bytes |

##### Classes

- **`GlobalAuditMiddleware(BaseHTTPMiddleware)`** (lines 8–57): —
  - `async def dispatch(self, request, call_next)` (L9–57)

##### Imports

- `from starlette.middleware.base import BaseHTTPMiddleware`
- `from fastapi import Request`
- `time`
- `from datetime import datetime`
- `from app.database.engine import SessionLocal`
- `from app.model.models import ApplicationAuditLogInDB`

---

#### `backend/app/middleware/crypto_middleware.py`

| Property | Value |
| --- | --- |
| **Source File** | [crypto_middleware.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/middleware/crypto_middleware.py) |
| **Repository Path** | `backend/app/middleware/crypto_middleware.py` |
| **Architecture Tier** | Tier 2 — API Controller & Middleware Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 233 |
| **Size** | 11,421 bytes |

##### Overview

Central Bank of India - Payment Aggregator & RFQ Portal (PAPG)

##### Module Docstring

```text
Central Bank of India - Payment Aggregator & RFQ Portal (PAPG)
End-to-End API Request & Response Encryption Middleware (AES-256-GCM)

Automatically intercepts:
1. Incoming encrypted request payloads -> Decrypts before route handlers execute.
2. Outgoing response payloads -> Encrypts before returning to client.
```

##### Classes

- **`EndToEndCryptoMiddleware(BaseHTTPMiddleware)`** (lines 48–233): FastAPI / Starlette Middleware providing transparent AES-256-GCM payload encryption
  - `async def dispatch(self, request, call_next)` (L54–233): Intercepts each HTTP request/response cycle:

##### Imports

- `json`
- `logging`
- `from typing import Callable`
- `from starlette.middleware.base import BaseHTTPMiddleware`
- `from starlette.requests import Request`
- `from starlette.responses import Response, JSONResponse`
- `from starlette.types import Message`
- `from app.core.encryption import encrypt_data, decrypt_data, CIPHER_PREFIX`
- `from app.core import config`

---

#### `backend/app/middleware/security_headers_middleware.py`

| Property | Value |
| --- | --- |
| **Source File** | [security_headers_middleware.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/middleware/security_headers_middleware.py) |
| **Repository Path** | `backend/app/middleware/security_headers_middleware.py` |
| **Architecture Tier** | Tier 2 — API Controller & Middleware Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 66 |
| **Size** | 2,687 bytes |

##### Overview

Central Bank of India - Payment Aggregator & RFQ Portal (PAPG)

##### Module Docstring

```text
Central Bank of India - Payment Aggregator & RFQ Portal (PAPG)
Banking Security Headers Middleware (RBI & CERT-In Compliant)

Injects mandatory security headers for banking infrastructure:
- Anti-Clickjacking (X-Frame-Options: DENY)
- Anti-MIME Sniffing (X-Content-Type-Options: nosniff)
- Cross-Site Scripting Protection (X-XSS-Protection: 1; mode=block)
- Referrer Policy (strict-origin-when-cross-origin)
- HTTP Strict Transport Security (HSTS)
- Financial Cache-Control on sensitive endpoints
- Content Security Policy (CSP)
```

##### Classes

- **`BankingSecurityHeadersMiddleware(BaseHTTPMiddleware)`** (lines 22–66): Middleware to append RBI & CERT-In compliant HTTP security headers to all responses.
  - `async def dispatch(self, request, call_next)` (L27–66)

##### Imports

- `from typing import Callable`
- `from starlette.middleware.base import BaseHTTPMiddleware`
- `from starlette.requests import Request`
- `from starlette.responses import Response`
- `from app.core import config`

---

#### `backend/app/model/models.py`

| Property | Value |
| --- | --- |
| **Source File** | [models.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/model/models.py) |
| **Repository Path** | `backend/app/model/models.py` |
| **Architecture Tier** | Tier 3 — Data Access / Persistence Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 506 |
| **Size** | 20,289 bytes |

##### Database Tables Defined

###### `users` (Model `User`, line 6)

| Column | Type | Attributes |
| --- | --- | --- |
| `id` | `Integer` | primary_key=True |
| `username` | `String(255)` | unique=True |
| `hashed_password` | `String(255)` | nullable=True |

###### `payment_aggregators` (Model `PaymentAggregatorInDB`, line 20)

| Column | Type | Attributes |
| --- | --- | --- |
| `id` | `Integer` | primary_key=True |
| `aggregatorId` | `Integer` | — |
| `aggregatorName` | `String(255)` | — |
| `createdAt` | `String(255)` | — |
| `endDate` | `String(255)` | — |
| `isDeleted` | `Boolean` | default=False |
| `applicationId` | `Integer` | — |
| `totalEstimatedTransactions` | `Float` | — |
| `totalAggregateAmount` | `Float` | — |
| `totalGrossAmount` | `Float` | — |
| `totalVendorShare` | `Float` | — |
| `totalExpectedRevenue` | `Float` | — |
| `status` | `String(255)` | — |
| `quoteStatus` | `String(255)` | — |
| `sumOfRate` | `Float` | nullable=True |
| `email` | `String(255)` | nullable=True |
| `avgTransactionYearly` | `Float` | nullable=True |
| `avgTransactionSize` | `Float` | nullable=True |
| `category` | `String(255)` | nullable=True |

###### `manage_aggregators` (Model `ManageAggregatorInDB`, line 42)

| Column | Type | Attributes |
| --- | --- | --- |
| `aggregatorId` | `Integer` | primary_key=True |
| `aggregatorName` | `String(255)` | — |
| `contactPersonName` | `String(255)` | — |
| `email` | `String(255)` | — |
| `mobileNo` | `BigInteger` | — |
| `location` | `String(255)` | — |
| `services` | `String(255)` | — |
| `alternateEmail` | `String(255)` | nullable=True |
| `status` | `String(50)` | default='active', nullable=True |
| `isDeleted` | `Boolean` | default=False |
| `hashedPassword` | `String(255)` | nullable=True |
| `mustResetPassword` | `Boolean` | default=True, nullable=True |
| `failedLoginAttempts` | `Integer` | default=0, nullable=True |
| `lockedUntil` | `DateTime(timezone=True)` | nullable=True |
| `lastLoginAt` | `DateTime(timezone=True)` | nullable=True |
| `lastLoginIp` | `String(255)` | nullable=True |
| `createdAt` | `DateTime(timezone=True)` | nullable=True |

###### `applications` (Model `ApplicationsInDB`, line 119)

| Column | Type | Attributes |
| --- | --- | --- |
| `applicationId` | `Integer` | primary_key=True |
| `userType` | `String(1020)` | nullable=True |
| `customerName` | `String(1020)` | nullable=True |
| `accountNo` | `BigInteger` | nullable=True |
| `averageBalance` | `BigInteger` | nullable=True |
| `email` | `String(1020)` | nullable=True |
| `mobileNo` | `BigInteger` | nullable=True |
| `address` | `String(1020)` | nullable=True |
| `integrateWith` | `String(1020)` | nullable=True |
| `category` | `String(1020)` | nullable=True |
| `businessCategory` | `String(255)` | nullable=True |
| `customerAcceptanceRequired` | `Boolean` | default=True, nullable=True |
| `poMailStatus` | `String(50)` | default='PENDING', nullable=True |
| `poMailSentAt` | `DateTime(timezone=True)` | nullable=True |
| `poMailRecipient` | `String(255)` | nullable=True |
| `rejectedBy` | `String(255)` | nullable=True |
| `rejectedRole` | `String(50)` | nullable=True |
| `rejectedDate` | `DateTime(timezone=True)` | nullable=True |
| `avgTransactionYearly` | `BigInteger` | nullable=True |
| `avgTransactionSize` | `BigInteger` | nullable=True |
| `accountBalanceToday` | `BigInteger` | nullable=True |
| `customerApplicationFile` | `Integer` | nullable=True |
| `status` | `String(1020)` | nullable=True |
| `rhRecommendationFile` | `Integer` | nullable=True |
| `rhRecommendationType` | `String(100)` | nullable=True |
| `rhRecommendationRemarks` | `String(1020)` | nullable=True |
| `zhRecommendationFile` | `Integer` | nullable=True |
| `zhRecommendationType` | `String(100)` | nullable=True |
| `zhRecommendationRemarks` | `String(1020)` | nullable=True |
| `brRecommendationFile` | `Integer` | nullable=True |
| `brRecommendationType` | `String(100)` | nullable=True |
| `brRecommendationRemarks` | `String(1020)` | nullable=True |
| `customerAcceptanceFile` | `Integer` | nullable=True |
| `kycFile` | `Integer` | nullable=True |
| `kycDocumentType` | `String(1020)` | nullable=True |
| `projection` | `String(1020)` | nullable=True |
| `isApplicationSubmittedBR` | `Boolean` | nullable=True |
| `isReviewByRO` | `Boolean` | nullable=True |
| `isReviewByZO` | `Boolean` | nullable=True |
| `isReviewByCO` | `Boolean` | nullable=True |
| `isProjectionAdded` | `Boolean` | nullable=True |
| `isAggregatorAdded` | `Boolean` | nullable=True |
| `isQuoteAddedPA` | `Boolean` | nullable=True |
| `isQuoteReviewCO` | `Boolean` | nullable=True |
| `isMarkUpAddedCO` | `Boolean` | nullable=True |
| `isQuoteAcceptRO` | `Boolean` | nullable=True |
| `isQuoteAcceptReviewByCO` | `Boolean` | nullable=True |
| `isFinalApproved` | `Boolean` | nullable=True |
| `isDeleted` | `Boolean` | nullable=True |
| `totalAnnualTransaction` | `BigInteger` | nullable=True |
| `totalBankCollection` | `BigInteger` | nullable=True |
| `aggregateDepositAmt` | `BigInteger` | nullable=True |
| `finalizedAggregatorId` | `Integer` | nullable=True |
| `finalizedAggregatorName` | `String(1020)` | nullable=True |
| `purchaseOrderId` | `Integer` | nullable=True |
| `createdByBRId` | `String(1020)` | nullable=True |
| `approvedByROId` | `String(1020)` | nullable=True |
| `approvedByZOId` | `String(1020)` | nullable=True |
| `approvedByCOId` | `String(1020)` | nullable=True |
| `approvedByQuoteId` | `String(1020)` | nullable=True |
| `selectedAggregatorId` | `Integer` | nullable=True |
| `selectedAggregatorName` | `String(1020)` | nullable=True |
| `reasonOfRejection` | `String(1020)` | nullable=True |
| `regionId` | `Integer` | nullable=True |
| `branchId` | `Integer` | nullable=True |
| `zoneId` | `Integer` | nullable=True |
| `createdAt` | `DateTime(timezone=True)` | — |
| `rccMailId` | `String(1020)` | nullable=True |
| `rccMobileNo` | `BigInteger` | nullable=True |
| `rccContactPersonName` | `String(1020)` | nullable=True |
| `authorisedPersonName` | `String(1020)` | nullable=True |
| `authorisedPersonDesignation` | `String(1020)` | nullable=True |
| `branchName` | `String(1020)` | nullable=True |
| `regionName` | `String(1020)` | nullable=True |
| `zoneName` | `String(1020)` | nullable=True |
| `currentQuoteVersion` | `Integer` | default=1 |
| `isNegotiationRequested` | `Boolean` | default=False |
| `negotiationRemarks` | `String(1020)` | nullable=True |
| `negotiationRequestedBy` | `String(255)` | nullable=True |
| `negotiationRequestedDate` | `DateTime(timezone=True)` | nullable=True |
| `approvedByRODate` | `DateTime(timezone=True)` | nullable=True |
| `approvedByCODate` | `DateTime(timezone=True)` | nullable=True |
| `quoteAddedPADate` | `DateTime(timezone=True)` | nullable=True |
| `quoteReviewCODate` | `DateTime(timezone=True)` | nullable=True |
| `quoteAcceptRODate` | `DateTime(timezone=True)` | nullable=True |
| `finalApprovedDate` | `DateTime(timezone=True)` | nullable=True |

###### `projection_details` (Model `ProjectionDetailsInDB`, line 208)

| Column | Type | Attributes |
| --- | --- | --- |
| `id` | `Integer` | primary_key=True |
| `transactionCount` | `String(255)` | nullable=True |
| `transactionValue` | `String(255)` | nullable=True |
| `transactionType` | `String(255)` | nullable=True |
| `transactionTypePercent` | `String(255)` | nullable=True |
| `isIB` | `Boolean` | nullable=True |
| `estimatedTransactions` | `Float` | nullable=True |
| `aggregateAmount` | `Float` | nullable=True |
| `rate` | `Float` | nullable=True |
| `unit` | `String(255)` | nullable=True |
| `chargesProposed` | `Float` | nullable=True |
| `grossAmount` | `Float` | nullable=True |
| `vendorShare` | `Float` | nullable=True |
| `expectedRevenue` | `Float` | nullable=True |
| `isDeleted` | `Boolean` | nullable=True |
| `applicationId` | `Integer` | nullable=True |
| `aggregatorId` | `Integer` | nullable=True |
| `order` | `Integer` | nullable=True |
| `allow` | `Boolean` | nullable=True |
| `bankUnit` | `String(255)` | nullable=True |
| `quoteVersion` | `Integer` | default=1 |
| `revisionRemarks` | `String(1020)` | nullable=True |
| `createdAt` | `DateTime(timezone=True)` | — |

###### `files` (Model `FileStoreInDB`, line 234)

| Column | Type | Attributes |
| --- | --- | --- |
| `fileId` | `Integer` | primary_key=True |
| `filename` | `String(256)` | — |
| `content_type` | `String(128)` | — |
| `uploaded_at` | `DateTime` | default=datetime.now |
| `file_contents` | `LargeBinary` | — |
| `file_size` | `Integer` | — |

###### `helpdesk` (Model `HelpDesk`, line 243)

| Column | Type | Attributes |
| --- | --- | --- |
| `id` | `Integer` | primary_key=True |
| `ticketName` | `String(150)` | — |
| `customerName` | `String(150)` | nullable=True |
| `branchName` | `String(150)` | nullable=True |
| `zoneName` | `String(150)` | nullable=True |
| `regionName` | `String(150)` | nullable=True |
| `accountNo` | `BigInteger` | nullable=True |
| `customerEmail` | `String(150)` | nullable=True |
| `customerMobileNo` | `BigInteger` | nullable=True |
| `description` | `Text` | nullable=True |
| `priority` | `String(50)` | nullable=True |
| `status` | `String(50)` | nullable=True |
| `createdAt` | `DateTime` | — |
| `updatedAt` | `DateTime` | — |
| `applicationNo` | `Integer` | nullable=True |
| `chats` | `Text` | nullable=True |
| `remark` | `Text` | nullable=True |
| `attachmentUrl` | `String(512)` | nullable=True |
| `attachmentName` | `String(256)` | nullable=True |
| `attachments` | `Text` | nullable=True |
| `changedFields` | `Text` | nullable=True |
| `targetOffice` | `String(50)` | default='BO', nullable=True |
| `queryType` | `String(100)` | default='APPLICATION_QUERY', nullable=True |
| `raisedById` | `String(100)` | nullable=True |
| `raisedByUsername` | `String(100)` | nullable=True |
| `raisedByName` | `String(255)` | nullable=True |
| `raisedByRole` | `String(50)` | nullable=True |
| `raisedByDesignation` | `String(255)` | nullable=True |
| `raisedByDepartment` | `String(255)` | nullable=True |
| `raisedByOffice` | `String(255)` | nullable=True |
| `raisedByEmail` | `String(255)` | nullable=True |
| `raisedByPhone` | `String(50)` | nullable=True |
| `lastReplyById` | `String(100)` | nullable=True |
| `lastReplyByUsername` | `String(100)` | nullable=True |
| `lastReplyByName` | `String(255)` | nullable=True |
| `lastReplyByRole` | `String(50)` | nullable=True |
| `lastReplyAt` | `DateTime` | nullable=True |
| `pendingForRole` | `String(50)` | nullable=True |
| `isReadByTarget` | `Boolean` | default=False, nullable=True |
| `readByUserId` | `String(100)` | nullable=True |
| `readByName` | `String(255)` | nullable=True |
| `readAt` | `DateTime` | nullable=True |

###### `employees` (Model `EmployeeInDB`, line 291)

| Column | Type | Attributes |
| --- | --- | --- |
| `id` | `Integer` | primary_key=True |
| `name` | `String(255)` | nullable=False |
| `email` | `String(255)` | nullable=True |
| `phone` | `String(50)` | nullable=True |
| `designation` | `String(255)` | nullable=True |
| `grade` | `String(50)` | nullable=True |
| `department` | `String(255)` | nullable=True |
| `dept_cd` | `String(50)` | nullable=True |
| `location_type` | `String(20)` | default='BO', nullable=False |
| `branch_id` | `Integer` | nullable=True |
| `branch_name` | `String(255)` | nullable=True |
| `region_id` | `Integer` | nullable=True |
| `region_name` | `String(255)` | nullable=True |
| `zone_id` | `Integer` | nullable=True |
| `zone_name` | `String(255)` | nullable=True |
| `is_active` | `String(5)` | default='Y', nullable=False |
| `password_hash` | `String(255)` | nullable=True |

###### `VEmployeeAllDetails` (Model `VEmployeeAllDetailsInDB`, line 438)

| Column | Type | Attributes |
| --- | --- | --- |
| `Name` | `String` | — |
| `EmployeeId` | `Integer` | primary_key=True |
| `Branch_Name` | `String` | — |
| `LocationType` | `String` | — |
| `Locationid` | `Integer` | — |
| `RegionId` | `Integer` | — |
| `Region_Name` | `String` | — |
| `ZoneId` | `Integer` | — |
| `Zone_Name` | `String` | — |
| `email_addr` | `String` | — |
| `phone` | `String` | — |
| `deptDescription` | `String` | — |
| `Designation` | `String` | — |
| `GRADE` | `String` | — |
| `Active` | `String` | — |
| `deptCd` | `String` | — |

###### `application_audit_logs` (Model `ApplicationAuditLogInDB`, line 458)

| Column | Type | Attributes |
| --- | --- | --- |
| `id` | `Integer` | primary_key=True |
| `applicationId` | `Integer` | nullable=True |
| `action` | `String(255)` | nullable=False |
| `stage` | `String(255)` | nullable=True |
| `performedBy` | `String(255)` | nullable=True |
| `userRole` | `String(255)` | nullable=True |
| `details` | `String(2000)` | nullable=True |
| `ipAddress` | `String(255)` | nullable=True |
| `createdAt` | `DateTime(timezone=True)` | — |

###### `app_notifications` (Model `NotificationInDB`, line 470)

| Column | Type | Attributes |
| --- | --- | --- |
| `id` | `Integer` | primary_key=True |
| `applicationId` | `Integer` | nullable=True |
| `title` | `String(255)` | nullable=False |
| `message` | `String(1020)` | nullable=False |
| `type` | `String(50)` | default='info' |
| `stage` | `String(100)` | nullable=True |
| `targetRole` | `String(50)` | nullable=True |
| `targetUserId` | `String(255)` | nullable=True |
| `branchName` | `String(255)` | nullable=True |
| `regionName` | `String(255)` | nullable=True |
| `zoneName` | `String(255)` | nullable=True |
| `isRead` | `Boolean` | default=False |
| `createdAt` | `DateTime(timezone=True)` | — |

###### `aggregator_audit_logs` (Model `AggregatorAuditLogInDB`, line 486)

| Column | Type | Attributes |
| --- | --- | --- |
| `id` | `Integer` | primary_key=True |
| `aggregatorId` | `Integer` | nullable=True |
| `aggregatorName` | `String(255)` | nullable=True |
| `action` | `String(255)` | nullable=False |
| `performedBy` | `String(255)` | nullable=True |
| `userRole` | `String(50)` | nullable=True |
| `details` | `String(2000)` | nullable=True |
| `ipAddress` | `String(255)` | nullable=True |
| `createdAt` | `DateTime(timezone=True)` | — |

##### Classes

- **`User(Base)`** (lines 6–18): —
  - `def hashedPassword(self)` (L13–14)
  - `def hashedPassword(self, value)` (L17–18)
- **`PaymentAggregatorInDB(Base)`** (lines 20–40): —
- **`ManageAggregatorInDB(Base)`** (lines 42–117): —
  - `def hashed_password(self)` (L64–65)
  - `def hashed_password(self, value)` (L68–69)
  - `def must_reset_password(self)` (L72–73)
  - `def must_reset_password(self, value)` (L76–77)
  - `def failed_login_attempts(self)` (L80–81)
  - `def failed_login_attempts(self, value)` (L84–85)
  - `def locked_until(self)` (L88–89)
  - `def locked_until(self, value)` (L92–93)
  - `def last_login_at(self)` (L96–97)
  - `def last_login_at(self, value)` (L100–101)
  - `def last_login_ip(self)` (L104–105)
  - `def last_login_ip(self, value)` (L108–109)
  - `def created_at(self)` (L112–113)
  - `def created_at(self, value)` (L116–117)
- **`ApplicationsInDB(Base)`** (lines 119–206): —
- **`ProjectionDetailsInDB(Base)`** (lines 208–232): —
- **`FileStoreInDB(Base)`** (lines 234–241): —
- **`HelpDesk(Base)`** (lines 243–289): —
- **`EmployeeInDB(Base)`** (lines 291–435): Standard Employee Model for Central Bank of India staff directory.
  - `def EmployeeId(self)` (L318–319)
  - `def EmployeeId(self, val)` (L322–323)
  - `def Name(self)` (L326–327)
  - `def Name(self, val)` (L330–331)
  - `def LocationType(self)` (L334–335)
  - `def LocationType(self, val)` (L338–339)
  - `def Locationid(self)` (L342–343)
  - `def Locationid(self, val)` (L346–347)
  - `def Branch_Name(self)` (L350–351)
  - `def Branch_Name(self, val)` (L354–355)
  - `def RegionId(self)` (L358–359)
  - `def RegionId(self, val)` (L362–363)
  - `def Region_Name(self)` (L366–367)
  - `def Region_Name(self, val)` (L370–371)
  - `def ZoneId(self)` (L374–375)
  - `def ZoneId(self, val)` (L378–379)
  - `def Zone_Name(self)` (L382–383)
  - `def Zone_Name(self, val)` (L386–387)
  - `def email_addr(self)` (L390–391)
  - `def email_addr(self, val)` (L394–395)
  - `def deptDescription(self)` (L398–399)
  - `def deptDescription(self, val)` (L402–403)
  - `def deptCd(self)` (L406–407)
  - `def deptCd(self, val)` (L410–411)
  - `def Designation(self)` (L414–415)
  - `def Designation(self, val)` (L418–419)
  - `def GRADE(self)` (L422–423)
  - `def GRADE(self, val)` (L426–427)
  - `def Active(self)` (L430–431)
  - `def Active(self, val)` (L434–435)
- **`VEmployeeAllDetailsInDB(MSSQLBase)`** (lines 438–456): —
- **`ApplicationAuditLogInDB(Base)`** (lines 458–468): —
- **`NotificationInDB(Base)`** (lines 470–484): —
- **`AggregatorAuditLogInDB(Base)`** (lines 486–496): —

##### Imports

- `from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, Sequence, LargeBinary, ...`
- `from sqlalchemy.sql import func`
- `from datetime import datetime`
- `from app.database.engine import Base, MSSQLBase`

---

#### `backend/app/repository/__init__.py`

| Property | Value |
| --- | --- |
| **Source File** | [__init__.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/repository/__init__.py) |
| **Repository Path** | `backend/app/repository/__init__.py` |
| **Architecture Tier** | Tier 3 — Data Access / Persistence Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 1 |
| **Size** | 21 bytes |

---

#### `backend/app/repository/application_repo.py`

| Property | Value |
| --- | --- |
| **Source File** | [application_repo.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/repository/application_repo.py) |
| **Repository Path** | `backend/app/repository/application_repo.py` |
| **Architecture Tier** | Tier 3 — Data Access / Persistence Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 42 |
| **Size** | 1,650 bytes |

##### Overview

ApplicationRepository — Tier 3 (Data Access Layer) for ApplicationsInDB.

##### Classes

- **`ApplicationRepository(BaseRepository[ApplicationsInDB])`** (lines 11–42): Encapsulates scoped queries and persistence for merchant applications.
  - `def __init__(self, db)` (L14–15)
  - `def get_by_id(self, application_id)` (L17–18)
  - `def list_scoped(self, role, branch_id, region_id, zone_id, include_deleted)` (L20–42)

##### Imports

- `from typing import List, Optional`
- `from sqlalchemy.orm import Session`
- `from sqlalchemy import or_`
- `from app.model.models import ApplicationsInDB`
- `from app.repository.base_repo import BaseRepository`

---

#### `backend/app/repository/auth_repo.py`

| Property | Value |
| --- | --- |
| **Source File** | [auth_repo.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/repository/auth_repo.py) |
| **Repository Path** | `backend/app/repository/auth_repo.py` |
| **Architecture Tier** | Tier 3 — Data Access / Persistence Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 79 |
| **Size** | 3,333 bytes |

##### Classes

- **`LDAPAuthRepository`** (lines 9–79): —
  - `def authenticate(self, username, password)` (L10–79): Authenticate user against LDAP / Active Directory.

##### Imports

- `logging`
- `from ldap3 import Server, Connection, ALL`
- `from ldap3.core.exceptions import LDAPBindError, LDAPSocketOpenError, LDAPException`
- `from app.core import config`

---

#### `backend/app/repository/base_repo.py`

| Property | Value |
| --- | --- |
| **Source File** | [base_repo.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/repository/base_repo.py) |
| **Repository Path** | `backend/app/repository/base_repo.py` |
| **Architecture Tier** | Tier 3 — Data Access / Persistence Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 52 |
| **Size** | 1,660 bytes |

##### Overview

Generic SQLAlchemy BaseRepository for Tier 3 (Data Access Layer).

##### Classes

- **`BaseRepository(Generic[ModelType])`** (lines 9–52): Provides reusable CRUD operations over a SQLAlchemy session.
  - `def __init__(self, db, model)` (L12–14)
  - `def get_by_pk(self, pk_column, value)` (L16–17)
  - `def list_all(self, order_by, limit)` (L19–25)
  - `def add(self, entity, commit)` (L27–32)
  - `def update(self, entity, data, commit)` (L34–41)
  - `def delete(self, entity, commit)` (L43–46)
  - `def commit(self)` (L48–49)
  - `def rollback(self)` (L51–52)

##### Imports

- `from typing import Generic, List, Optional, Type, TypeVar`
- `from sqlalchemy.orm import Session`

---

#### `backend/app/repository/employee_repo.py`

| Property | Value |
| --- | --- |
| **Source File** | [employee_repo.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/repository/employee_repo.py) |
| **Repository Path** | `backend/app/repository/employee_repo.py` |
| **Architecture Tier** | Tier 3 — Data Access / Persistence Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 54 |
| **Size** | 2,049 bytes |

##### Classes

- **`EmployeeRepository`** (lines 10–54): —
  - `def __init__(self, db)` (L11–12)
  - `def get_by_id(self, employee_id)` (L14–54)

##### Imports

- `logging`
- `from typing import Optional, Union`
- `from sqlalchemy.orm import Session`
- `from sqlalchemy import or_`
- `from app.model.models import EmployeeInDB, VEmployeeAllDetailsInDB`

---

#### `backend/app/repository/helpdesk_repo.py`

| Property | Value |
| --- | --- |
| **Source File** | [helpdesk_repo.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/repository/helpdesk_repo.py) |
| **Repository Path** | `backend/app/repository/helpdesk_repo.py` |
| **Architecture Tier** | Tier 3 — Data Access / Persistence Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 47 |
| **Size** | 1,585 bytes |

##### Overview

HelpDeskRepository — Tier 3 (Data Access Layer) for HelpDesk query tickets.

##### Classes

- **`HelpDeskRepository(BaseRepository[HelpDesk])`** (lines 11–47): Encapsulates persistence and read-receipt lookups for query tickets.
  - `def __init__(self, db)` (L14–15)
  - `def get_by_id(self, ticket_id)` (L17–18)
  - `def list_by_application(self, application_no)` (L20–26)
  - `def list_unread_for_role(self, role)` (L28–35)
  - `def mark_ticket_read(self, ticket, user_id, user_name)` (L37–47)

##### Imports

- `from datetime import datetime`
- `from typing import List, Optional`
- `from sqlalchemy.orm import Session`
- `from app.model.models import HelpDesk`
- `from app.repository.base_repo import BaseRepository`

---

#### `backend/app/repository/location_repo.py`

| Property | Value |
| --- | --- |
| **Source File** | [location_repo.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/repository/location_repo.py) |
| **Repository Path** | `backend/app/repository/location_repo.py` |
| **Architecture Tier** | Tier 3 — Data Access / Persistence Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 28 |
| **Size** | 933 bytes |

##### Classes

- **`LocationRepository`** (lines 8–28): —
  - `def __init__(self, db)` (L9–11)
  - `def execute_load_zone_region_branch_details(self)` (L13–28): Execute location retrieval via LocationLookup.

##### Imports

- `logging`
- `from typing import List, Optional`
- `from sqlalchemy.orm import Session`
- `from app.utils.location_lookup import LocationLookup`

---

#### `backend/app/schemas/schemas.py`

| Property | Value |
| --- | --- |
| **Source File** | [schemas.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/schemas/schemas.py) |
| **Repository Path** | `backend/app/schemas/schemas.py` |
| **Architecture Tier** | Tier 2 — API Controller & Middleware Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 429 |
| **Size** | 15,548 bytes |

##### Classes

- **`Base64Request(BaseModel)`** (lines 4–5): —
- **`LoginRequest(BaseModel)`** (lines 7–9): —
- **`UserCreate(BaseModel)`** (lines 11–13): —
- **`UserResponse(BaseModel)`** (lines 15–20): —
- **`Token(BaseModel)`** (lines 22–24): —
- **`TokenData(BaseModel)`** (lines 26–27): —
- **`DevLoginRequest(BaseModel)`** (lines 29–33): —
- **`PaymentAggregator(BaseModel)`** (lines 35–56): —
- **`PaymentAggregatorUpdate(BaseModel)`** (lines 58–72): —
- **`ManageAggregator(BaseModel)`** (lines 74–86): —
- **`ManageAggregatorUpdate(BaseModel)`** (lines 88–100): —
- **`Applications(BaseModel)`** (lines 102–186): —
- **`ApplicationsUpdate(BaseModel)`** (lines 188–276): —
- **`ProjectionDetails(BaseModel)`** (lines 278–303): —
- **`ProjectionDetailsUpdate(BaseModel)`** (lines 305–326): —
- **`HelpDeskBase(BaseModel)`** (lines 328–358): —
- **`HelpDeskUpdate(BaseModel)`** (lines 360–390): —
- **`HelpDeskCreate(HelpDeskBase)`** (lines 392–393): —
- **`HelpDeskResponse(HelpDeskBase)`** (lines 395–398): —
- **`AuditLogCreate(BaseModel)`** (lines 400–407): —
- **`AuditLogResponse(AuditLogCreate)`** (lines 409–413): —
- **`AggregatorAuditLogCreate(BaseModel)`** (lines 415–422): —
- **`AggregatorAuditLogResponse(AggregatorAuditLogCreate)`** (lines 424–428): —

##### Imports

- `from pydantic import BaseModel`
- `from typing import Optional, Any`

---

#### `backend/app/services/alert_service.py`

| Property | Value |
| --- | --- |
| **Source File** | [alert_service.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/services/alert_service.py) |
| **Repository Path** | `backend/app/services/alert_service.py` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 388 |
| **Size** | 15,489 bytes |

##### Overview

Central Bank of India - Payment Aggregator Portal (PAPG)

##### Module Docstring

```text
Central Bank of India - Payment Aggregator Portal (PAPG)
System Health, Database Outage & Application Crash Alert Service

Detects and dispatches sanitized diagnostic emails whenever:
1. The primary database (Oracle / SQLite) or monitored secondary DB becomes unreachable.
2. A previously down database recovers back to online status.
3. An unhandled exception / application crash occurs in an API route or background thread.
```

##### Classes

- **`AlertService`** (lines 80–191): Thread-safe system incident alert dispatcher with per-incident cooldown throttling
  - `def clear_cooldown(cls, incident_key)` (L90–96): Clears cached cooldown timestamps (primarily for testing or manual reset).
  - `def _should_dispatch(cls, incident_key, bypass_cooldown)` (L99–113): Checks and updates per-incident cooldown state atomically.
  - `def send_incident_alert(cls, incident_type, component, error_summary, traceback_text, endpoint, db_target, async_dispatch, bypass_cooldown)` (L116–191): Formats and dispatches a system health or crash incident alert email.
- **`DatabaseHealthMonitor`** (lines 256–345): Periodic background health watchdog that monitors database connectivity and
  - `def __init__(self)` (L262–266)
  - `def check_once(self)` (L268–321): Executes a single health probe against primary DB (and optional employee DB),
  - `def start(self, interval_seconds)` (L323–339): Starts the background DB watchdog thread if not already running.
  - `def stop(self)` (L341–345): Signals the background DB watchdog thread to stop cleanly on shutdown.

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `mask_sensitive_text` | `raw` | L37–46 | Redacts embedded database passwords and Bearer tokens from diagnostic strings |
| `is_database_exception` | `exc` | L49–77 | Inspects an exception and its cause chain to determine whether it represents |
| `notify_db_down` | `component, error, db_target, endpoint, traceback_text, async_dispatch` | L194–213 | Convenience helper to report primary or employee DB connectivity failure. |
| `notify_db_recovered` | `component, db_target, async_dispatch, bypass_cooldown` | L216–232 | Convenience helper to report recovery after a database outage. |
| `notify_app_crash` | `exc, component, endpoint, traceback_text, async_dispatch, bypass_cooldown` | L235–253 | Convenience helper to report unhandled server or process exceptions. |
| `install_process_crash_hooks` | `` | L354–388 | Registers global `sys.excepthook` and `threading.excepthook` handlers so uncaught |

##### Imports

- `logging`
- `re`
- `sys`
- `threading`
- `time`
- `traceback`
- `from datetime import datetime`
- `from typing import Any, Callable, Dict, Optional`
- `from sqlalchemy.exc import DisconnectionError, InterfaceError, OperationalError`
- `from app.core import config`
- `from app.services.email_service import EmailService`
- `from app.services.email_templates import render_system_incident_email`

---

#### `backend/app/services/application_service.py`

| Property | Value |
| --- | --- |
| **Source File** | [application_service.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/services/application_service.py) |
| **Repository Path** | `backend/app/services/application_service.py` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 44 |
| **Size** | 1,623 bytes |

##### Overview

ApplicationService — Tier 2 (Business Logic Layer) for merchant applications.

##### Classes

- **`ApplicationService`** (lines 10–44): Coordinates role-scoped application retrieval and updates via ApplicationRepository.
  - `def __init__(self, db)` (L13–14)
  - `def get_application(self, application_id)` (L16–17)
  - `def list_applications_for_user(self, current_user)` (L19–34)
  - `def create_application(self, payload)` (L36–38)
  - `def update_application(self, application_id, updates)` (L40–44)

##### Imports

- `from typing import Any, List, Optional`
- `from sqlalchemy.orm import Session`
- `from app.model.models import ApplicationsInDB`
- `from app.repository.application_repo import ApplicationRepository`

---

#### `backend/app/services/auth_service.py`

| Property | Value |
| --- | --- |
| **Source File** | [auth_service.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/services/auth_service.py) |
| **Repository Path** | `backend/app/services/auth_service.py` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 192 |
| **Size** | 7,154 bytes |

##### Classes

- **`AuthServiceError(Exception)`** (lines 18–19): —
- **`DatabaseUnavailableError(AuthServiceError)`** (lines 22–23): —
- **`UserNotFoundError(AuthServiceError)`** (lines 26–27): —
- **`AccountInactiveError(AuthServiceError)`** (lines 30–31): —
- **`AccountDeletedError(AuthServiceError)`** (lines 34–35): —
- **`AccountLockedError(AuthServiceError)`** (lines 38–40): —
  - `def __init__(self, message)` (L39–40)
- **`InvalidCredentialsError(AuthServiceError)`** (lines 43–46): —
  - `def __init__(self, message, remaining_attempts)` (L44–46)
- **`AccountSuspendedError(AuthServiceError)`** (lines 49–50): —

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `ldap_authenticate` | `username, password` | L53–62 | Backward-compatible helper for existing dependencies. |
| `_build_employee_details` | `employee, role` | L65–92 | — |
| `login_user` | `username, password, employee_repo, auth_repo, primary_db` | L95–192 | Authenticate user using LDAP (if enabled) or local DB, and load profile strictly from Employee DB. |

##### Imports

- `logging`
- `from datetime import timedelta`
- `from typing import Optional, Union`
- `from sqlalchemy.orm import Session`
- `from app.core.security import create_access_token`
- `from app.core import config`
- `from app.model.models import EmployeeInDB, VEmployeeAllDetailsInDB, User`
- `from app.repository.employee_repo import EmployeeRepository`
- `from app.repository.auth_repo import LDAPAuthRepository`
- `from app.core.aggregator_security import verify_password`

---

#### `backend/app/services/email_service.py`

| Property | Value |
| --- | --- |
| **Source File** | [email_service.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/services/email_service.py) |
| **Repository Path** | `backend/app/services/email_service.py` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 598 |
| **Size** | 24,669 bytes |

##### Overview

Central Bank of India - Payment Aggregator Portal

##### Module Docstring

```text
Central Bank of India - Payment Aggregator Portal
Email Dispatch Service (Passwordless Bank SMTP Relay + Inline CBI Logo + Per-Flow Controls)
```

##### Classes

- **`EmailService`** (lines 88–598): —
  - `def _build_ssl_context(verify_tls)` (L90–96)
  - `def _build_mime_message(from_name, from_email, recipients, cc_list, subject, html_content, text_content, attachments)` (L99–146)
  - `def _dispatch_via_host(cls, target_host, target_port, from_email, all_recipients, msg, use_tls, tls_verify, timeout)` (L149–204): Dispatches email via passwordless Bank SMTP relay (no AUTH / password).
  - `def send_email_with_status(cls, to_emails, subject, html_content, text_content, cc_emails, attachments, from_email, from_name)` (L207–332): Sends an HTML/text email using passwordless Bank SMTP relay settings.
  - `def send_email(cls, to_emails, subject, html_content, text_content, cc_emails, attachments, from_email, from_name)` (L335–360): Sends an HTML/text email using configured passwordless SMTP relay settings.
  - `def send_quote_request_email(cls, aggregator_name, aggregator_email, contact_person, application, end_date_str, projections, custom_data, is_resend)` (L363–409): Dispatches quotation request notification email to a specific Payment Aggregator,
  - `def send_po_issuance_email(cls, aggregator_name, aggregator_email, contact_person, application, po_data, po_docx_bytes)` (L412–450): Dispatches Quote Accepted / PO Award email to the finalized payment aggregator,
  - `def send_quote_regret_email(cls, aggregator_name, aggregator_email, contact_person, application)` (L453–487): Dispatches Quote Rejected / non-selection notification email to competing aggregators,
  - `def send_aggregator_onboarding_email(cls, aggregator_name, contact_person, email, temp_password, portal_url, is_reset)` (L490–529): Dispatches account onboarding / reset credentials email to a Payment Aggregator,
  - `def send_password_reset_confirmation_email(cls, aggregator_name, contact_person, email)` (L532–562): Dispatches security notification confirming password update,
  - `def send_quote_submitted_confirmation_email(cls, aggregator_name, contact_person, email, application, sum_of_rate)` (L565–598): Dispatches acknowledgement email to the aggregator confirming quote submission,

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `snapshot_application` | `application` | L39–62 | Creates a detached, plain-Python snapshot of an ApplicationsInDB ORM instance |
| `snapshot_projections` | `projections` | L65–85 | Converts ORM ProjectionDetailsInDB rows into plain dicts safe for use in |

##### Imports

- `logging`
- `smtplib`
- `ssl`
- `from email.mime.application import MIMEApplication`
- `from email.mime.image import MIMEImage`
- `from email.mime.multipart import MIMEMultipart`
- `from email.mime.text import MIMEText`
- `from email.utils import formataddr`
- `from pathlib import Path`
- `from types import SimpleNamespace`
- `from typing import Any, Dict, List, Optional, Union`
- `from app.core import config`
- `from app.services.email_templates import embed_logo_for_browser_preview, get_cbi_logo_bytes, render_aggregator_onboarding_email, render_password_reset_confirmation_email, render_po_issuance_email, render_quote_regret_email, render_quote_request_email, render_quote_submitted_confirmation_email`

---

#### `backend/app/services/email_templates.py`

| Property | Value |
| --- | --- |
| **Source File** | [email_templates.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/services/email_templates.py) |
| **Repository Path** | `backend/app/services/email_templates.py` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 1223 |
| **Size** | 57,426 bytes |

##### Overview

Central Bank of India - Payment Aggregator Portal (PAPG)

##### Module Docstring

```text
Central Bank of India - Payment Aggregator Portal (PAPG)
Professional Email Templates & Responsive HTML Renderers
```

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `get_cbi_logo_bytes` | `` | L15–33 | Load and cache raw PNG bytes of the official Central Bank of India logo. |
| `get_cbi_logo_base64` | `` | L36–42 | Load and cache base64 encoding of the official Central Bank of India logo. |
| `embed_logo_for_browser_preview` | `html_content` | L45–55 | Replaces inline MIME CID image references (cid:cbi_logo) with base64 data URIs |
| `format_currency_inr` | `value` | L58–66 | Format numeric values as standard INR currency string. |
| `_render_cbi_header` | `stage_badge, stage_color, logo_src` | L69–121 | Renders the standard bilingual Central Bank of India email header with inline logo. |
| `_render_notice_bar` | `title, badge_text, bg_color, border_color, title_color, badge_bg` | L124–150 | Renders an Outlook/Gmail-compatible table-based notice bar. |
| `_render_cbi_footer` | `portal_url` | L153–167 | Renders the standard Central Bank of India email footer. |
| `render_quote_request_email` | `aggregator_name, contact_person, application, end_date_str, portal_url, projections` | L174–429 | Renders official Quotation Request email sent to Payment Aggregators. |
| `render_po_issuance_email` | `aggregator_name, contact_person, application, po_data, portal_url` | L436–539 | Renders clean Quotation Accepted email displaying only Application ID and Quote Outcome Status. |
| `render_quote_regret_email` | `aggregator_name, contact_person, application, portal_url` | L546–654 | Renders clean Quotation Rejected email displaying only Application ID and Quote Outcome Status. |
| `render_aggregator_onboarding_email` | `aggregator_name, contact_person, email, temp_password, portal_url, manager_name` | L661–779 | Renders Onboarding Credentials Email for newly registered Payment Aggregators. |
| `render_password_reset_confirmation_email` | `aggregator_name, contact_person, email, manager_name, manager_dept` | L786–858 | Renders password change confirmation security email. |
| `render_quote_submitted_confirmation_email` | `aggregator_name, contact_person, application, sum_of_rate` | L865–947 | Renders confirmation email when an aggregator submits a quote proposal. |
| `render_system_incident_email` | `incident_type, component, error_summary, environment, timestamp_str, endpoint` | L954–1094 | Renders a clear diagnostic incident email for DB outages, unhandled crashes, |
| `render_email_preview_by_type` | `mail_type, browser_safe` | L1101–1193 | Renders a realistic preview of any portal email type: |
| `generate_all_email_samples` | `output_dir` | L1196–1222 | Generates standalone browser-viewable HTML samples for all mail types in |

##### Imports

- `from typing import Dict, Any, Optional, List`
- `from datetime import datetime`
- `os`
- `base64`

---

#### `backend/app/services/generate_po_service.py`

| Property | Value |
| --- | --- |
| **Source File** | [generate_po_service.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/services/generate_po_service.py) |
| **Repository Path** | `backend/app/services/generate_po_service.py` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 468 |
| **Size** | 22,130 bytes |

##### Overview

Central Bank of India - Payment Aggregator Portal

##### Module Docstring

```text
Central Bank of India - Payment Aggregator Portal
Official Standard Purchase Order (PO) Generator (.docx)
```

##### Classes

- **`PurchaseOrderService`** (lines 19–467): —
  - `def __init__(self)` (L26–27)
  - `def generate_purchase_order(self, data, logo_path)` (L29–48)
  - `def _setup_page_margins(self, doc)` (L53–58)
  - `def _add_logo(self, doc, logo_path)` (L63–69)
  - `def _add_department_header(self, doc)` (L74–86)
  - `def _add_paragraph_border(self, paragraph, top, bottom)` (L88–105)
  - `def _add_meta(self, doc, data)` (L110–137)
  - `def _add_recipient_and_subject(self, doc, data)` (L142–175)
  - `def _add_intro_paragraph(self, doc, data)` (L180–196)
  - `def _add_charges_table(self, doc, data)` (L201–363)
  - `def _format_cell(self, cell, bold, align, size, bg_color)` (L365–380)
  - `def _fmt_val(self, val, is_rate, default)` (L382–397)
  - `def _add_notes_and_instructions(self, doc, data)` (L402–446)
  - `def _add_signatory(self, doc, data)` (L451–467)

##### Imports

- `io`
- `from datetime import date`
- `from pathlib import Path`
- `from typing import Dict, Any, Optional`
- `from docx import Document`
- `from docx.shared import Pt, Inches, RGBColor`
- `from docx.enum.text import WD_ALIGN_PARAGRAPH`
- `from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL`
- `from docx.oxml import OxmlElement, parse_xml`
- `from docx.oxml.ns import qn, nsdecls`

---

#### `backend/app/services/generate_sanction_letter_service.py`

| Property | Value |
| --- | --- |
| **Source File** | [generate_sanction_letter_service.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/services/generate_sanction_letter_service.py) |
| **Repository Path** | `backend/app/services/generate_sanction_letter_service.py` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 459 |
| **Size** | 21,421 bytes |

##### Overview

Central Bank of India - Payment Aggregator Portal

##### Module Docstring

```text
Central Bank of India - Payment Aggregator Portal
Official Standard Sanction Letter Generator (.docx)
```

##### Classes

- **`SanctionLetterService`** (lines 19–458): —
  - `def __init__(self)` (L26–27)
  - `def generate_sanction_letter(self, data, logo_path)` (L29–48)
  - `def _setup_page_margins(self, doc)` (L53–58)
  - `def _add_logo(self, doc, logo_path)` (L63–69)
  - `def _add_department_header(self, doc)` (L74–86)
  - `def _add_paragraph_border(self, paragraph, top, bottom)` (L88–105)
  - `def _add_meta(self, doc, data)` (L110–137)
  - `def _add_recipient_and_subject(self, doc, data)` (L142–171)
  - `def _add_intro_paragraph(self, doc, data)` (L176–192)
  - `def _add_charges_table(self, doc, data)` (L197–359)
  - `def _format_cell(self, cell, bold, align, size, bg_color)` (L361–376)
  - `def _fmt_val(self, val, is_rate, default)` (L378–393)
  - `def _add_notes_and_instructions(self, doc, data)` (L398–437)
  - `def _add_signatory(self, doc, data)` (L442–458)

##### Imports

- `io`
- `from datetime import date`
- `from pathlib import Path`
- `from typing import Dict, Any, Optional`
- `from docx import Document`
- `from docx.shared import Pt, Inches, RGBColor`
- `from docx.enum.text import WD_ALIGN_PARAGRAPH`
- `from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL`
- `from docx.oxml import OxmlElement, parse_xml`
- `from docx.oxml.ns import qn, nsdecls`

---

#### `backend/app/services/helpdesk_service.py`

| Property | Value |
| --- | --- |
| **Source File** | [helpdesk_service.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/services/helpdesk_service.py) |
| **Repository Path** | `backend/app/services/helpdesk_service.py` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 34 |
| **Size** | 1,402 bytes |

##### Overview

HelpDeskService — Tier 2 (Business Logic Layer) for HelpDesk query tickets.

##### Classes

- **`HelpDeskService`** (lines 10–34): Coordinates query ticket operations and targeted unread badge counts.
  - `def __init__(self, db)` (L13–14)
  - `def get_ticket(self, ticket_id)` (L16–17)
  - `def list_tickets_for_application(self, application_no)` (L19–20)
  - `def get_unread_badge_counts_by_role(self, application_no)` (L22–28)
  - `def mark_ticket_read(self, ticket_id, user_id, user_name)` (L30–34)

##### Imports

- `from typing import Dict, List, Optional`
- `from sqlalchemy.orm import Session`
- `from app.model.models import HelpDesk`
- `from app.repository.helpdesk_repo import HelpDeskRepository`

---

#### `backend/app/services/location_service.py`

| Property | Value |
| --- | --- |
| **Source File** | [location_service.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/services/location_service.py) |
| **Repository Path** | `backend/app/services/location_service.py` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 105 |
| **Size** | 4,159 bytes |

##### Classes

- **`LocationService`** (lines 8–105): —
  - `def __init__(self, location_repo)` (L9–11)
  - `def get_zone_branch_region_details(self)` (L13–54): Returns full nested Zone -> Region -> Branch hierarchy.
  - `def get_all_zones(self)` (L56–67)
  - `def get_all_regions(self, zone_id)` (L69–84)
  - `def get_all_branches(self, zone_id, region_id)` (L86–105)

##### Imports

- `logging`
- `from typing import List, Optional`
- `from app.repository.location_repo import LocationRepository`
- `from app.utils.location_lookup import LocationLookup`

---

#### `backend/app/utils/excel.py`

| Property | Value |
| --- | --- |
| **Source File** | [excel.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/utils/excel.py) |
| **Repository Path** | `backend/app/utils/excel.py` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 86 |
| **Size** | 3,387 bytes |

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `_sanitize_excel_value` | `val` | L11–15 | — |
| `generate_excel_workbook` | `headers, rows, sheet_name, title, filters` | L18–86 | — |

##### Imports

- `io`
- `re`
- `from openpyxl import Workbook`
- `from openpyxl.styles import Font, Alignment, PatternFill, Border, Side`
- `from openpyxl.utils import get_column_letter`

---

#### `backend/app/utils/helpers.py`

| Property | Value |
| --- | --- |
| **Source File** | [helpers.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/utils/helpers.py) |
| **Repository Path** | `backend/app/utils/helpers.py` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 30 |
| **Size** | 937 bytes |

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `decode_base64` | `data` | L5–9 | — |
| `normalize_mobile_no` | `value` | L12–17 | Converts mobile/phone input strings or numbers into a clean integer or None. |
| `get_user_identifier` | `user, default` | L20–29 | Extracts a display/audit identifier consistently from a resolved user object. |

##### Imports

- `base64`
- `from typing import Any, Optional`

---

#### `backend/app/utils/location_lookup.py`

| Property | Value |
| --- | --- |
| **Source File** | [location_lookup.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/app/utils/location_lookup.py) |
| **Repository Path** | `backend/app/utils/location_lookup.py` |
| **Architecture Tier** | Tier 2 — Business Logic / Core Layer (Backend) |
| **Language / Type** | Python |
| **Lines** | 184 |
| **Size** | 7,181 bytes |

##### Overview

app/utils/location_lookup.py

##### Module Docstring

```text
app/utils/location_lookup.py

Reads zone / region / branch names from MSSQL stored procedure
(EXEC LoadZoneRegionBranchDetails) and provides fast ID -> name lookup.

MSSQL is READ-ONLY. This utility never writes to MSSQL.
Cache TTL: 7 days.
```

##### Classes

- **`LocationLookup`** (lines 20–184): —
  - `def __init__(self, db)` (L29–31)
  - `def _ensure(self)` (L33–36)
  - `def _load(self)` (L38–115)
  - `def _norm_id(self, v)` (L117–123)
  - `def zone_name(self, zone_id)` (L125–129)
  - `def region_name(self, region_id)` (L131–135)
  - `def branch_name(self, branch_id)` (L137–141)
  - `def get_zone(self, zone_id)` (L143–144)
  - `def get_region(self, region_id)` (L146–147)
  - `def get_branch(self, branch_id)` (L149–150)
  - `def enrich(self, record)` (L152–160): Fills zoneName, regionName, branchName if missing.
  - `def all_zones(self)` (L162–166)
  - `def all_regions(self, zone_id)` (L168–172)
  - `def all_branches(self, zone_id, region_id)` (L174–180)
  - `def invalidate(cls)` (L183–184)

##### Imports

- `time`
- `logging`
- `from typing import Optional, Dict, List`
- `from sqlalchemy.orm import Session`
- `from sqlalchemy import text`

---

#### `backend/check_db_connection.py`

| Property | Value |
| --- | --- |
| **Source File** | [check_db_connection.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/check_db_connection.py) |
| **Repository Path** | `backend/check_db_connection.py` |
| **Architecture Tier** | Backend Tooling / Scripts |
| **Language / Type** | Python |
| **Lines** | 144 |
| **Size** | 6,179 bytes |

##### Overview

Central Bank of India - Payment Aggregator Portal (PAPG)

##### Module Docstring

```text
Central Bank of India - Payment Aggregator Portal (PAPG)
Database Connection & Table Inspection Diagnostic Tool

Run anytime from terminal:
    python check_db_connection.py
```

##### Top-Level Functions

| Function | Args | Line Range | Description |
| --- | --- | --- | --- |
| `run_db_diagnostic` | `` | L44–141 | — |

##### Imports

- `os`
- `sys`
- `time`
- `from pathlib import Path`
- `from app.core import config`
- `from sqlalchemy import inspect, text`
- `from app.database.engine import oracle_engine, mssql_engine, SessionLocal, check_oracle_health, check_mssql_health, init_db`
- `from app.model.models import User, ManageAggregatorInDB, ApplicationsInDB, PaymentAggregatorInDB, ProjectionDetailsInDB, ApplicationAuditLogInDB, AggregatorAuditLogInDB, NotificationInDB, ...`

---

#### `backend/how to create .venv folder command.txt`

| Property | Value |
| --- | --- |
| **Source File** | [how to create .venv folder command.txt](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/how%20to%20create%20.venv%20folder%20command.txt) |
| **Repository Path** | `backend/how to create .venv folder command.txt` |
| **Architecture Tier** | Backend Tooling / Scripts |
| **Language / Type** | Text |
| **Lines** | 1 |
| **Size** | 89 bytes |

---

#### `backend/requirements.txt`

| Property | Value |
| --- | --- |
| **Source File** | [requirements.txt](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/requirements.txt) |
| **Repository Path** | `backend/requirements.txt` |
| **Architecture Tier** | Backend Tooling / Scripts |
| **Language / Type** | Text |
| **Lines** | 25 |
| **Size** | 457 bytes |

---

#### `backend/scripts/mysql_employee_schema.sql`

| Property | Value |
| --- | --- |
| **Source File** | [mysql_employee_schema.sql](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/scripts/mysql_employee_schema.sql) |
| **Repository Path** | `backend/scripts/mysql_employee_schema.sql` |
| **Architecture Tier** | Backend Tooling / Scripts |
| **Language / Type** | SQL |
| **Lines** | 112 |
| **Size** | 7,389 bytes |

##### SQL DDL / Statements

- `CREATE DATABASE IF NOT EXISTS cbi_papg CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
- `CREATE TABLE IF NOT EXISTS employees (`

---

#### `backend/start_fastapi.bat`

| Property | Value |
| --- | --- |
| **Source File** | [start_fastapi.bat](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/start_fastapi.bat) |
| **Repository Path** | `backend/start_fastapi.bat` |
| **Architecture Tier** | Backend Tooling / Scripts |
| **Language / Type** | Windows Batch |
| **Lines** | 6 |
| **Size** | 219 bytes |

##### Script Preview

```bat
@echo off
cd /d "%~dp0"
if exist ..\scripts\kill-ports.bat call ..\scripts\kill-ports.bat 8000
call .venv\Scripts\activate.bat
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000 --log-level info
pause
```

---

#### `backend/start_paws_venv.bat`

| Property | Value |
| --- | --- |
| **Source File** | [start_paws_venv.bat](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/start_paws_venv.bat) |
| **Repository Path** | `backend/start_paws_venv.bat` |
| **Architecture Tier** | Backend Tooling / Scripts |
| **Language / Type** | Windows Batch |
| **Lines** | 7 |
| **Size** | 276 bytes |

##### Script Preview

```bat
@echo off
REM Change directory to current backend folder
cd /d "%~dp0"
if exist ..\scripts\kill-ports.bat call ..\scripts\kill-ports.bat 8000
call .venv\Scripts\activate.bat
REM Start uvicorn
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 >> paws_service.log 2>&1
```

---

#### `backend/test_all_endpoints.py`

| Property | Value |
| --- | --- |
| **Source File** | [test_all_endpoints.py](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/backend/test_all_endpoints.py) |
| **Repository Path** | `backend/test_all_endpoints.py` |
| **Architecture Tier** | Backend Tooling / Scripts |
| **Language / Type** | Python |
| **Lines** | 75 |
| **Size** | 2,417 bytes |

##### Imports

- `from fastapi.testclient import TestClient`
- `from app.main import app`

---

### 6.3 Admin & Bank Frontend (`frontend/`) (171 files)

#### `frontend/.env.example`

| Property | Value |
| --- | --- |
| **Source File** | [.env.example](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/.env.example) |
| **Repository Path** | `frontend/.env.example` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | Environment Template |
| **Lines** | 7 |
| **Size** | 387 bytes |

##### Environment Variable Keys (Template Only)

- `VITE_BASE_API_URL`
- `VITE_DEV_MODE`
- `VITE_E2E_ENCRYPTION_ENABLED`
- `VITE_ENCRYPTION_KEY`

---

#### `frontend/.eslintrc.cjs`

| Property | Value |
| --- | --- |
| **Source File** | [.eslintrc.cjs](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/.eslintrc.cjs) |
| **Repository Path** | `frontend/.eslintrc.cjs` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript (CommonJS) |
| **Lines** | 53 |
| **Size** | 1,340 bytes |

---

#### `frontend/.prettierrc.cjs`

| Property | Value |
| --- | --- |
| **Source File** | [.prettierrc.cjs](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/.prettierrc.cjs) |
| **Repository Path** | `frontend/.prettierrc.cjs` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript (CommonJS) |
| **Lines** | 9 |
| **Size** | 169 bytes |

---

#### `frontend/eslint.config.js`

| Property | Value |
| --- | --- |
| **Source File** | [eslint.config.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/eslint.config.js) |
| **Repository Path** | `frontend/eslint.config.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 33 |
| **Size** | 844 bytes |

##### Exports

- `default: (anonymous default)`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `(anonymous default)` | default export | 5 |

##### Imports

- `@eslint/js`
- `globals`
- `eslint-plugin-react-hooks`
- `eslint-plugin-react-refresh`

---

#### `frontend/index.html`

| Property | Value |
| --- | --- |
| **Source File** | [index.html](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/index.html) |
| **Repository Path** | `frontend/index.html` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | HTML |
| **Lines** | 16 |
| **Size** | 360 bytes |

---

#### `frontend/jsconfig.json`

| Property | Value |
| --- | --- |
| **Source File** | [jsconfig.json](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/jsconfig.json) |
| **Repository Path** | `frontend/jsconfig.json` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JSON |
| **Lines** | 9 |
| **Size** | 126 bytes |

##### Top-Level Keys

`compilerOptions`, `include`

---

#### `frontend/package.json`

| Property | Value |
| --- | --- |
| **Source File** | [package.json](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/package.json) |
| **Repository Path** | `frontend/package.json` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JSON |
| **Lines** | 66 |
| **Size** | 2,112 bytes |

**Package:** `payment-aggregator-request-automation-portal` (`0.0.0`)

##### npm Scripts

| Script | Command |
| --- | --- |
| `dev` | `vite` |
| `build` | `vite build --mode prod` |
| `build:bundle` | `vite build --mode prod` |
| `build:prod` | `node scripts/build-prod.js` |
| `lint` | `eslint . --ext js,jsx --report-unused-disable-directives --max-warnings 0` |
| `test` | `vitest run` |
| `test:watch` | `vitest` |
| `preview` | `vite preview` |
| `start:prod` | `vite preview --port 3031 --host 0.0.0.0` |

##### Dependencies

`@emotion/react`, `@emotion/styled`, `@mui/icons-material`, `@mui/material`, `@mui/system`, `@mui/x-data-grid`, `@mui/x-date-pickers`, `@reduxjs/toolkit`, `axios`, `dayjs`, `file-saver`, `formik`, `jspdf`, `mui-file-input`, `react`, `react-dom`, `react-helmet`, `react-redux`, `react-router-dom`, `xlsx`, `yup`

##### Dev Dependencies

`@tanstack/eslint-plugin-query`, `@testing-library/dom`, `@testing-library/jest-dom`, `@testing-library/react`, `@testing-library/user-event`, `@types/react`, `@types/react-dom`, `@typescript-eslint/eslint-plugin`, `@vitejs/plugin-react`, `@vitejs/plugin-react-swc`, `autoprefixer`, `eslint`, `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `jsdom`, `nodemon`, `postcss`, `tailwindcss`, `vite`, `vite-plugin-pwa`, `vite-tsconfig-paths`, `vitest`

---

#### `frontend/postcss.config.js`

| Property | Value |
| --- | --- |
| **Source File** | [postcss.config.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/postcss.config.js) |
| **Repository Path** | `frontend/postcss.config.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 6 |
| **Size** | 80 bytes |

##### Exports

- `default: (anonymous default)`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `(anonymous default)` | default export | 1 |

---

#### `frontend/README.md`

| Property | Value |
| --- | --- |
| **Source File** | [README.md](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/README.md) |
| **Repository Path** | `frontend/README.md` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | Markdown |
| **Lines** | 14 |
| **Size** | 602 bytes |

##### Overview

React + Vite

##### Headings

- # React + Vite
- ### `npm run dev`

---

#### `frontend/scripts/build-prod.js`

| Property | Value |
| --- | --- |
| **Source File** | [build-prod.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/scripts/build-prod.js) |
| **Repository Path** | `frontend/scripts/build-prod.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 165 |
| **Size** | 7,741 bytes |

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `getNextVersion` | function | 33 |
| `backupOldBuild` | function | 56 |
| `removeOldBuild` | function | 84 |
| `buildFrontend` | function | 113 |
| `copyBuild` | function | 126 |

##### Imports

- `fs`
- `path`
- `child_process`
- `url`

---

#### `frontend/scripts/deploy-dist.mjs`

| Property | Value |
| --- | --- |
| **Source File** | [deploy-dist.mjs](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/scripts/deploy-dist.mjs) |
| **Repository Path** | `frontend/scripts/deploy-dist.mjs` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript (ESM) |
| **Lines** | 20 |
| **Size** | 851 bytes |

##### Imports

- `fs`
- `path`
- `url`

---

#### `frontend/src/__tests__/devModeGuard.test.js`

| Property | Value |
| --- | --- |
| **Source File** | [devModeGuard.test.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/__tests__/devModeGuard.test.js) |
| **Repository Path** | `frontend/src/__tests__/devModeGuard.test.js` |
| **Architecture Tier** | Tier 1 — Automated Tests (Frontend) |
| **Language / Type** | JavaScript |
| **Lines** | 54 |
| **Size** | 1,779 bytes |

##### Imports

- `vitest`

---

#### `frontend/src/__tests__/rbac.test.js`

| Property | Value |
| --- | --- |
| **Source File** | [rbac.test.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/__tests__/rbac.test.js) |
| **Repository Path** | `frontend/src/__tests__/rbac.test.js` |
| **Architecture Tier** | Tier 1 — Automated Tests (Frontend) |
| **Language / Type** | JavaScript |
| **Lines** | 216 |
| **Size** | 9,735 bytes |

##### Imports

- `vitest`
- `&src/utils/auth`

---

#### `frontend/src/__tests__/secureStorage.test.js`

| Property | Value |
| --- | --- |
| **Source File** | [secureStorage.test.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/__tests__/secureStorage.test.js) |
| **Repository Path** | `frontend/src/__tests__/secureStorage.test.js` |
| **Architecture Tier** | Tier 1 — Automated Tests (Frontend) |
| **Language / Type** | JavaScript |
| **Lines** | 55 |
| **Size** | 2,129 bytes |

##### Imports

- `vitest`

---

#### `frontend/src/__tests__/tableFormatters.test.js`

| Property | Value |
| --- | --- |
| **Source File** | [tableFormatters.test.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/__tests__/tableFormatters.test.js) |
| **Repository Path** | `frontend/src/__tests__/tableFormatters.test.js` |
| **Architecture Tier** | Tier 1 — Automated Tests (Frontend) |
| **Language / Type** | JavaScript |
| **Lines** | 59 |
| **Size** | 2,716 bytes |

##### Imports

- `vitest`

---

#### `frontend/src/__tests__/validation.test.js`

| Property | Value |
| --- | --- |
| **Source File** | [validation.test.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/__tests__/validation.test.js) |
| **Repository Path** | `frontend/src/__tests__/validation.test.js` |
| **Architecture Tier** | Tier 1 — Automated Tests (Frontend) |
| **Language / Type** | JavaScript |
| **Lines** | 64 |
| **Size** | 2,710 bytes |

##### Imports

- `vitest`

---

#### `frontend/src/__tests__/workflow.test.js`

| Property | Value |
| --- | --- |
| **Source File** | [workflow.test.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/__tests__/workflow.test.js) |
| **Repository Path** | `frontend/src/__tests__/workflow.test.js` |
| **Architecture Tier** | Tier 1 — Automated Tests (Frontend) |
| **Language / Type** | JavaScript |
| **Lines** | 99 |
| **Size** | 3,212 bytes |

##### Imports

- `vitest`

---

#### `frontend/src/App.css`

| Property | Value |
| --- | --- |
| **Source File** | [App.css](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/App.css) |
| **Repository Path** | `frontend/src/App.css` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | CSS |
| **Lines** | 236 |
| **Size** | 5,306 bytes |

---

#### `frontend/src/App.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [App.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/App.jsx) |
| **Repository Path** | `frontend/src/App.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 32 |
| **Size** | 1,263 bytes |

##### Exports

- `default: App`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `App` | default export | 31 |

##### Imports

- `&src/components/feedback/FullScreenLoader`
- `@mui/x-date-pickers`
- `@mui/x-date-pickers/AdapterDayjs`
- `react`
- `react-router-dom`
- `&src/components/feedback/ToastNotifications/ToastNotificationsProvider`
- `&src/components/layout/ErrorBoundary`
- `&src/hooks/ScrollTop`
- `&src/routes`
- `&src/theme`
- `./App.css`

---

#### `frontend/src/components/AutocompleteDropdown/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/AutocompleteDropdown/index.jsx) |
| **Repository Path** | `frontend/src/components/AutocompleteDropdown/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 188 |
| **Size** | 6,415 bytes |

##### Exports

- `default: AutocompleteDropdown`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `AutocompleteDropdown` | default export | 187 |

##### Imports

- `react`
- `@mui/material`
- `@mui/icons-material`
- `&src/components/Label`

---

#### `frontend/src/components/common/CommonKpiCards.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [CommonKpiCards.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/common/CommonKpiCards.jsx) |
| **Repository Path** | `frontend/src/components/common/CommonKpiCards.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 104 |
| **Size** | 4,271 bytes |

##### Exports

- `default: CommonKpiCards`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `CommonKpiCards` | default export | 9 |

##### Imports

- `react`
- `@mui/material`

---

#### `frontend/src/components/common/NetworkStatusBanner.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [NetworkStatusBanner.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/common/NetworkStatusBanner.jsx) |
| **Repository Path** | `frontend/src/components/common/NetworkStatusBanner.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 81 |
| **Size** | 2,269 bytes |

##### Exports

- `default: NetworkStatusBanner`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `NetworkStatusBanner` | default export | 80 |

##### Imports

- `react`
- `@mui/material`
- `@mui/icons-material`

---

#### `frontend/src/components/common/PageHeader/BrandingHeader.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [BrandingHeader.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/common/PageHeader/BrandingHeader.jsx) |
| **Repository Path** | `frontend/src/components/common/PageHeader/BrandingHeader.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 64 |
| **Size** | 1,837 bytes |

##### Exports

- `default: BrandingHeader`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `BrandingHeader` | default export | 63 |

##### Imports

- `@mui/material`
- `react`

---

#### `frontend/src/components/DatePicker/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/DatePicker/index.jsx) |
| **Repository Path** | `frontend/src/components/DatePicker/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 64 |
| **Size** | 1,699 bytes |

##### Exports

- `default: DatePicker`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `DatePicker` | default export | 6 |

##### Imports

- `@mui/x-date-pickers`
- `&src/components/Label`
- `dayjs`
- `@mui/material`
- `@mui/system`

---

#### `frontend/src/components/Dialog/ConfirmationDialogWithReason.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ConfirmationDialogWithReason.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/Dialog/ConfirmationDialogWithReason.jsx) |
| **Repository Path** | `frontend/src/components/Dialog/ConfirmationDialogWithReason.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 66 |
| **Size** | 1,927 bytes |

##### Exports

- `default: ConfirmationDialogWithReason`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ConfirmationDialogWithReason` | default export | 65 |

##### Imports

- `react`
- `@mui/material`
- `&src/components/Dialog/DialogWithHeader`
- `&src/components/form/FormFields`
- `&src/components/feedback/FullScreenLoader`

---

#### `frontend/src/components/Dialog/DialogWithHeader.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [DialogWithHeader.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/Dialog/DialogWithHeader.jsx) |
| **Repository Path** | `frontend/src/components/Dialog/DialogWithHeader.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 240 |
| **Size** | 7,384 bytes |

##### Overview

============================================================================

##### Exports

- `default: DialogWithHeader`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `DialogWithHeader` | default export | 239 |

##### Imports

- `react`
- `@mui/icons-material`

---

#### `frontend/src/components/feedback/FullScreenLoader.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [FullScreenLoader.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/feedback/FullScreenLoader.jsx) |
| **Repository Path** | `frontend/src/components/feedback/FullScreenLoader.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 50 |
| **Size** | 1,184 bytes |

##### Exports

- `default: FullScreenLoader`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `FullScreenLoader` | default export | 49 |

##### Imports

- `react`
- `@mui/material`
- `&src/assets`

---

#### `frontend/src/components/feedback/index.js`

| Property | Value |
| --- | --- |
| **Source File** | [index.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/feedback/index.js) |
| **Repository Path** | `frontend/src/components/feedback/index.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 4 |
| **Size** | 344 bytes |

##### Exports

- `FullScreenLoader`
- `LoadingIndicator`
- `NoData`
- `ToastNotifications`

---

#### `frontend/src/components/feedback/LoadingIndicator.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [LoadingIndicator.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/feedback/LoadingIndicator.jsx) |
| **Repository Path** | `frontend/src/components/feedback/LoadingIndicator.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 12 |
| **Size** | 328 bytes |

##### Exports

- `default: LoadingIndicator`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `LoadingIndicator` | default export | 11 |

##### Imports

- `react`
- `@mui/material`

---

#### `frontend/src/components/feedback/NoData/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/feedback/NoData/index.jsx) |
| **Repository Path** | `frontend/src/components/feedback/NoData/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 28 |
| **Size** | 664 bytes |

##### Exports

- `default: NoData`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `NoData` | default export | 27 |

##### Imports

- `&src/assets`
- `@mui/material`

---

#### `frontend/src/components/feedback/ToastNotifications/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/feedback/ToastNotifications/index.jsx) |
| **Repository Path** | `frontend/src/components/feedback/ToastNotifications/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 4 |
| **Size** | 416 bytes |

##### Exports

- `default`
- `useStatusWiseAlert`
- `useToastNotifications`

---

#### `frontend/src/components/feedback/ToastNotifications/ToastNotificationsProvider.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ToastNotificationsProvider.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/feedback/ToastNotifications/ToastNotificationsProvider.jsx) |
| **Repository Path** | `frontend/src/components/feedback/ToastNotifications/ToastNotificationsProvider.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 41 |
| **Size** | 1,289 bytes |

##### Exports

- `useShowToastNotifications`
- `default: ToastNotificationsProvider`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `useShowToastNotifications` | exported | 38 |
| `ToastNotificationsProvider` | default export | 41 |

##### Imports

- `@mui/material`
- `@mui/material/Alert`
- `react`
- `&src/components/feedback/ToastNotifications/useToastNotifications`

---

#### `frontend/src/components/feedback/ToastNotifications/useStatusWiseAlert.js`

| Property | Value |
| --- | --- |
| **Source File** | [useStatusWiseAlert.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/feedback/ToastNotifications/useStatusWiseAlert.js) |
| **Repository Path** | `frontend/src/components/feedback/ToastNotifications/useStatusWiseAlert.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 14 |
| **Size** | 692 bytes |

##### Exports

- `default: useStatusWiseAlert`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `useStatusWiseAlert` | default export | 13 |

##### Imports

- `&src/components/feedback/ToastNotifications/ToastNotificationsProvider`

---

#### `frontend/src/components/feedback/ToastNotifications/useToastNotifications.js`

| Property | Value |
| --- | --- |
| **Source File** | [useToastNotifications.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/feedback/ToastNotifications/useToastNotifications.js) |
| **Repository Path** | `frontend/src/components/feedback/ToastNotifications/useToastNotifications.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 27 |
| **Size** | 728 bytes |

##### Exports

- `default: useToastNotifications`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `useToastNotifications` | default export | 26 |

##### Imports

- `react`

---

#### `frontend/src/components/FileUploadOrView/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/FileUploadOrView/index.jsx) |
| **Repository Path** | `frontend/src/components/FileUploadOrView/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 813 |
| **Size** | 29,486 bytes |

##### Exports

- `default: FileUploadOrView`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `FileUploadOrView` | default export | 812 |

##### Imports

- `react`
- `&src/components/Label`
- `&src/components/Dialog/DialogWithHeader`
- `&src/constants/PaymentAggregratorConstant`
- `&src/services/applications`
- `&src/components/feedback/FullScreenLoader`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/utils/secureStorage`

---

#### `frontend/src/components/Filters/CommonTableFilterSection.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [CommonTableFilterSection.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/Filters/CommonTableFilterSection.jsx) |
| **Repository Path** | `frontend/src/components/Filters/CommonTableFilterSection.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 445 |
| **Size** | 14,556 bytes |

##### Exports

- `getTodayDateString`
- `getDefaultFinancialYears`
- `DEFAULT_MONTHS`
- `default: CommonTableFilterSection`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `getTodayDateString` | exported | 30 |
| `getDefaultFinancialYears` | exported | 39 |
| `DEFAULT_MONTHS` | exported | 55 |
| `CommonTableFilterSection` | default export | 77 |

##### Imports

- `react`

---

#### `frontend/src/components/Filters/index.js`

| Property | Value |
| --- | --- |
| **Source File** | [index.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/Filters/index.js) |
| **Repository Path** | `frontend/src/components/Filters/index.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 2 |
| **Size** | 244 bytes |

##### Exports

- `CommonTableFilterSection`
- `getTodayDateString`
- `getDefaultFinancialYears`
- `DEFAULT_MONTHS`
- `default`

---

#### `frontend/src/components/form/FormFields/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/form/FormFields/index.jsx) |
| **Repository Path** | `frontend/src/components/form/FormFields/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 517 |
| **Size** | 12,556 bytes |

##### Exports

- `FormField`
- `TextAreaField`
- `DateField`
- `EmailField`
- `NumberField`
- `MobileNoField`
- `PasswordField`
- `SelectField`
- `ChipInput`
- `default: FormField`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `FormField` | exported | 33 |
| `TextAreaField` | exported | 96 |
| `DateField` | exported | 153 |
| `EmailField` | exported | 208 |
| `NumberField` | exported | 261 |
| `MobileNoField` | exported | 322 |
| `PasswordField` | exported | 331 |
| `SelectField` | exported | 395 |
| `ChipInput` | exported | 441 |
| `FormField` | default export | 516 |

##### Imports

- `@mui/icons-material`
- `react`
- `prop-types`
- `&src/components/Label`
- `&src/utils`
- `@mui/system`

---

#### `frontend/src/components/Headers/SectionHeader.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [SectionHeader.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/Headers/SectionHeader.jsx) |
| **Repository Path** | `frontend/src/components/Headers/SectionHeader.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 176 |
| **Size** | 5,295 bytes |

##### Exports

- `default: SectionHeader`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `SectionHeader` | default export | 175 |

##### Imports

- `react`
- `&src/constants/PaymentAggregratorConstant`

---

#### `frontend/src/components/Label/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/Label/index.jsx) |
| **Repository Path** | `frontend/src/components/Label/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 20 |
| **Size** | 389 bytes |

##### Exports

- `default: TextFieldLabel`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `TextFieldLabel` | default export | 19 |

##### Imports

- `@mui/material`
- `react`

---

#### `frontend/src/components/layout/Appbar/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/layout/Appbar/index.jsx) |
| **Repository Path** | `frontend/src/components/layout/Appbar/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 601 |
| **Size** | 22,225 bytes |

##### Exports

- `default: Navbar`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `Navbar` | default export | 600 |

##### Imports

- `react`
- `react-router-dom`
- `&src/services/applications`
- `&src/assets`
- `&src/components/common/PageHeader/BrandingHeader`
- `&src/components/modal/AdminRoleSwitcherModal`
- `&src/routes/routesConfig`
- `&src/utils/cookies`
- `&src/utils/storage`
- `&src/utils`

---

#### `frontend/src/components/layout/ErrorBoundary/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/layout/ErrorBoundary/index.jsx) |
| **Repository Path** | `frontend/src/components/layout/ErrorBoundary/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 93 |
| **Size** | 2,778 bytes |

##### Exports

- `default: ErrorBoundary`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ErrorBoundary` | default export | 92 |

##### Imports

- `&src/theme/palette`
- `@mui/icons-material`
- `@mui/material`
- `react`

---

#### `frontend/src/components/layout/index.js`

| Property | Value |
| --- | --- |
| **Source File** | [index.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/layout/index.js) |
| **Repository Path** | `frontend/src/components/layout/index.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 5 |
| **Size** | 396 bytes |

##### Exports

- `Appbar`
- `Sidebar`
- `ErrorBoundary`
- `PageErrorBoundary`
- `ProtectedLayout`

---

#### `frontend/src/components/layout/PageErrorBoundary/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/layout/PageErrorBoundary/index.jsx) |
| **Repository Path** | `frontend/src/components/layout/PageErrorBoundary/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 156 |
| **Size** | 5,028 bytes |

##### Overview

============================================================================

##### Exports

- `default: PageErrorBoundary`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `PageErrorBoundary` | default export | 155 |

##### Imports

- `react`
- `&src/theme/palette`
- `@mui/icons-material`
- `@mui/material`

---

#### `frontend/src/components/layout/ProtectedLayout.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ProtectedLayout.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/layout/ProtectedLayout.jsx) |
| **Repository Path** | `frontend/src/components/layout/ProtectedLayout.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 43 |
| **Size** | 1,296 bytes |

##### Exports

- `default: ProtectedLayout`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ProtectedLayout` | default export | 42 |

##### Imports

- `react`
- `@mui/material`
- `react-router-dom`
- `&src/components/layout/Appbar`
- `&src/components/layout/Sidebar`

---

#### `frontend/src/components/layout/Sidebar/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/layout/Sidebar/index.jsx) |
| **Repository Path** | `frontend/src/components/layout/Sidebar/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 317 |
| **Size** | 10,667 bytes |

##### Exports

- `SIDEBAR_WIDTH`
- `COLLAPSED_WIDTH`
- `default: Sidebar`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `SIDEBAR_WIDTH` | exported | 33 |
| `COLLAPSED_WIDTH` | exported | 35 |
| `Sidebar` | default export | 316 |

##### Imports

- `react`
- `react-redux`
- `&src/store/applicationFlowSlice`
- `react-router-dom`
- `&src/constants/PaymentAggregratorConstant`
- `&src/routes/routesConfig`
- `&src/utils/storage`

---

#### `frontend/src/components/modal/AdminRoleSwitcherModal.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [AdminRoleSwitcherModal.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/modal/AdminRoleSwitcherModal.jsx) |
| **Repository Path** | `frontend/src/components/modal/AdminRoleSwitcherModal.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 374 |
| **Size** | 14,685 bytes |

##### Exports

- `AdminRoleSwitcherModal`
- `default: AdminRoleSwitcherModal`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `AdminRoleSwitcherModal` | exported | 62 |
| `AdminRoleSwitcherModal` | default export | 373 |

##### Imports

- `react`
- `&src/components/Dialog/DialogWithHeader`
- `&src/hooks/useAdminRoleSwitcher`

---

#### `frontend/src/components/table/common/ActionColumn.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ActionColumn.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/table/common/ActionColumn.jsx) |
| **Repository Path** | `frontend/src/components/table/common/ActionColumn.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 56 |
| **Size** | 1,816 bytes |

##### Exports

- `default: ActionColumn`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ActionColumn` | default export | 55 |

##### Imports

- `react`
- `@mui/material`
- `@mui/icons-material`
- `prop-types`

---

#### `frontend/src/components/table/common/CenterAlign.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [CenterAlign.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/table/common/CenterAlign.jsx) |
| **Repository Path** | `frontend/src/components/table/common/CenterAlign.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 8 |
| **Size** | 245 bytes |

##### Exports

- `default: CenterAlign`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `CenterAlign` | default export | 8 |

##### Imports

- `@mui/material`

---

#### `frontend/src/components/table/common/CommonAppTable.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [CommonAppTable.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/table/common/CommonAppTable.jsx) |
| **Repository Path** | `frontend/src/components/table/common/CommonAppTable.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 38 |
| **Size** | 929 bytes |

##### Exports

- `CommonAppTable`
- `default: CommonAppTable`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `CommonAppTable` | exported | 8 |
| `CommonAppTable` | default export | 37 |

##### Imports

- `react`
- `@mui/material`

---

#### `frontend/src/components/table/common/CommonTableCell.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [CommonTableCell.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/table/common/CommonTableCell.jsx) |
| **Repository Path** | `frontend/src/components/table/common/CommonTableCell.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 34 |
| **Size** | 789 bytes |

##### Exports

- `CommonTableCell`
- `default: CommonTableCell`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `CommonTableCell` | exported | 7 |
| `CommonTableCell` | default export | 33 |

##### Imports

- `react`
- `@mui/material`

---

#### `frontend/src/components/table/common/CommonTableEmptyState.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [CommonTableEmptyState.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/table/common/CommonTableEmptyState.jsx) |
| **Repository Path** | `frontend/src/components/table/common/CommonTableEmptyState.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 56 |
| **Size** | 1,801 bytes |

##### Exports

- `CommonTableEmptyState`
- `default: CommonTableEmptyState`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `CommonTableEmptyState` | exported | 8 |
| `CommonTableEmptyState` | default export | 55 |

##### Imports

- `react`
- `@mui/material`
- `@mui/icons-material`

---

#### `frontend/src/components/table/common/CommonTableHeader.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [CommonTableHeader.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/table/common/CommonTableHeader.jsx) |
| **Repository Path** | `frontend/src/components/table/common/CommonTableHeader.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 47 |
| **Size** | 1,631 bytes |

##### Exports

- `CommonTableHeader`
- `default: CommonTableHeader`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `CommonTableHeader` | exported | 10 |
| `CommonTableHeader` | default export | 46 |

##### Imports

- `react`
- `@mui/material`

---

#### `frontend/src/components/table/common/CommonTableRow.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [CommonTableRow.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/table/common/CommonTableRow.jsx) |
| **Repository Path** | `frontend/src/components/table/common/CommonTableRow.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 37 |
| **Size** | 900 bytes |

##### Exports

- `CommonTableRow`
- `default: CommonTableRow`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `CommonTableRow` | exported | 7 |
| `CommonTableRow` | default export | 36 |

##### Imports

- `react`
- `@mui/material`

---

#### `frontend/src/components/table/common/CommonTableTotalRow.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [CommonTableTotalRow.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/table/common/CommonTableTotalRow.jsx) |
| **Repository Path** | `frontend/src/components/table/common/CommonTableTotalRow.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 46 |
| **Size** | 1,238 bytes |

##### Exports

- `CommonTableTotalRow`
- `default: CommonTableTotalRow`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `CommonTableTotalRow` | exported | 7 |
| `CommonTableTotalRow` | default export | 45 |

##### Imports

- `react`
- `@mui/material`

---

#### `frontend/src/components/table/common/EndAlignedCell.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [EndAlignedCell.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/table/common/EndAlignedCell.jsx) |
| **Repository Path** | `frontend/src/components/table/common/EndAlignedCell.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 14 |
| **Size** | 455 bytes |

##### Exports

- `default: EndAlignedCell`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `EndAlignedCell` | default export | 13 |

##### Imports

- `@mui/material`
- `&src/utils/numberFormatter`

---

#### `frontend/src/components/table/common/index.js`

| Property | Value |
| --- | --- |
| **Source File** | [index.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/table/common/index.js) |
| **Repository Path** | `frontend/src/components/table/common/index.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 10 |
| **Size** | 930 bytes |

##### Exports

- `CommonAppTable`
- `CommonTableCell`
- `CommonTableEmptyState`
- `CommonTableHeader`
- `CommonTableRow`
- `CommonTableTotalRow`
- `ActionColumn`
- `EndAlignedCell`
- `CenterAlign`
- `StatusChipOrSelect`

---

#### `frontend/src/components/table/common/StatusChipOrSelect.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [StatusChipOrSelect.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/table/common/StatusChipOrSelect.jsx) |
| **Repository Path** | `frontend/src/components/table/common/StatusChipOrSelect.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 160 |
| **Size** | 5,360 bytes |

##### Exports

- `StatusChipOrSelect`
- `default: StatusChipOrSelect`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `StatusChipOrSelect` | exported | 94 |
| `StatusChipOrSelect` | default export | 159 |
| `premiumChipStyle` | function | 63 |

##### Imports

- `react`
- `@mui/material`
- `&src/components/Label`

---

#### `frontend/src/components/table/ExpandableTable.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ExpandableTable.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/table/ExpandableTable.jsx) |
| **Repository Path** | `frontend/src/components/table/ExpandableTable.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 278 |
| **Size** | 8,787 bytes |

##### Exports

- `default: ExpandableTable`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ExpandableTable` | default export | 45 |
| `descendingComparator` | function | 26 |
| `getComparator` | function | 31 |
| `stableSort` | function | 36 |

##### Imports

- `prop-types`
- `react`

---

#### `frontend/src/components/table/TransactionRateTable.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [TransactionRateTable.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/table/TransactionRateTable.jsx) |
| **Repository Path** | `frontend/src/components/table/TransactionRateTable.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 109 |
| **Size** | 3,889 bytes |

##### Exports

- `default: TransactionRateTable`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `TransactionRateTable` | default export | 7 |

##### Imports

- `react`
- `&src/utils`

---

#### `frontend/src/components/TicketChatSection/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/components/TicketChatSection/index.jsx) |
| **Repository Path** | `frontend/src/components/TicketChatSection/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 351 |
| **Size** | 14,980 bytes |

##### Exports

- `default: TicketChatSection`
- `TicketChatSection`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `TicketChatSection` | default export | 351 |
| `renderMessageContent` | function | 17 |
| `convertToPipeString` | function | 64 |

##### Imports

- `&src/utils/auth`
- `&src/services/helpdesk`
- `@mui/icons-material/Send`
- `@mui/icons-material/AttachFileRounded`
- `@mui/material`
- `&src/services/applications`
- `react`

---

#### `frontend/src/constants/PaymentAggregratorConstant.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [PaymentAggregratorConstant.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/constants/PaymentAggregratorConstant.jsx) |
| **Repository Path** | `frontend/src/constants/PaymentAggregratorConstant.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 1087 |
| **Size** | 29,601 bytes |

##### Exports

- `user_Id`
- `user_role`
- `isBO`
- `isRO`
- `isZO`
- `isCO`
- `isAdmin`
- `ROLE_NAV_ACCESS`
- `WORK_FLOW_STATUS`
- `WORK_FLOW_OPTIONS`
- `deriveApplicationStatus`
- `CONSENT_TEXT`
- `CONSENT_TEXT_FOR_BR`
- `PROJECTION_CAL_DETAILS`
- `PO_FORM_VALUES`
- `APPLICATION_FORM_VALUES`
- `AGGREGATOR_FORM_VALUES`
- `HELP_DESK_FORM_VALUES`
- `DESIGNATIONS`
- `PAYMENT_PROJECTIONS`
- `KYC_DOCUMENT_TYPES`
- `RECOMMENDATION_OPTION_TYPES`
- `PAYMENT_AGGREGATOR_WORKFLOW`
- `CUSTOMERS_APPLICATION_TABLE_COLUMNS`
- `APPLICATION_COLUMNS`
- `AGGREGATOR_COLUMNS`
- `PROJECTION_COLUMNS_FOR_CO`
- `ACCEPTED_PROJECTION_COLUMNS_FOR_RO`
- `PROJECTION_COLUMNS_FOR_RO`
- `PROJECTION_COLUMNS_FOR_PA`
- `UPDATE_PROJECTION_COLUMNS`
- `MANAGE_AGGREGATOR_TABLE_COLUMNS`
- `HELP_DESK_TABLE_COLUMNS`
- `AGGREGRATOR_DASHBOARD_TABLE_COLUMNS`
- `PROJECTION_TABLE_COLUMNS`
- `BUSINESS_CATEGORIES`
- `ENTITY_BUSINESS_CATEGORIES`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `user_Id` | exported | 8 |
| `user_role` | exported | 10 |
| `isBO` | exported | 13 |
| `isRO` | exported | 15 |
| `isZO` | exported | 16 |
| `isCO` | exported | 17 |
| `isAdmin` | exported | 18 |
| `ROLE_NAV_ACCESS` | exported | 21 |
| `WORK_FLOW_STATUS` | exported | 54 |
| `WORK_FLOW_OPTIONS` | exported | 67 |
| `deriveApplicationStatus` | exported | 86 |
| `CONSENT_TEXT` | exported | 130 |
| `CONSENT_TEXT_FOR_BR` | exported | 134 |
| `PROJECTION_CAL_DETAILS` | exported | 136 |
| `PO_FORM_VALUES` | exported | 403 |
| `APPLICATION_FORM_VALUES` | exported | 414 |
| `AGGREGATOR_FORM_VALUES` | exported | 474 |
| `HELP_DESK_FORM_VALUES` | exported | 490 |
| `DESIGNATIONS` | exported | 506 |
| `PAYMENT_PROJECTIONS` | exported | 521 |
| `KYC_DOCUMENT_TYPES` | exported | 529 |
| `RECOMMENDATION_OPTION_TYPES` | exported | 545 |
| `PAYMENT_AGGREGATOR_WORKFLOW` | exported | 584 |
| `CUSTOMERS_APPLICATION_TABLE_COLUMNS` | exported | 776 |
| `APPLICATION_COLUMNS` | exported | 822 |
| `AGGREGATOR_COLUMNS` | exported | 838 |
| `PROJECTION_COLUMNS_FOR_CO` | exported | 856 |
| `ACCEPTED_PROJECTION_COLUMNS_FOR_RO` | exported | 870 |
| `PROJECTION_COLUMNS_FOR_RO` | exported | 876 |
| `PROJECTION_COLUMNS_FOR_PA` | exported | 882 |
| `UPDATE_PROJECTION_COLUMNS` | exported | 888 |
| `MANAGE_AGGREGATOR_TABLE_COLUMNS` | exported | 895 |
| `HELP_DESK_TABLE_COLUMNS` | exported | 939 |
| `AGGREGRATOR_DASHBOARD_TABLE_COLUMNS` | exported | 989 |
| `PROJECTION_TABLE_COLUMNS` | exported | 1026 |
| `BUSINESS_CATEGORIES` | exported | 1053 |
| `ENTITY_BUSINESS_CATEGORIES` | exported | 1083 |
| `safeFormatDate` | function | 559 |

##### Imports

- `&src/components/table/common/CenterAlign`
- `&src/components/table/common/StatusChipOrSelect`
- `&src/routes/routesConfig`
- `&src/utils`
- `&src/utils/secureStorage`
- `@mui/icons-material`
- `@mui/material`

---

#### `frontend/src/features/application-flow/AcceptedQuoteTable.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [AcceptedQuoteTable.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/AcceptedQuoteTable.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/AcceptedQuoteTable.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 908 |
| **Size** | 37,003 bytes |

##### Exports

- `AcceptedQuoteTable`
- `default: AcceptedQuoteTable`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `AcceptedQuoteTable` | exported | 212 |
| `AcceptedQuoteTable` | default export | 907 |
| `AcceptedQuotationTable` | React component | 50 |

##### Imports

- `react`
- `react-redux`
- `&src/assets`
- `&src/services/aggregatorProjections`
- `&src/services/aggregatorByApplication`
- `&src/services/applications`
- `&src/utils`
- `&src/utils/calculation`
- `@mui/icons-material`
- `&src/store/applicationFlowSlice`
- `&src/utils/auth`
- `html2canvas`
- `jspdf`
- `&src/components/Dialog/ConfirmationDialogWithReason`
- `&src/components/FileUploadOrView`
- `&src/components/feedback/FullScreenLoader`
- `&src/components/feedback/NoData`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/utils/secureStorage`

---

#### `frontend/src/features/application-flow/AddChannelModal.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [AddChannelModal.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/AddChannelModal.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/AddChannelModal.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 151 |
| **Size** | 4,414 bytes |

##### Exports

- `AddChannelModal`
- `default: AddChannelModal`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `AddChannelModal` | exported | 34 |
| `AddChannelModal` | default export | 150 |

##### Imports

- `react`
- `@mui/icons-material`
- `&src/components/Dialog/DialogWithHeader`

---

#### `frontend/src/features/application-flow/AddCharges.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [AddCharges.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/AddCharges.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/AddCharges.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 360 |
| **Size** | 12,893 bytes |

##### Exports

- `default: AddCharges`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `AddCharges` | default export | 358 |

##### Imports

- `react`
- `@mui/icons-material/Payments`
- `&src/constants/PaymentAggregratorConstant`
- `&src/services/aggregatorProjections`
- `&src/components/Dialog/DialogWithHeader`
- `&src/components/feedback/FullScreenLoader`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/utils/calculation`

---

#### `frontend/src/features/application-flow/AggregatorQuote/AggregatorEmailDialog.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [AggregatorEmailDialog.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/AggregatorQuote/AggregatorEmailDialog.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/AggregatorQuote/AggregatorEmailDialog.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 602 |
| **Size** | 27,448 bytes |

##### Exports

- `AggregatorEmailDialog`
- `default: AggregatorEmailDialog`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `AggregatorEmailDialog` | exported | 29 |
| `AggregatorEmailDialog` | default export | 601 |

##### Imports

- `react`
- `@mui/icons-material`
- `dayjs`
- `&src/components/Dialog/DialogWithHeader`

---

#### `frontend/src/features/application-flow/AggregatorQuote/AggregatorListView.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [AggregatorListView.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/AggregatorQuote/AggregatorListView.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/AggregatorQuote/AggregatorListView.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 701 |
| **Size** | 29,858 bytes |

##### Exports

- `default: AggregatorListView`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `AggregatorListView` | default export | 700 |

##### Imports

- `react`
- `&src/constants/PaymentAggregratorConstant`
- `&src/utils`
- `&src/components/table/common/CenterAlign`
- `&src/components/table/common/EndAlignedCell`
- `&src/components/table/common/StatusChipOrSelect`
- `&src/features/application-flow/QuoteTable`
- `&src/features/application-flow/GetRates`

---

#### `frontend/src/features/application-flow/AggregatorQuote/AggregatorSelectionView.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [AggregatorSelectionView.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/AggregatorQuote/AggregatorSelectionView.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/AggregatorQuote/AggregatorSelectionView.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 426 |
| **Size** | 16,025 bytes |

##### Exports

- `AggregatorSelectionView`
- `default: AggregatorSelectionView`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `AggregatorSelectionView` | exported | 45 |
| `AggregatorSelectionView` | default export | 425 |

##### Imports

- `react`
- `&src/components/DatePicker`
- `&src/components/Dialog/DialogWithHeader`
- `&src/features/manage-aggregator/ManageAggregatorForm`
- `&src/components/table/common/StatusChipOrSelect`

---

#### `frontend/src/features/application-flow/AggregatorQuote/CostBenefitAnalysisView.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [CostBenefitAnalysisView.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/AggregatorQuote/CostBenefitAnalysisView.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/AggregatorQuote/CostBenefitAnalysisView.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 2006 |
| **Size** | 86,045 bytes |

##### Exports

- `default: CostBenefitAnalysisView`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `CostBenefitAnalysisView` | default export | 2005 |

##### Imports

- `react`
- `dayjs`
- `html2canvas`
- `jspdf`
- `&src/components/Dialog/DialogWithHeader`
- `&src/utils`
- `&src/constants/PaymentAggregratorConstant`
- `&src/utils/calculation`
- `&src/utils/excelExport`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`

---

#### `frontend/src/features/application-flow/AggregatorQuote/index.js`

| Property | Value |
| --- | --- |
| **Source File** | [index.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/AggregatorQuote/index.js) |
| **Repository Path** | `frontend/src/features/application-flow/AggregatorQuote/index.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 5 |
| **Size** | 608 bytes |

##### Exports

- `AggregatorEmailDialog`
- `WaiverForwardDialog`
- `CostBenefitAnalysisView`
- `AggregatorListView`
- `AggregatorSelectionView`

---

#### `frontend/src/features/application-flow/AggregatorQuote/WaiverForwardDialog.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [WaiverForwardDialog.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/AggregatorQuote/WaiverForwardDialog.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/AggregatorQuote/WaiverForwardDialog.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 227 |
| **Size** | 7,557 bytes |

##### Exports

- `default: WaiverForwardDialog`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `WaiverForwardDialog` | default export | 226 |

##### Imports

- `react`
- `&src/components/Dialog/DialogWithHeader`
- `&src/utils`

---

#### `frontend/src/features/application-flow/AggregatorQuotesModal.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [AggregatorQuotesModal.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/AggregatorQuotesModal.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/AggregatorQuotesModal.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 155 |
| **Size** | 6,183 bytes |

##### Exports

- `default: AggregatorQuotesModal`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `AggregatorQuotesModal` | default export | 9 |

##### Imports

- `react`
- `@mui/icons-material/Star`
- `&src/components/Dialog/DialogWithHeader`
- `&src/services/aggregatorByApplication`

---

#### `frontend/src/features/application-flow/AggregatorQuoteTable.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [AggregatorQuoteTable.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/AggregatorQuoteTable.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/AggregatorQuoteTable.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 1696 |
| **Size** | 62,772 bytes |

##### Exports

- `default: AggregatorQuoteTable`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `AggregatorQuoteTable` | default export | 1695 |

##### Imports

- `react`
- `react-redux`
- `dayjs`
- `@mui/x-data-grid`
- `&src/hooks/useAggregatorDetails`
- `&src/services/aggregatorByApplication`
- `&src/services/aggregatorProjections`
- `&src/services/applications`
- `&src/utils`
- `&src/components/DatePicker`
- `&src/components/Dialog/DialogWithHeader`
- `&src/components/feedback/FullScreenLoader`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/features/manage-aggregator/ManageAggregatorForm`
- `&src/features/application-flow/AddCharges`
- `&src/utils/secureStorage`

---

#### `frontend/src/features/application-flow/AggregatorSelectionModal.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [AggregatorSelectionModal.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/AggregatorSelectionModal.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/AggregatorSelectionModal.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 178 |
| **Size** | 6,881 bytes |

##### Exports

- `default: AggregatorSelectionModal`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `AggregatorSelectionModal` | default export | 10 |

##### Imports

- `react`
- `@mui/icons-material/Add`
- `@mui/icons-material/Groups`
- `&src/components/Dialog/DialogWithHeader`
- `&src/services/manageAggregator`

---

#### `frontend/src/features/application-flow/ApplicationFlowDialog.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ApplicationFlowDialog.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/ApplicationFlowDialog.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/ApplicationFlowDialog.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 306 |
| **Size** | 11,891 bytes |

##### Exports

- `default: ApplicationFlowDialog`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ApplicationFlowDialog` | default export | 41 |

##### Imports

- `react`
- `react-redux`
- `@mui/icons-material/Timeline`
- `@mui/icons-material/CancelOutlined`
- `@mui/icons-material/HelpOutline`
- `&src/components/Dialog/DialogWithHeader`
- `&src/features/application-flow/RoleBasedWorkflowStepper`
- `&src/features/application-flow/WorkflowTabs`
- `&src/features/application-flow/ApplicationHelpdeskSection`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/utils`
- `&src/utils/secureStorage`

---

#### `frontend/src/features/application-flow/ApplicationFlowRejectDialog.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ApplicationFlowRejectDialog.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/ApplicationFlowRejectDialog.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/ApplicationFlowRejectDialog.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 71 |
| **Size** | 2,013 bytes |

##### Exports

- `ApplicationFlowRejectDialog`
- `default: ApplicationFlowRejectDialog`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ApplicationFlowRejectDialog` | exported | 13 |
| `ApplicationFlowRejectDialog` | default export | 70 |

##### Imports

- `react`
- `@mui/icons-material`
- `&src/components/Dialog/DialogWithHeader`

---

#### `frontend/src/features/application-flow/ApplicationFlowRow.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ApplicationFlowRow.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/ApplicationFlowRow.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/ApplicationFlowRow.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 515 |
| **Size** | 24,486 bytes |

##### Exports

- `ApplicationFlowRow`
- `default: ApplicationFlowRow`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ApplicationFlowRow` | exported | 39 |
| `ApplicationFlowRow` | default export | 514 |
| `isWaiverApplication` | function | 29 |

##### Imports

- `react`
- `prop-types`
- `&src/utils`
- `&src/components/table/common/StatusChipOrSelect`
- `&src/features/application-flow/RoleBasedStepper`
- `&src/constants/PaymentAggregratorConstant`

---

#### `frontend/src/features/application-flow/ApplicationFlowStepper.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ApplicationFlowStepper.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/ApplicationFlowStepper.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/ApplicationFlowStepper.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 102 |
| **Size** | 4,242 bytes |

##### Exports

- `default: ApplicationFlowStepper`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ApplicationFlowStepper` | default export | 15 |

##### Imports

- `react`
- `prop-types`
- `@mui/material`
- `@mui/icons-material/CheckCircle`
- `@mui/icons-material/RadioButtonUnchecked`

---

#### `frontend/src/features/application-flow/ApplicationFlowTable.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ApplicationFlowTable.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/ApplicationFlowTable.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/ApplicationFlowTable.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 362 |
| **Size** | 12,411 bytes |

##### Exports

- `ApplicationFlowTable`
- `default: ApplicationFlowTable`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ApplicationFlowTable` | exported | 48 |
| `ApplicationFlowTable` | default export | 361 |

##### Imports

- `react`
- `prop-types`
- `&src/components/table/common`
- `&src/components/Filters`
- `&src/hooks/useApplicationFlowTable`
- `&src/store/applicationFlowSlice`
- `&src/features/application-flow/ApplicationFlowRow`
- `&src/features/application-flow/ApplicationFlowRejectDialog`
- `&src/features/application-flow/ApplicationQueryModal`

---

#### `frontend/src/features/application-flow/ApplicationHelpdeskSection.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ApplicationHelpdeskSection.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/ApplicationHelpdeskSection.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/ApplicationHelpdeskSection.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 204 |
| **Size** | 7,576 bytes |

##### Exports

- `ApplicationHelpdeskSection`
- `default: ApplicationHelpdeskSection`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ApplicationHelpdeskSection` | exported | 28 |
| `ApplicationHelpdeskSection` | default export | 203 |

##### Imports

- `react`
- `&src/components/TicketChatSection`
- `&src/services/helpdesk`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/utils/auth`
- `&src/utils/queryChat`

---

#### `frontend/src/features/application-flow/ApplicationQueryModal.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ApplicationQueryModal.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/ApplicationQueryModal.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/ApplicationQueryModal.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 721 |
| **Size** | 30,254 bytes |

##### Exports

- `ApplicationQueryModal`
- `default: ApplicationQueryModal`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ApplicationQueryModal` | exported | 57 |
| `ApplicationQueryModal` | default export | 719 |

##### Imports

- `react`
- `prop-types`
- `&src/components/Dialog/DialogWithHeader`
- `&src/hooks/useApplicationQuery`
- `&src/utils`

---

#### `frontend/src/features/application-flow/CustomerAcceptanceModal.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [CustomerAcceptanceModal.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/CustomerAcceptanceModal.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/CustomerAcceptanceModal.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 644 |
| **Size** | 25,049 bytes |

##### Exports

- `default: CustomerAcceptanceModal`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `CustomerAcceptanceModal` | default export | 41 |

##### Imports

- `react`
- `&src/components/Dialog/DialogWithHeader`
- `&src/services/aggregatorProjections`
- `&src/services/aggregatorByApplication`
- `&src/constants/PaymentAggregratorConstant`
- `&src/utils/calculation`
- `&src/utils`
- `html2canvas`
- `jspdf`

---

#### `frontend/src/features/application-flow/GetRates.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [GetRates.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/GetRates.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/GetRates.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 627 |
| **Size** | 23,160 bytes |

##### Exports

- `default: GetRates`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `GetRates` | default export | 626 |

##### Imports

- `react`
- `@mui/icons-material`
- `&src/constants/PaymentAggregratorConstant`
- `&src/services/aggregatorByApplication`
- `&src/services/aggregatorProjections`
- `&src/services/applications`
- `&src/utils`
- `&src/components/Dialog/DialogWithHeader`
- `&src/components/feedback/FullScreenLoader`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`

---

#### `frontend/src/features/application-flow/index.js`

| Property | Value |
| --- | --- |
| **Source File** | [index.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/index.js) |
| **Repository Path** | `frontend/src/features/application-flow/index.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 14 |
| **Size** | 1,446 bytes |

##### Exports

- `ApplicationFlowTable`
- `ApplicationFlowRow`
- `ApplicationFlowStepper`
- `ProjectionUpdateModal`
- `AggregatorSelectionModal`
- `AggregatorQuotesModal`
- `CustomerAcceptanceModal`
- `POFreezeModal`
- `ApplicationFlowDialog`
- `RoleBasedWorkflowStepper`
- `WorkflowTabs`
- `ProjectDetailsTable`
- `ApplicationQueryModal`
- `RoleBasedStepper`

---

#### `frontend/src/features/application-flow/POForm.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [POForm.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/POForm.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/POForm.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 286 |
| **Size** | 13,207 bytes |

##### Exports

- `default: POForm`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `POForm` | default export | 285 |

##### Imports

- `react`
- `@mui/icons-material/Assignment`
- `@mui/icons-material/Business`
- `@mui/icons-material/Badge`
- `@mui/icons-material/Description`
- `&src/components/AutocompleteDropdown`
- `&src/components/Dialog/DialogWithHeader`
- `&src/components/feedback/FullScreenLoader`

---

#### `frontend/src/features/application-flow/POFreezeModal.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [POFreezeModal.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/POFreezeModal.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/POFreezeModal.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 131 |
| **Size** | 4,286 bytes |

##### Exports

- `default: POFreezeModal`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `POFreezeModal` | default export | 6 |

##### Imports

- `react`
- `@mui/material`
- `@mui/icons-material/LockOpen`
- `&src/constants/PaymentAggregratorConstant`
- `&src/components/Dialog/DialogWithHeader`

---

#### `frontend/src/features/application-flow/ProjectDetailsTable.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ProjectDetailsTable.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/ProjectDetailsTable.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/ProjectDetailsTable.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 87 |
| **Size** | 3,980 bytes |

##### Exports

- `default: ProjectDetailsTable`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ProjectDetailsTable` | default export | 14 |

##### Imports

- `react`
- `&src/utils`

---

#### `frontend/src/features/application-flow/ProjectionTableRow.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ProjectionTableRow.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/ProjectionTableRow.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/ProjectionTableRow.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 115 |
| **Size** | 4,039 bytes |

##### Exports

- `ProjectionTableRow`
- `default: ProjectionTableRow`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ProjectionTableRow` | exported | 16 |
| `ProjectionTableRow` | default export | 114 |

##### Imports

- `react`
- `@mui/icons-material`

---

#### `frontend/src/features/application-flow/ProjectionUpdateModal.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ProjectionUpdateModal.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/ProjectionUpdateModal.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/ProjectionUpdateModal.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 113 |
| **Size** | 4,251 bytes |

##### Exports

- `default: ProjectionUpdateModal`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ProjectionUpdateModal` | default export | 9 |

##### Imports

- `react`
- `@mui/icons-material/TrendingUp`
- `&src/components/Dialog/DialogWithHeader`
- `&src/constants/PaymentAggregratorConstant`

---

#### `frontend/src/features/application-flow/QuoteTable.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [QuoteTable.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/QuoteTable.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/QuoteTable.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 1066 |
| **Size** | 44,293 bytes |

##### Exports

- `default: QuoteTable`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `QuoteTable` | default export | 1066 |

##### Imports

- `react`
- `&src/components/Dialog/DialogWithHeader`
- `&src/hooks/usePOGenerator`
- `&src/services/aggregatorByApplication`
- `&src/services/aggregatorProjections`
- `&src/services/applications`
- `&src/utils`
- `&src/utils/calculation`
- `@mui/icons-material`
- `&src/components/table/common/EndAlignedCell`
- `&src/components/feedback/FullScreenLoader`
- `&src/components/feedback/NoData`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/features/application-flow/GetRates`
- `&src/features/application-flow/POForm`
- `react-redux`
- `&src/store/applicationFlowSlice`

---

#### `frontend/src/features/application-flow/RoleBasedStepper.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [RoleBasedStepper.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/RoleBasedStepper.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/RoleBasedStepper.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 618 |
| **Size** | 20,994 bytes |

##### Exports

- `default: RoleBasedStepper`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `RoleBasedStepper` | default export | 94 |

##### Imports

- `react`
- `prop-types`
- `@mui/material/styles`
- `@mui/material/StepConnector`
- `@mui/icons-material`
- `react-redux`
- `&src/store/applicationFlowSlice`
- `&src/utils/secureStorage`

---

#### `frontend/src/features/application-flow/RoleBasedWorkflowStepper.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [RoleBasedWorkflowStepper.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/RoleBasedWorkflowStepper.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/RoleBasedWorkflowStepper.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 246 |
| **Size** | 8,408 bytes |

##### Exports

- `default: RoleBasedWorkflowStepper`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `RoleBasedWorkflowStepper` | default export | 94 |

##### Imports

- `react`
- `react-redux`
- `@mui/material/styles`
- `@mui/icons-material/Description`
- `@mui/icons-material/Hub`
- `@mui/icons-material/Percent`
- `@mui/icons-material/ThumbsUpDown`
- `@mui/icons-material/AssignmentTurnedIn`
- `&src/utils`
- `@mui/material/StepConnector`

---

#### `frontend/src/features/application-flow/UpdateProjectionPercentage.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [UpdateProjectionPercentage.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/UpdateProjectionPercentage.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/UpdateProjectionPercentage.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 333 |
| **Size** | 14,445 bytes |

##### Exports

- `UpdateProjectionPercentage`
- `default: UpdateProjectionPercentage`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `UpdateProjectionPercentage` | exported | 40 |
| `UpdateProjectionPercentage` | default export | 332 |

##### Imports

- `react`
- `&src/components/table/common`
- `&src/constants/PaymentAggregratorConstant`
- `&src/services/aggregatorProjections`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/components/feedback/FullScreenLoader`
- `&src/utils/calculation`
- `&src/utils`
- `react-redux`
- `&src/store/applicationFlowSlice`
- `&src/features/application-flow/ProjectionTableRow`
- `&src/features/application-flow/AddChannelModal`

---

#### `frontend/src/features/application-flow/WorkflowTabs.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [WorkflowTabs.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/application-flow/WorkflowTabs.jsx) |
| **Repository Path** | `frontend/src/features/application-flow/WorkflowTabs.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 575 |
| **Size** | 25,123 bytes |

##### Exports

- `default: WorkflowTabs`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `WorkflowTabs` | default export | 34 |

##### Imports

- `react`
- `react-redux`
- `@mui/icons-material`
- `@mui/material`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/services/applications`
- `&src/utils`
- `&src/features/application-flow/ProjectDetailsTable`
- `&src/features/application-flow/UpdateProjectionPercentage`
- `&src/features/application-flow/AggregatorQuoteTable`
- `&src/features/application-flow/AcceptedQuoteTable`
- `&src/features/application-flow/POForm`
- `&src/hooks/usePOGenerator`
- `&src/utils/secureStorage`

---

#### `frontend/src/features/helpdesk/HelpDeskTicketFields.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [HelpDeskTicketFields.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/helpdesk/HelpDeskTicketFields.jsx) |
| **Repository Path** | `frontend/src/features/helpdesk/HelpDeskTicketFields.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 101 |
| **Size** | 3,243 bytes |

##### Exports

- `FormSectionHeader`
- `HelpDeskTicketFields`
- `default: HelpDeskTicketFields`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `FormSectionHeader` | exported | 9 |
| `HelpDeskTicketFields` | exported | 41 |
| `HelpDeskTicketFields` | default export | 100 |

##### Imports

- `react`
- `@mui/material`

---

#### `frontend/src/features/helpdesk/ManageHelpDeskForm.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ManageHelpDeskForm.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/helpdesk/ManageHelpDeskForm.jsx) |
| **Repository Path** | `frontend/src/features/helpdesk/ManageHelpDeskForm.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 108 |
| **Size** | 3,278 bytes |

##### Exports

- `ManageHelpDeskForm`
- `default: ManageHelpDeskForm`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ManageHelpDeskForm` | exported | 25 |
| `ManageHelpDeskForm` | default export | 107 |

##### Imports

- `react`
- `&src/components/feedback/FullScreenLoader`
- `&src/hooks/useManageHelpDeskForm`
- `&src/features/helpdesk/HelpDeskTicketFields`
- `&src/components/TicketChatSection`

---

#### `frontend/src/features/manage-aggregator/ManageAggregatorForm.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ManageAggregatorForm.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/manage-aggregator/ManageAggregatorForm.jsx) |
| **Repository Path** | `frontend/src/features/manage-aggregator/ManageAggregatorForm.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 362 |
| **Size** | 14,419 bytes |

##### Exports

- `default: ManageAggregatorForm`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ManageAggregatorForm` | default export | 361 |

##### Imports

- `react`
- `formik`
- `&src/components/AutocompleteDropdown`
- `&src/components/form/FormFields`
- `&src/components/Label`
- `&src/components/feedback/FullScreenLoader`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/constants/PaymentAggregratorConstant`
- `&src/services/manageAggregator`
- `&src/utils`
- `&src/utils/validationSchemas`
- `&src/features/payment-aggregator/FormSectionHeader`

---

#### `frontend/src/features/payment-aggregator/ApplicationForm.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ApplicationForm.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/payment-aggregator/ApplicationForm.jsx) |
| **Repository Path** | `frontend/src/features/payment-aggregator/ApplicationForm.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 419 |
| **Size** | 14,699 bytes |

##### Exports

- `ApplicationForm`
- `default: ApplicationForm`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ApplicationForm` | exported | 158 |
| `ApplicationForm` | default export | 418 |
| `CollapsibleSectionCard` | React component | 43 |

##### Imports

- `react`
- `&src/components/feedback/FullScreenLoader`
- `&src/constants/PaymentAggregratorConstant`
- `&src/hooks/useApplicationForm`
- `&src/utils`
- `&src/features/payment-aggregator/MerchantEntityProfileSection`
- `&src/features/payment-aggregator/MerchantContactSection`
- `&src/features/payment-aggregator/MerchantIntegrationSection`
- `&src/features/payment-aggregator/MerchantProjectionsSection`
- `&src/features/payment-aggregator/MerchantDocumentsSection`
- `&src/features/payment-aggregator/ApplicationFormActionButtons`
- `&src/utils/secureStorage`

---

#### `frontend/src/features/payment-aggregator/ApplicationFormActionButtons.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ApplicationFormActionButtons.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/payment-aggregator/ApplicationFormActionButtons.jsx) |
| **Repository Path** | `frontend/src/features/payment-aggregator/ApplicationFormActionButtons.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 229 |
| **Size** | 8,761 bytes |

##### Exports

- `ApplicationFormActionButtons`
- `default: ApplicationFormActionButtons`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ApplicationFormActionButtons` | exported | 19 |
| `ApplicationFormActionButtons` | default export | 228 |

##### Imports

- `react`
- `@mui/icons-material`
- `&src/components/Dialog/ConfirmationDialogWithReason`
- `&src/constants/PaymentAggregratorConstant`

---

#### `frontend/src/features/payment-aggregator/FormSectionHeader.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [FormSectionHeader.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/payment-aggregator/FormSectionHeader.jsx) |
| **Repository Path** | `frontend/src/features/payment-aggregator/FormSectionHeader.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 34 |
| **Size** | 1,154 bytes |

##### Exports

- `FormSectionHeader`
- `default: FormSectionHeader`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `FormSectionHeader` | exported | 3 |
| `FormSectionHeader` | default export | 33 |

##### Imports

- `react`
- `@mui/material`

---

#### `frontend/src/features/payment-aggregator/MerchantContactSection.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [MerchantContactSection.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/payment-aggregator/MerchantContactSection.jsx) |
| **Repository Path** | `frontend/src/features/payment-aggregator/MerchantContactSection.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 83 |
| **Size** | 2,810 bytes |

##### Exports

- `MerchantContactSection`
- `default: MerchantContactSection`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `MerchantContactSection` | exported | 25 |
| `MerchantContactSection` | default export | 82 |
| `LabelWithInfo` | React component | 8 |

##### Imports

- `react`
- `@mui/material`
- `@mui/icons-material`
- `&src/components/form/FormFields`
- `&src/components/Label`
- `&src/features/payment-aggregator/FormSectionHeader`

---

#### `frontend/src/features/payment-aggregator/MerchantDocumentsSection.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [MerchantDocumentsSection.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/payment-aggregator/MerchantDocumentsSection.jsx) |
| **Repository Path** | `frontend/src/features/payment-aggregator/MerchantDocumentsSection.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 728 |
| **Size** | 27,068 bytes |

##### Exports

- `MerchantDocumentsSection`
- `default: MerchantDocumentsSection`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `MerchantDocumentsSection` | exported | 367 |
| `MerchantDocumentsSection` | default export | 727 |
| `RecommendationCard` | React component | 38 |

##### Imports

- `react`
- `&src/components/FileUploadOrView`
- `&src/components/AutocompleteDropdown`
- `&src/components/Label`
- `&src/features/payment-aggregator/FormSectionHeader`

---

#### `frontend/src/features/payment-aggregator/MerchantEntityProfileSection.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [MerchantEntityProfileSection.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/payment-aggregator/MerchantEntityProfileSection.jsx) |
| **Repository Path** | `frontend/src/features/payment-aggregator/MerchantEntityProfileSection.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 416 |
| **Size** | 14,389 bytes |

##### Exports

- `MerchantEntityProfileSection`
- `default: MerchantEntityProfileSection`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `MerchantEntityProfileSection` | exported | 56 |
| `MerchantEntityProfileSection` | default export | 415 |
| `LabelWithInfo` | React component | 27 |

##### Imports

- `react`
- `&src/components/Dialog/DialogWithHeader`
- `&src/components/form/FormFields`
- `&src/components/AutocompleteDropdown`
- `&src/components/Label`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/constants/PaymentAggregratorConstant`
- `&src/features/payment-aggregator/FormSectionHeader`

---

#### `frontend/src/features/payment-aggregator/MerchantIntegrationSection.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [MerchantIntegrationSection.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/payment-aggregator/MerchantIntegrationSection.jsx) |
| **Repository Path** | `frontend/src/features/payment-aggregator/MerchantIntegrationSection.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 55 |
| **Size** | 2,107 bytes |

##### Exports

- `MerchantIntegrationSection`
- `default: MerchantIntegrationSection`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `MerchantIntegrationSection` | exported | 12 |
| `MerchantIntegrationSection` | default export | 54 |

##### Imports

- `react`
- `@mui/material`
- `@mui/icons-material`
- `&src/components/form/FormFields`
- `&src/components/Label`
- `&src/features/payment-aggregator/FormSectionHeader`

---

#### `frontend/src/features/payment-aggregator/MerchantProjectionsSection.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [MerchantProjectionsSection.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/features/payment-aggregator/MerchantProjectionsSection.jsx) |
| **Repository Path** | `frontend/src/features/payment-aggregator/MerchantProjectionsSection.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 300 |
| **Size** | 10,124 bytes |

##### Exports

- `MerchantProjectionsSection`
- `default: MerchantProjectionsSection`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `MerchantProjectionsSection` | exported | 51 |
| `MerchantProjectionsSection` | default export | 299 |
| `LabelWithInfo` | React component | 23 |

##### Imports

- `react`
- `&src/components/Dialog/DialogWithHeader`
- `&src/components/form/FormFields`
- `&src/components/AutocompleteDropdown`
- `&src/components/Label`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/features/payment-aggregator/FormSectionHeader`

---

#### `frontend/src/hooks/ScrollTop.js`

| Property | Value |
| --- | --- |
| **Source File** | [ScrollTop.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/hooks/ScrollTop.js) |
| **Repository Path** | `frontend/src/hooks/ScrollTop.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 14 |
| **Size** | 268 bytes |

##### Exports

- `default: ScrollTop`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ScrollTop` | default export | 13 |

##### Imports

- `react`
- `react-router-dom`

---

#### `frontend/src/hooks/useAdminRoleSwitcher.js`

| Property | Value |
| --- | --- |
| **Source File** | [useAdminRoleSwitcher.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/hooks/useAdminRoleSwitcher.js) |
| **Repository Path** | `frontend/src/hooks/useAdminRoleSwitcher.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 331 |
| **Size** | 12,071 bytes |

##### Exports

- `useAdminRoleSwitcher`
- `default: useAdminRoleSwitcher`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `useAdminRoleSwitcher` | exported | 16 |
| `useAdminRoleSwitcher` | default export | 330 |

##### Imports

- `react`
- `&src/services/locationServices`

---

#### `frontend/src/hooks/useAggregatorDetails.js`

| Property | Value |
| --- | --- |
| **Source File** | [useAggregatorDetails.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/hooks/useAggregatorDetails.js) |
| **Repository Path** | `frontend/src/hooks/useAggregatorDetails.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 37 |
| **Size** | 1,301 bytes |

##### Exports

- `default: useAggregatorDetails`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `useAggregatorDetails` | default export | 36 |

##### Imports

- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/services/manageAggregator`
- `react`
- `&src/hooks/useToggle`

---

#### `frontend/src/hooks/useApplicationFlowTable.js`

| Property | Value |
| --- | --- |
| **Source File** | [useApplicationFlowTable.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/hooks/useApplicationFlowTable.js) |
| **Repository Path** | `frontend/src/hooks/useApplicationFlowTable.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 213 |
| **Size** | 7,867 bytes |

##### Exports

- `useApplicationFlowTable`
- `default: useApplicationFlowTable`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `useApplicationFlowTable` | exported | 15 |
| `useApplicationFlowTable` | default export | 212 |

##### Imports

- `react`
- `react-redux`
- `&src/store/applicationFlowSlice`
- `&src/hooks/usePOGenerator`
- `&src/hooks/useQueryWebSocket`
- `&src/utils`
- `&src/services/applications`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/utils/secureStorage`

---

#### `frontend/src/hooks/useApplicationForm.js`

| Property | Value |
| --- | --- |
| **Source File** | [useApplicationForm.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/hooks/useApplicationForm.js) |
| **Repository Path** | `frontend/src/hooks/useApplicationForm.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 284 |
| **Size** | 11,966 bytes |

##### Exports

- `default: useApplicationForm`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `useApplicationForm` | default export | 283 |

##### Imports

- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/services/applications`
- `&src/utils/validationSchemas`
- `formik`
- `react`
- `&src/utils/secureStorage`

---

#### `frontend/src/hooks/useApplicationQuery.js`

| Property | Value |
| --- | --- |
| **Source File** | [useApplicationQuery.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/hooks/useApplicationQuery.js) |
| **Repository Path** | `frontend/src/hooks/useApplicationQuery.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 325 |
| **Size** | 11,521 bytes |

##### Exports

- `useApplicationQuery`
- `default: useApplicationQuery`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `useApplicationQuery` | exported | 13 |
| `useApplicationQuery` | default export | 324 |

##### Imports

- `react`
- `&src/services/helpdesk`
- `&src/services/applications`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/hooks/useQueryWebSocket`
- `&src/utils/auth`
- `&src/utils/queryChat`

---

#### `frontend/src/hooks/useHelpDesk.js`

| Property | Value |
| --- | --- |
| **Source File** | [useHelpDesk.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/hooks/useHelpDesk.js) |
| **Repository Path** | `frontend/src/hooks/useHelpDesk.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 269 |
| **Size** | 9,836 bytes |

##### Exports

- `default: useHelpDesk`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `useHelpDesk` | default export | 19 |

##### Imports

- `react`
- `&src/hooks/useToggle`
- `&src/hooks/useQueryWebSocket`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/services/helpdesk`
- `&src/utils/excelExport`

---

#### `frontend/src/hooks/useManageAggregator.js`

| Property | Value |
| --- | --- |
| **Source File** | [useManageAggregator.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/hooks/useManageAggregator.js) |
| **Repository Path** | `frontend/src/hooks/useManageAggregator.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 324 |
| **Size** | 11,897 bytes |

##### Exports

- `default: useManageAggregator`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `useManageAggregator` | default export | 26 |
| `extractApiError` | function | 9 |

##### Imports

- `react`
- `&src/hooks/useAggregatorDetails`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/services/manageAggregator`
- `&src/utils`
- `&src/utils/excelExport`
- `&src/utils/secureStorage`

---

#### `frontend/src/hooks/useManageHelpDeskForm.js`

| Property | Value |
| --- | --- |
| **Source File** | [useManageHelpDeskForm.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/hooks/useManageHelpDeskForm.js) |
| **Repository Path** | `frontend/src/hooks/useManageHelpDeskForm.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 151 |
| **Size** | 5,440 bytes |

##### Exports

- `useManageHelpDeskForm`
- `default: useManageHelpDeskForm`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `useManageHelpDeskForm` | exported | 15 |
| `useManageHelpDeskForm` | default export | 150 |

##### Imports

- `react`
- `formik`
- `&src/constants/PaymentAggregratorConstant`
- `&src/services/applications`
- `&src/services/helpdesk`
- `&src/utils/validationSchemas`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/utils/auth`
- `&src/utils/queryChat`

---

#### `frontend/src/hooks/usePOGenerator.js`

| Property | Value |
| --- | --- |
| **Source File** | [usePOGenerator.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/hooks/usePOGenerator.js) |
| **Repository Path** | `frontend/src/hooks/usePOGenerator.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 117 |
| **Size** | 4,710 bytes |

##### Exports

- `default: usePOGenerator`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `usePOGenerator` | default export | 116 |

##### Imports

- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/constants/PaymentAggregratorConstant`
- `&src/services/applications`
- `&src/utils/validationSchemas`
- `formik`
- `react`
- `react-redux`
- `&src/store/applicationFlowSlice`

---

#### `frontend/src/hooks/useQueryWebSocket.js`

| Property | Value |
| --- | --- |
| **Source File** | [useQueryWebSocket.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/hooks/useQueryWebSocket.js) |
| **Repository Path** | `frontend/src/hooks/useQueryWebSocket.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 98 |
| **Size** | 3,417 bytes |

##### Exports

- `default: useQueryWebSocket`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `useQueryWebSocket` | default export | 10 |

##### Imports

- `react`

---

#### `frontend/src/hooks/useToggle.js`

| Property | Value |
| --- | --- |
| **Source File** | [useToggle.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/hooks/useToggle.js) |
| **Repository Path** | `frontend/src/hooks/useToggle.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 13 |
| **Size** | 314 bytes |

##### Exports

- `default: useToggle`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `useToggle` | default export | 12 |

##### Imports

- `react`

---

#### `frontend/src/index.css`

| Property | Value |
| --- | --- |
| **Source File** | [index.css](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/index.css) |
| **Repository Path** | `frontend/src/index.css` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | CSS |
| **Lines** | 3 |
| **Size** | 60 bytes |

---

#### `frontend/src/main.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [main.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/main.jsx) |
| **Repository Path** | `frontend/src/main.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 26 |
| **Size** | 735 bytes |

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `bootstrap` | function | 7 |

##### Imports

- `react`
- `react-dom/client`
- `react-redux`
- `&src/utils/secureStorage`
- `./index.css`

---

#### `frontend/src/pages/AggregratorDashboard.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [AggregratorDashboard.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/pages/AggregratorDashboard.jsx) |
| **Repository Path** | `frontend/src/pages/AggregratorDashboard.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 234 |
| **Size** | 7,124 bytes |

##### Exports

- `default: AggregratorDashboard`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `AggregratorDashboard` | default export | 231 |
| `transformProjectionData` | function | 50 |

##### Imports

- `&src/components/Dialog/DialogWithHeader`
- `&src/components/form/FormFields`
- `&src/components/Headers/SectionHeader`
- `&src/components/feedback/FullScreenLoader`
- `&src/components/table/common/StatusChipOrSelect`
- `&src/components/table/ExpandableTable`
- `&src/components/table/TransactionRateTable`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/hooks/useToggle`
- `&src/services/applications`
- `&src/utils`
- `@mui/material`
- `@mui/icons-material`
- `react`

---

#### `frontend/src/pages/Annexures/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/pages/Annexures/index.jsx) |
| **Repository Path** | `frontend/src/pages/Annexures/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 835 |
| **Size** | 32,410 bytes |

##### Exports

- `default: AnnexuresPage`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `AnnexuresPage` | default export | 65 |
| `formatBytes` | function | 43 |
| `formatDate` | function | 51 |

##### Imports

- `react`
- `&src/components/Dialog/DialogWithHeader`
- `&src/components/Headers/SectionHeader`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/utils/auth`
- `&src/services/axiosConfig`
- `&src/utils/secureStorage`

---

#### `frontend/src/pages/Applications/AggregatorApplicationsTable.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [AggregatorApplicationsTable.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/pages/Applications/AggregatorApplicationsTable.jsx) |
| **Repository Path** | `frontend/src/pages/Applications/AggregatorApplicationsTable.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 566 |
| **Size** | 28,144 bytes |

##### Exports

- `default: AggregatorApplicationsTable`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `AggregatorApplicationsTable` | default export | 43 |

##### Imports

- `react`
- `react-redux`
- `&src/components/table/common/StatusChipOrSelect`
- `&src/components/feedback/NoData`
- `&src/store/applicationFlowSlice`
- `&src/utils`
- `&src/utils/secureStorage`

---

#### `frontend/src/pages/Applications/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/pages/Applications/index.jsx) |
| **Repository Path** | `frontend/src/pages/Applications/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 387 |
| **Size** | 12,986 bytes |

##### Exports

- `default: Applications`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `Applications` | default export | 35 |

##### Imports

- `react`
- `react-redux`
- `react-router-dom`
- `&src/features/application-flow`
- `&src/components/Headers/SectionHeader`
- `&src/components/Dialog/DialogWithHeader`
- `&src/features/payment-aggregator/ApplicationForm`
- `&src/components/feedback/FullScreenLoader`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/hooks/useAggregatorDetails`
- `&src/services/applications`
- `&src/store/applicationFlowSlice`
- `&src/utils/excelExport`
- `&src/utils`
- `&src/pages/Applications/AggregatorApplicationsTable`
- `&src/utils/secureStorage`

---

#### `frontend/src/pages/Dashboard.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [Dashboard.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/pages/Dashboard.jsx) |
| **Repository Path** | `frontend/src/pages/Dashboard.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 720 |
| **Size** | 26,861 bytes |

##### Exports

- `default: Dashboard`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `Dashboard` | default export | 50 |

##### Imports

- `react`
- `react-redux`
- `react-router-dom`
- `&src/features/application-flow`
- `&src/components/Headers/SectionHeader`
- `&src/components/common/CommonKpiCards`
- `&src/components/Dialog/DialogWithHeader`
- `&src/features/payment-aggregator/ApplicationForm`
- `&src/features/application-flow/RoleBasedStepper`
- `&src/components/feedback/FullScreenLoader`
- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/constants/PaymentAggregratorConstant`
- `&src/routes/routesConfig`
- `&src/store/applicationFlowSlice`
- `&src/utils/excelExport`
- `&src/services/applications`
- `&src/utils`
- `&src/utils/secureStorage`

---

#### `frontend/src/pages/Errors/AccessDenied.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [AccessDenied.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/pages/Errors/AccessDenied.jsx) |
| **Repository Path** | `frontend/src/pages/Errors/AccessDenied.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 119 |
| **Size** | 3,672 bytes |

##### Overview

============================================================================

##### Exports

- `default: AccessDenied`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `AccessDenied` | default export | 118 |

##### Imports

- `react`
- `@mui/material`
- `@mui/icons-material`
- `react-router-dom`
- `&src/utils/cookies`

---

#### `frontend/src/pages/Errors/NotFound.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [NotFound.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/pages/Errors/NotFound.jsx) |
| **Repository Path** | `frontend/src/pages/Errors/NotFound.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 111 |
| **Size** | 3,373 bytes |

##### Overview

============================================================================

##### Exports

- `default: NotFound`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `NotFound` | default export | 110 |

##### Imports

- `react`
- `@mui/material`
- `@mui/icons-material`
- `react-router-dom`

---

#### `frontend/src/pages/Errors/ServerError.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ServerError.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/pages/Errors/ServerError.jsx) |
| **Repository Path** | `frontend/src/pages/Errors/ServerError.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 111 |
| **Size** | 3,426 bytes |

##### Overview

============================================================================

##### Exports

- `default: ServerError`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ServerError` | default export | 110 |

##### Imports

- `react`
- `@mui/material`
- `@mui/icons-material`
- `react-router-dom`

---

#### `frontend/src/pages/Errors/ServiceDown.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ServiceDown.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/pages/Errors/ServiceDown.jsx) |
| **Repository Path** | `frontend/src/pages/Errors/ServiceDown.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 237 |
| **Size** | 7,244 bytes |

##### Overview

============================================================================

##### Exports

- `default: ServiceDown`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ServiceDown` | default export | 236 |

##### Imports

- `react`
- `axios`

---

#### `frontend/src/pages/HelpDesk.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [HelpDesk.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/pages/HelpDesk.jsx) |
| **Repository Path** | `frontend/src/pages/HelpDesk.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 569 |
| **Size** | 23,598 bytes |

##### Exports

- `default: ManageHelpDesk`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ManageHelpDesk` | default export | 568 |

##### Imports

- `react`
- `&src/components/Dialog/ConfirmationDialogWithReason`
- `&src/components/Dialog/DialogWithHeader`
- `&src/components/Headers/SectionHeader`
- `&src/components/feedback/FullScreenLoader`
- `&src/components/feedback/NoData`
- `&src/components/table/common/StatusChipOrSelect`
- `&src/constants/PaymentAggregratorConstant`
- `&src/features/application-flow/ApplicationQueryModal`
- `&src/features/helpdesk/ManageHelpDeskForm`
- `&src/hooks/useHelpDesk`
- `&src/utils`
- `&src/components/Filters`
- `&src/utils/queryChat`

---

#### `frontend/src/pages/Login/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/pages/Login/index.jsx) |
| **Repository Path** | `frontend/src/pages/Login/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 497 |
| **Size** | 19,847 bytes |

##### Exports

- `default: LoginModule`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `LoginModule` | default export | 496 |

##### Imports

- `react`
- `react-router-dom`
- `&src/utils/cookies`
- `&src/routes/routesConfig`
- `&src/assets`
- `&src/components/form/FormFields`
- `&src/components/feedback/FullScreenLoader`
- `&src/pages/Login/useLogin`

---

#### `frontend/src/pages/Login/useLogin.js`

| Property | Value |
| --- | --- |
| **Source File** | [useLogin.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/pages/Login/useLogin.js) |
| **Repository Path** | `frontend/src/pages/Login/useLogin.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 257 |
| **Size** | 9,004 bytes |

##### Exports

- `IS_DEV_OR_UAT`
- `useLogin`
- `default: useLogin`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `IS_DEV_OR_UAT` | exported | 17 |
| `useLogin` | exported | 37 |
| `useLogin` | default export | 256 |

##### Imports

- `&src/components/feedback/ToastNotifications/useStatusWiseAlert`
- `&src/routes/routesConfig`
- `&src/services/authServices`
- `&src/utils/storage`
- `&src/utils/cookies`
- `&src/utils/validationSchemas`
- `&src/store/applicationFlowSlice`
- `formik`
- `react`
- `react-redux`
- `react-router-dom`

---

#### `frontend/src/pages/ManageAggregator.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ManageAggregator.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/pages/ManageAggregator.jsx) |
| **Repository Path** | `frontend/src/pages/ManageAggregator.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 492 |
| **Size** | 19,349 bytes |

##### Exports

- `default: ManageAggregator`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ManageAggregator` | default export | 491 |

##### Imports

- `react`
- `&src/components/Dialog/ConfirmationDialogWithReason`
- `&src/components/Dialog/DialogWithHeader`
- `&src/components/Headers/SectionHeader`
- `&src/components/feedback/FullScreenLoader`
- `&src/components/feedback/NoData`
- `&src/components/table/common/StatusChipOrSelect`
- `&src/features/manage-aggregator/ManageAggregatorForm`
- `&src/hooks/useManageAggregator`
- `&src/components/Filters`

---

#### `frontend/src/pages/QADashboard/components/DatabaseTablesManager.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [DatabaseTablesManager.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/pages/QADashboard/components/DatabaseTablesManager.jsx) |
| **Repository Path** | `frontend/src/pages/QADashboard/components/DatabaseTablesManager.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 528 |
| **Size** | 23,149 bytes |

##### Exports

- `default: DatabaseTablesManager`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `DatabaseTablesManager` | default export | 36 |

##### Imports

- `react`
- `&src/services/applications`
- `&src/pages/QADashboard/components/TruncateConfirmModal`

---

#### `frontend/src/pages/QADashboard/components/TruncateConfirmModal.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [TruncateConfirmModal.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/pages/QADashboard/components/TruncateConfirmModal.jsx) |
| **Repository Path** | `frontend/src/pages/QADashboard/components/TruncateConfirmModal.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 103 |
| **Size** | 3,516 bytes |

##### Exports

- `default: TruncateConfirmModal`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `TruncateConfirmModal` | default export | 11 |

##### Imports

- `react`
- `@mui/icons-material`
- `&src/components/Dialog/DialogWithHeader`

---

#### `frontend/src/pages/QADashboard/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/pages/QADashboard/index.jsx) |
| **Repository Path** | `frontend/src/pages/QADashboard/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 865 |
| **Size** | 41,289 bytes |

##### Exports

- `default: QADashboard`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `QADashboard` | default export | 267 |
| `notifyLogSubscribers` | function | 56 |

##### API Paths Referenced

- `/applications/locations/zones`
- `/applications/locations/regions?zone_id=1`
- `/applications/locations/branches?zone_id=1&region_id=10`
- `/applications/locations/hierarchy`
- `/get-all-applications/00000?status=all&page=1&pageSize=10`
- `/applications/stage-metrics`
- `/helpdesk/`

##### Imports

- `react`
- `axios`
- `&src/services/axiosConfig`
- `&src/services/apiUrls`
- `&src/pages/QADashboard/components/DatabaseTablesManager`

---

#### `frontend/src/routes/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/routes/index.jsx) |
| **Repository Path** | `frontend/src/routes/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 136 |
| **Size** | 4,200 bytes |

##### Exports

- `default: RoutingProvider`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `RoutingProvider` | default export | 135 |
| `RouteTitle` | React component | 16 |
| `ProtectedRoute` | React component | 23 |
| `renderRoutes` | function | 31 |
| `PublicRoutes` | React component | 56 |
| `ProtectedRoutes` | React component | 71 |
| `checkIsAuthenticated` | function | 95 |
| `getEffectiveUserRole` | function | 100 |

##### Imports

- `react`
- `&src/components/feedback/FullScreenLoader`
- `&src/constants/PaymentAggregratorConstant`
- `&src/components/layout/ProtectedLayout`
- `&src/components/layout/PageErrorBoundary`
- `&src/components/common/NetworkStatusBanner`
- `&src/utils/cookies`
- `react-router-dom`

---

#### `frontend/src/routes/routesConfig.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [routesConfig.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/routes/routesConfig.jsx) |
| **Repository Path** | `frontend/src/routes/routesConfig.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 136 |
| **Size** | 4,736 bytes |

##### Exports

- `APPLICATION_ROUTES_URLS`
- `DEFAULT_ROUTES`
- `PROTECTED_ROUTES`
- `PUBLIC_ERROR_ROUTES`

##### API Paths Referenced

- `/applications`
- `/helpdesk`
- `/qa-dashboard`

##### Imports

- `&src/utils/lazyWithRetry`

---

#### `frontend/src/services/aggregatorByApplication.js`

| Property | Value |
| --- | --- |
| **Source File** | [aggregatorByApplication.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/services/aggregatorByApplication.js) |
| **Repository Path** | `frontend/src/services/aggregatorByApplication.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 60 |
| **Size** | 2,161 bytes |

##### Exports

- `default: aggregatorByApplication`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `aggregatorByApplication` | default export | 59 |

##### Imports

- `&src/services/apiUrls`
- `&src/services/axiosConfig`

---

#### `frontend/src/services/aggregatorProjections.js`

| Property | Value |
| --- | --- |
| **Source File** | [aggregatorProjections.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/services/aggregatorProjections.js) |
| **Repository Path** | `frontend/src/services/aggregatorProjections.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 97 |
| **Size** | 3,536 bytes |

##### Exports

- `default: aggregatorProjections`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `aggregatorProjections` | default export | 97 |

##### Imports

- `&src/services/apiUrls`
- `&src/services/axiosConfig`

---

#### `frontend/src/services/apiUrls.js`

| Property | Value |
| --- | --- |
| **Source File** | [apiUrls.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/services/apiUrls.js) |
| **Repository Path** | `frontend/src/services/apiUrls.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 140 |
| **Size** | 7,467 bytes |

##### Exports

- `default: ApiUrls`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ApiUrls` | default export | 139 |

##### API Paths Referenced

- `/auth/login`
- `/token`
- `/dev-login`
- `/auth/uat-roles`
- `/applications/locations/zones`
- `/applications/locations/regions?zone_id=${encodeURIComponent(zoneId)}`
- `/applications/locations/regions`
- `/applications/locations/branches?${q}`
- `/applications/locations/branches`
- `/applications/locations/hierarchy`
- `/get-all-applications/${safeZoneId}?${q}`
- `/get-all-applications/${safeZoneId}`
- `/get-single-applications/${applicationId}`
- `/applications/stage-metrics`
- `/applications/generate-sanction-letter/${applicationId}`
- `/applications/${applicationId}/resend-po-email`
- `/applications`
- `/applications/${applicationId}`
- `/applications/${accountNo}`
- `/files/upload`
- `/files/download/${fileId}`
- `/files/delete/${fileId}`
- `/manage-aggregator`
- `/manage-aggregator/${aggregatorId}`
- `/manage-aggregator/${aggregatorId}/reset-credentials`
- `/manage-aggregator/audit-logs${params ? `
- `/manage-aggregator/${aggregatorId}/audit-logs`
- `/applications/payment-aggregators`
- `/applications/${applicationId}/aggregators/${aggregatorId}/projections`
- `/applications/${applicationId}/aggregators/${aggregatorId}/projections/${projectionId}`

---

#### `frontend/src/services/applications.js`

| Property | Value |
| --- | --- |
| **Source File** | [applications.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/services/applications.js) |
| **Repository Path** | `frontend/src/services/applications.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 277 |
| **Size** | 10,249 bytes |

##### Exports

- `default: applicationServices`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `applicationServices` | default export | 275 |

##### API Paths Referenced

- `/api/files/download/${fileId}`

##### Imports

- `&src/services/apiUrls`
- `&src/services/axiosConfig`

---

#### `frontend/src/services/authServices.js`

| Property | Value |
| --- | --- |
| **Source File** | [authServices.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/services/authServices.js) |
| **Repository Path** | `frontend/src/services/authServices.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 59 |
| **Size** | 2,407 bytes |

##### Exports

- `default: AuthServices`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `AuthServices` | default export | 58 |

##### API Paths Referenced

- `/auth/dev-token?${params.toString()}`

##### Imports

- `&src/services/apiUrls`
- `&src/services/axiosConfig`

---

#### `frontend/src/services/axiosConfig.js`

| Property | Value |
| --- | --- |
| **Source File** | [axiosConfig.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/services/axiosConfig.js) |
| **Repository Path** | `frontend/src/services/axiosConfig.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 259 |
| **Size** | 9,435 bytes |

##### Exports

- `IS_CRYPTO_ENABLED`
- `clearApiCache`
- `baseApi`
- `getMethod`
- `postMethod`
- `putMethod`
- `deleteMethod`
- `patchMethod`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `IS_CRYPTO_ENABLED` | exported | 12 |
| `clearApiCache` | exported | 59 |
| `baseApi` | exported | 82 |
| `getMethod` | exported | 255 |
| `postMethod` | exported | 256 |
| `putMethod` | exported | 257 |
| `deleteMethod` | exported | 258 |
| `patchMethod` | exported | 259 |
| `decryptResponseEnvelope` | function | 27 |
| `setHeaders` | function | 70 |
| `apiServiceErrorHandler` | function | 182 |
| `handleRequest` | function | 193 |

##### Imports

- `axios`
- `&src/utils/cookies`
- `&src/utils/crypto`

---

#### `frontend/src/services/helpdesk.js`

| Property | Value |
| --- | --- |
| **Source File** | [helpdesk.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/services/helpdesk.js) |
| **Repository Path** | `frontend/src/services/helpdesk.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 117 |
| **Size** | 3,841 bytes |

##### Exports

- `default: HelpdeskServices`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `HelpdeskServices` | default export | 116 |

##### Imports

- `&src/services/apiUrls`
- `&src/services/axiosConfig`

---

#### `frontend/src/services/locationServices.js`

| Property | Value |
| --- | --- |
| **Source File** | [locationServices.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/services/locationServices.js) |
| **Repository Path** | `frontend/src/services/locationServices.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 22 |
| **Size** | 693 bytes |

##### Exports

- `locationServices`
- `default: locationServices`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `locationServices` | exported | 3 |
| `locationServices` | default export | 21 |

##### Imports

- `&src/services/axiosConfig`
- `&src/services/apiUrls`

---

#### `frontend/src/services/manageAggregator.js`

| Property | Value |
| --- | --- |
| **Source File** | [manageAggregator.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/services/manageAggregator.js) |
| **Repository Path** | `frontend/src/services/manageAggregator.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 128 |
| **Size** | 4,481 bytes |

##### Exports

- `default: manageAggregatorServices`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `manageAggregatorServices` | default export | 128 |

##### Imports

- `&src/services/apiUrls`
- `&src/services/axiosConfig`

---

#### `frontend/src/store/applicationFlowSlice.js`

| Property | Value |
| --- | --- |
| **Source File** | [applicationFlowSlice.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/store/applicationFlowSlice.js) |
| **Repository Path** | `frontend/src/store/applicationFlowSlice.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 208 |
| **Size** | 9,027 bytes |

##### Exports

- `fetchApplicationDetails`
- `updateApplicationWorkflow`
- `selectApplicationDetails`
- `selectDialogOpen`
- `selectUserRole`
- `selectCurrentStep`
- `selectCurrentWorkflow`
- `selectFlowLoading`
- `selectFlowError`
- `default: applicationFlowSlice`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `fetchApplicationDetails` | exported | 6 |
| `updateApplicationWorkflow` | exported | 20 |
| `selectApplicationDetails` | exported | 200 |
| `selectDialogOpen` | exported | 201 |
| `selectUserRole` | exported | 202 |
| `selectCurrentStep` | exported | 203 |
| `selectCurrentWorkflow` | exported | 204 |
| `selectFlowLoading` | exported | 205 |
| `selectFlowError` | exported | 206 |
| `applicationFlowSlice` | default export | 207 |
| `getActiveStepIndex` | function | 39 |
| `getWorkflowSteps` | function | 59 |

##### Imports

- `@reduxjs/toolkit`
- `&src/services/applications`
- `&src/utils/secureStorage`

---

#### `frontend/src/store/index.js`

| Property | Value |
| --- | --- |
| **Source File** | [index.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/store/index.js) |
| **Repository Path** | `frontend/src/store/index.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 14 |
| **Size** | 371 bytes |

##### Exports

- `store`
- `default: store`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `store` | exported | 3 |
| `store` | default export | 13 |

##### Imports

- `@reduxjs/toolkit`
- `&src/store/applicationFlowSlice`

---

#### `frontend/src/test/setup.js`

| Property | Value |
| --- | --- |
| **Source File** | [setup.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/test/setup.js) |
| **Repository Path** | `frontend/src/test/setup.js` |
| **Architecture Tier** | Tier 1 — Automated Tests (Frontend) |
| **Language / Type** | JavaScript |
| **Lines** | 36 |
| **Size** | 826 bytes |

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `sessionStorageMock` | function | 19 |

##### Imports

- `vitest`

---

#### `frontend/src/theme/cbiTableTheme.js`

| Property | Value |
| --- | --- |
| **Source File** | [cbiTableTheme.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/theme/cbiTableTheme.js) |
| **Repository Path** | `frontend/src/theme/cbiTableTheme.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 77 |
| **Size** | 2,319 bytes |

##### Overview

Central Bank of India (CBI) Centralized Theme & Table Tokens

##### Exports

- `CBI_THEME`
- `default: CBI_THEME`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `CBI_THEME` | exported | 5 |
| `CBI_THEME` | default export | 76 |

---

#### `frontend/src/theme/components.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [components.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/theme/components.jsx) |
| **Repository Path** | `frontend/src/theme/components.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 961 |
| **Size** | 33,373 bytes |

##### Exports

- `getComponentsOverride`
- `default: getComponentsOverride`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `getComponentsOverride` | exported | 3 |
| `getComponentsOverride` | default export | 960 |

##### Imports

- `@mui/material`
- `&src/theme/palette`

---

#### `frontend/src/theme/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/theme/index.jsx) |
| **Repository Path** | `frontend/src/theme/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 25 |
| **Size** | 862 bytes |

##### Exports

- `default: ThemeProvider`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ThemeProvider` | default export | 7 |

##### Imports

- `@mui/material/styles`
- `&src/theme/palette`
- `&src/theme/typography`
- `&src/theme/shadows`
- `&src/theme/components`
- `&src/theme/cbiTableTheme`

---

#### `frontend/src/theme/palette.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [palette.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/theme/palette.jsx) |
| **Repository Path** | `frontend/src/theme/palette.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 193 |
| **Size** | 5,297 bytes |

##### Exports

- `NAVY`
- `RED`
- `GOLD`
- `GREY`
- `INFO`
- `SUCCESS`
- `WARNING`
- `ERROR`
- `GRADIENTS`
- `default: palette`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `NAVY` | exported | 9 |
| `RED` | exported | 25 |
| `GOLD` | exported | 42 |
| `GREY` | exported | 61 |
| `INFO` | exported | 75 |
| `SUCCESS` | exported | 81 |
| `WARNING` | exported | 88 |
| `ERROR` | exported | 95 |
| `GRADIENTS` | exported | 104 |
| `palette` | default export | 192 |

##### Imports

- `@mui/material`

---

#### `frontend/src/theme/shadows.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [shadows.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/theme/shadows.jsx) |
| **Repository Path** | `frontend/src/theme/shadows.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 29 |
| **Size** | 1,030 bytes |

##### Exports

- `shadows`
- `default: shadows`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `shadows` | exported | 1 |
| `shadows` | default export | 28 |

---

#### `frontend/src/theme/themeTokens.js`

| Property | Value |
| --- | --- |
| **Source File** | [themeTokens.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/theme/themeTokens.js) |
| **Repository Path** | `frontend/src/theme/themeTokens.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 54 |
| **Size** | 1,764 bytes |

##### Overview

Centralized Design Tokens for CBI Payment Aggregator Portal.

##### Exports

- `CBI_COLORS`
- `CBI_GRADIENTS`
- `CBI_SHADOWS`
- `default: (anonymous default)`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `CBI_COLORS` | exported | 5 |
| `CBI_GRADIENTS` | exported | 29 |
| `CBI_SHADOWS` | exported | 41 |
| `(anonymous default)` | default export | 49 |

---

#### `frontend/src/theme/typography.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [typography.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/theme/typography.jsx) |
| **Repository Path** | `frontend/src/theme/typography.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 19 |
| **Size** | 724 bytes |

##### Exports

- `typography`
- `default: typography`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `typography` | exported | 2 |
| `typography` | default export | 18 |

##### Imports

- `&src/theme/palette`

---

#### `frontend/src/utils/auth.js`

| Property | Value |
| --- | --- |
| **Source File** | [auth.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/utils/auth.js) |
| **Repository Path** | `frontend/src/utils/auth.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 175 |
| **Size** | 6,437 bytes |

##### Exports

- `ADMIN_USERS`
- `ROLE_SWITCHER_USERS`
- `READ_ONLY_USERS`
- `resolveUserId`
- `isUserAdmin`
- `canUserSwitchRole`
- `isUserReadOnly`
- `getCurrentUserIdentity`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ADMIN_USERS` | exported | 21 |
| `ROLE_SWITCHER_USERS` | exported | 23 |
| `READ_ONLY_USERS` | exported | 25 |
| `resolveUserId` | exported | 46 |
| `isUserAdmin` | exported | 64 |
| `canUserSwitchRole` | exported | 88 |
| `isUserReadOnly` | exported | 104 |
| `getCurrentUserIdentity` | exported | 115 |
| `parseEnvUserList` | function | 14 |
| `readStoredJson` | function | 32 |

##### Imports

- `&src/utils/secureStorage`

---

#### `frontend/src/utils/calculation.js`

| Property | Value |
| --- | --- |
| **Source File** | [calculation.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/utils/calculation.js) |
| **Repository Path** | `frontend/src/utils/calculation.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 849 |
| **Size** | 30,052 bytes |

##### Exports

- `getChannelOrder`
- `getProjectionsForCustomer`
- `generateProjectionArray`
- `calculateProjectionDetails`
- `calculateProjectionDetails1`
- `calculateProjectionDetails_working`
- `getProjectionWithAllow`
- `markAllowedIBTransactions`
- `isZeroProjectionChannel`
- `calculateQuoteRow`
- `calculateTotals`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `getChannelOrder` | exported | 20 |
| `getProjectionsForCustomer` | exported | 48 |
| `generateProjectionArray` | exported | 209 |
| `calculateProjectionDetails` | exported | 243 |
| `calculateProjectionDetails1` | exported | 355 |
| `calculateProjectionDetails_working` | exported | 472 |
| `getProjectionWithAllow` | exported | 584 |
| `markAllowedIBTransactions` | exported | 591 |
| `isZeroProjectionChannel` | exported | 677 |
| `calculateQuoteRow` | exported | 703 |
| `calculateTotals` | exported | 818 |

##### Imports

- `.`

---

#### `frontend/src/utils/cookies.js`

| Property | Value |
| --- | --- |
| **Source File** | [cookies.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/utils/cookies.js) |
| **Repository Path** | `frontend/src/utils/cookies.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 91 |
| **Size** | 3,019 bytes |

##### Overview

CENTRAL BANK OF INDIA — PAPG SESSION & COOKIE MANAGEMENT (ENCRYPTED STORAGE)

##### Exports

- `setCookie`
- `setCookies`
- `getCookie`
- `removeCookie`
- `clearAllCookie`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `setCookies` | function | 19 |
| `getCookie` | function | 41 |
| `removeCookie` | function | 59 |
| `clearAllCookie` | function | 72 |

---

#### `frontend/src/utils/crypto.js`

| Property | Value |
| --- | --- |
| **Source File** | [crypto.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/utils/crypto.js) |
| **Repository Path** | `frontend/src/utils/crypto.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 137 |
| **Size** | 5,207 bytes |

##### Overview

Central Bank of India - Payment Aggregator & RFQ Portal (Admin Frontend)

##### Exports

- `CIPHER_PREFIX`
- `encryptPayload`
- `decryptPayload`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `CIPHER_PREFIX` | exported | 9 |
| `encryptPayload` | exported | 59 |
| `decryptPayload` | exported | 97 |
| `getCryptoApi` | function | 15 |
| `deriveKey` | function | 30 |

---

#### `frontend/src/utils/downloadFile.js`

| Property | Value |
| --- | --- |
| **Source File** | [downloadFile.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/utils/downloadFile.js) |
| **Repository Path** | `frontend/src/utils/downloadFile.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 30 |
| **Size** | 785 bytes |

##### Overview

Centralized Blob File Downloader for Central Bank of India (PAPG)

##### Exports

- `downloadBlobFile`
- `default: downloadBlobFile`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `downloadBlobFile` | exported | 4 |
| `downloadBlobFile` | default export | 29 |

---

#### `frontend/src/utils/excelExport.js`

| Property | Value |
| --- | --- |
| **Source File** | [excelExport.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/utils/excelExport.js) |
| **Repository Path** | `frontend/src/utils/excelExport.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 505 |
| **Size** | 18,968 bytes |

##### Overview

============================================================================

##### Exports

- `XLSX_MIME_TYPE`
- `sanitizeExcelFileName`
- `exportApplicationsToExcel`
- `exportAggregatorsToExcel`
- `exportHelpDeskToExcel`
- `exportCostBenefitAnalysisToExcel`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `XLSX_MIME_TYPE` | exported | 16 |
| `sanitizeExcelFileName` | exported | 27 |
| `exportApplicationsToExcel` | exported | 129 |
| `exportAggregatorsToExcel` | exported | 182 |
| `exportHelpDeskToExcel` | exported | 216 |
| `exportCostBenefitAnalysisToExcel` | exported | 267 |
| `sanitizeSheetName` | function | 42 |
| `sanitizeCellValue` | function | 54 |
| `saveWorkbookAsXlsx` | function | 69 |
| `formatDateTime` | function | 84 |
| `fitToColumn` | function | 105 |

##### Imports

- `xlsx`
- `file-saver`

---

#### `frontend/src/utils/index.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [index.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/utils/index.jsx) |
| **Repository Path** | `frontend/src/utils/index.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | React JSX |
| **Lines** | 261 |
| **Size** | 7,370 bytes |

##### Exports

- `RS`
- `PERCENTAGE`
- `formatDateAndTime`
- `formatDateOnly`
- `formatTimeOnly`
- `getActionsColumn`
- `sumofAggregatorRates`
- `formatNumber`
- `numberInputWithoutArrowsSX`
- `currentDateAndTime`
- `timestamp`
- `toCamelCase`
- `toTitleCase`
- `formatSearchQuery`
- `currentDate`
- `removeEmptySpace`
- `preparePayload`
- `parseResponse`
- `getVerifyButtonProps`
- `hasAggregatorSubmittedQuote`
- `sortAggregatorsByQuote`
- `encodeBase64`
- `getCurrentFinancialYear`
- `ADMIN_USERS`
- `ROLE_SWITCHER_USERS`
- `READ_ONLY_USERS`
- `isUserAdmin`
- `canUserSwitchRole`
- `isUserReadOnly`
- `resolveUserId`
- `formatAppNumber`
- `formatCurrencyINR`
- `FORMAT_MODES`
- `downloadBlobFile`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `RS` | exported | 3 |
| `PERCENTAGE` | exported | 5 |
| `formatDateAndTime` | exported | 6 |
| `formatDateOnly` | exported | 23 |
| `formatTimeOnly` | exported | 35 |
| `getActionsColumn` | exported | 47 |
| `sumofAggregatorRates` | exported | 79 |
| `formatNumber` | exported | 91 |
| `numberInputWithoutArrowsSX` | exported | 96 |
| `currentDateAndTime` | exported | 106 |
| `timestamp` | exported | 117 |
| `toCamelCase` | exported | 121 |
| `toTitleCase` | exported | 132 |
| `formatSearchQuery` | exported | 141 |
| `currentDate` | exported | 148 |
| `removeEmptySpace` | exported | 156 |
| `preparePayload` | exported | 161 |
| `parseResponse` | exported | 170 |
| `getVerifyButtonProps` | exported | 176 |
| `hasAggregatorSubmittedQuote` | exported | 186 |
| `sortAggregatorsByQuote` | exported | 207 |
| `encodeBase64` | exported | 233 |
| `getCurrentFinancialYear` | exported | 247 |

##### Imports

- `&src/components/table/common/ActionColumn`
- `&src/constants/PaymentAggregratorConstant`

---

#### `frontend/src/utils/lazyWithRetry.js`

| Property | Value |
| --- | --- |
| **Source File** | [lazyWithRetry.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/utils/lazyWithRetry.js) |
| **Repository Path** | `frontend/src/utils/lazyWithRetry.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 32 |
| **Size** | 1,291 bytes |

##### Exports

- `lazyWithRetry`
- `default: lazyWithRetry`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `lazyWithRetry` | exported | 8 |
| `lazyWithRetry` | default export | 31 |

##### Imports

- `react`
- `&src/utils/secureStorage`

---

#### `frontend/src/utils/numberFormatter.js`

| Property | Value |
| --- | --- |
| **Source File** | [numberFormatter.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/utils/numberFormatter.js) |
| **Repository Path** | `frontend/src/utils/numberFormatter.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 55 |
| **Size** | 1,757 bytes |

##### Overview

Centralized Number & Currency Formatter for Central Bank of India (PAPG)

##### Exports

- `FORMAT_MODES`
- `formatAppNumber`
- `formatCurrencyINR`
- `default: formatAppNumber`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `FORMAT_MODES` | exported | 5 |
| `formatAppNumber` | exported | 18 |
| `formatCurrencyINR` | exported | 48 |
| `formatAppNumber` | default export | 54 |

---

#### `frontend/src/utils/queryChat.js`

| Property | Value |
| --- | --- |
| **Source File** | [queryChat.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/utils/queryChat.js) |
| **Repository Path** | `frontend/src/utils/queryChat.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 288 |
| **Size** | 8,558 bytes |

##### Overview

Shared utilities for formatting and parsing application query / helpdesk chat messages

##### Exports

- `getRoleColor`
- `getRoleFullLabel`
- `getInitials`
- `formatChatTimestamp`
- `formatSenderLabel`
- `parseChatMessages`
- `formatIdentitySummary`
- `isMessageFromCurrentUser`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `getRoleColor` | exported | 14 |
| `getRoleFullLabel` | exported | 19 |
| `getInitials` | exported | 36 |
| `formatChatTimestamp` | exported | 53 |
| `formatSenderLabel` | exported | 73 |
| `parseChatMessages` | exported | 150 |
| `formatIdentitySummary` | exported | 252 |
| `isMessageFromCurrentUser` | exported | 268 |
| `cleanMetaToken` | function | 47 |
| `parseMetaParts` | function | 103 |

---

#### `frontend/src/utils/secureStorage.js`

| Property | Value |
| --- | --- |
| **Source File** | [secureStorage.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/utils/secureStorage.js) |
| **Repository Path** | `frontend/src/utils/secureStorage.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 257 |
| **Size** | 7,282 bytes |

##### Overview

Encrypted browser storage layer (localStorage + sessionStorage) using AES-256-GCM.

##### Exports

- `hydrateSecureStorage`
- `flushSecureStorage`
- `setSecureItem`
- `getSecureRawItem`
- `getSecureItem`
- `removeSecureItem`
- `clearSecureStorage`
- `isValueEncrypted`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `hydrateSecureStorage` | exported | 128 |
| `flushSecureStorage` | exported | 140 |
| `setSecureItem` | exported | 148 |
| `getSecureRawItem` | exported | 170 |
| `getSecureItem` | exported | 203 |
| `removeSecureItem` | exported | 212 |
| `clearSecureStorage` | exported | 235 |
| `isValueEncrypted` | exported | 256 |
| `getStorageKeySecret` | function | 20 |
| `getSessionStore` | function | 28 |
| `getLocalStore` | function | 31 |
| `hasWebCrypto` | function | 34 |
| `serializeValue` | function | 37 |
| `parseMaybeJson` | function | 42 |
| `persistEncrypted` | function | 51 |
| `hydrateSingleStore` | function | 81 |

##### Imports

- `&src/utils/crypto`

---

#### `frontend/src/utils/storage.js`

| Property | Value |
| --- | --- |
| **Source File** | [storage.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/utils/storage.js) |
| **Repository Path** | `frontend/src/utils/storage.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 65 |
| **Size** | 2,199 bytes |

##### Overview

ENCRYPTED STORAGE UTILITIES (AES-256-GCM backed SessionStorage + LocalStorage)

##### Exports

- `setEncryptedItem`
- `getDecryptedItem`
- `setStoredItem`
- `getStoredItem`
- `removeItem`
- `hydrateSecureStorage`
- `flushSecureStorage`
- `isValueEncrypted`
- `getSecureRawItem`
- `clearSecureStorage`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `setEncryptedItem` | exported | 25 |
| `getDecryptedItem` | exported | 34 |
| `setStoredItem` | exported | 44 |
| `getStoredItem` | exported | 53 |
| `removeItem` | exported | 63 |

---

#### `frontend/src/utils/validationSchemas.js`

| Property | Value |
| --- | --- |
| **Source File** | [validationSchemas.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/src/utils/validationSchemas.js) |
| **Repository Path** | `frontend/src/utils/validationSchemas.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 233 |
| **Size** | 9,286 bytes |

##### Exports

- `isAlphanumeric`
- `isPassword`
- `isAlphaNumeric`
- `getLoginSchema`
- `loginSchema`
- `applicationFormSchema`
- `aggregatorFormSchema`
- `poFormSchema`
- `helpDeskFormSchema`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `isAlphanumeric` | exported | 5 |
| `isPassword` | exported | 8 |
| `isAlphaNumeric` | exported | 9 |
| `getLoginSchema` | exported | 11 |
| `loginSchema` | exported | 28 |
| `applicationFormSchema` | exported | 30 |
| `aggregatorFormSchema` | exported | 144 |
| `poFormSchema` | exported | 182 |
| `helpDeskFormSchema` | exported | 218 |

##### Imports

- `yup`
- `&src/utils/secureStorage`

---

#### `frontend/tailwind.config.js`

| Property | Value |
| --- | --- |
| **Source File** | [tailwind.config.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/tailwind.config.js) |
| **Repository Path** | `frontend/tailwind.config.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 17 |
| **Size** | 283 bytes |

##### Exports

- `default: (anonymous default)`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `(anonymous default)` | default export | 2 |

---

#### `frontend/vite.config.js`

| Property | Value |
| --- | --- |
| **Source File** | [vite.config.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/frontend/vite.config.js) |
| **Repository Path** | `frontend/vite.config.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (Admin & Bank Portal UI) |
| **Language / Type** | JavaScript |
| **Lines** | 141 |
| **Size** | 3,704 bytes |

##### Exports

- `default: defineConfig`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `defineConfig` | default export | 7 |

##### API Paths Referenced

- `/applications`
- `/get-all-applications`
- `/get-single-applications`
- `/manage-aggregator`
- `/payment-aggregator`
- `/files`
- `/helpdesk`
- `/auth`
- `/token`
- `/generate-purchase-order`

##### Imports

- `vite`
- `@vitejs/plugin-react`
- `vite-tsconfig-paths`
- `path`

---

### 6.4 External Aggregator Portal (`aggregator-portal/`) (19 files)

#### `aggregator-portal/.env.example`

| Property | Value |
| --- | --- |
| **Source File** | [.env.example](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/.env.example) |
| **Repository Path** | `aggregator-portal/.env.example` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | Environment Template |
| **Lines** | 7 |
| **Size** | 414 bytes |

##### Environment Variable Keys (Template Only)

- `VITE_API_URL`
- `VITE_DEV_MODE`
- `VITE_E2E_ENCRYPTION_ENABLED`
- `VITE_ENCRYPTION_KEY`

---

#### `aggregator-portal/index.html`

| Property | Value |
| --- | --- |
| **Source File** | [index.html](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/index.html) |
| **Repository Path** | `aggregator-portal/index.html` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | HTML |
| **Lines** | 16 |
| **Size** | 729 bytes |

---

#### `aggregator-portal/package.json`

| Property | Value |
| --- | --- |
| **Source File** | [package.json](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/package.json) |
| **Repository Path** | `aggregator-portal/package.json` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | JSON |
| **Lines** | 27 |
| **Size** | 653 bytes |

**Package:** `central-bank-aggregator-portal` (`1.0.0`)

##### npm Scripts

| Script | Command |
| --- | --- |
| `dev` | `vite --port 5174 --host 0.0.0.0` |
| `build` | `vite build` |
| `preview` | `vite preview --port 5174 --host 0.0.0.0` |

##### Dependencies

`axios`, `clsx`, `lucide-react`, `react`, `react-dom`, `react-router-dom`, `tailwind-merge`

##### Dev Dependencies

`@vitejs/plugin-react`, `autoprefixer`, `postcss`, `tailwindcss`, `vite`

---

#### `aggregator-portal/postcss.config.js`

| Property | Value |
| --- | --- |
| **Source File** | [postcss.config.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/postcss.config.js) |
| **Repository Path** | `aggregator-portal/postcss.config.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | JavaScript |
| **Lines** | 6 |
| **Size** | 81 bytes |

##### Exports

- `default: (anonymous default)`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `(anonymous default)` | default export | 1 |

---

#### `aggregator-portal/src/App.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [App.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/src/App.jsx) |
| **Repository Path** | `aggregator-portal/src/App.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | React JSX |
| **Lines** | 136 |
| **Size** | 4,690 bytes |

##### Exports

- `default: App`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `App` | default export | 44 |
| `ProtectedLayout` | React component | 12 |

##### Imports

- `react`
- `react-router-dom`
- `./components/Navbar`
- `./components/ForcePasswordResetModal`
- `./pages/Login`
- `./pages/Dashboard`
- `./pages/RfqDetails`
- `./pages/QuoteHistory`
- `./services/api`

---

#### `aggregator-portal/src/components/ForcePasswordResetModal.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [ForcePasswordResetModal.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/src/components/ForcePasswordResetModal.jsx) |
| **Repository Path** | `aggregator-portal/src/components/ForcePasswordResetModal.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | React JSX |
| **Lines** | 184 |
| **Size** | 8,821 bytes |

##### Exports

- `default: ForcePasswordResetModal`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ForcePasswordResetModal` | default export | 4 |

##### Imports

- `react`
- `./Icons`
- `../services/api`

---

#### `aggregator-portal/src/components/Icons.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [Icons.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/src/components/Icons.jsx) |
| **Repository Path** | `aggregator-portal/src/components/Icons.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | React JSX |
| **Lines** | 164 |
| **Size** | 10,906 bytes |

##### Exports

- `ShieldCheck`
- `Lock`
- `Mail`
- `RefreshCw`
- `ArrowRight`
- `ArrowLeft`
- `ArrowUpRight`
- `AlertCircle`
- `AlertTriangle`
- `CheckCircle2`
- `XCircle`
- `Building2`
- `LogOut`
- `KeyRound`
- `FileText`
- `FileCheck`
- `Clock`
- `Calendar`
- `Search`
- `Percent`
- `Send`
- `Loader2`
- `Info`
- `ShieldAlert`
- `Bell`
- `FileCheck2`
- `TrendingUp`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `ShieldCheck` | exported | 2 |
| `Lock` | exported | 8 |
| `Mail` | exported | 14 |
| `RefreshCw` | exported | 20 |
| `ArrowRight` | exported | 26 |
| `ArrowLeft` | exported | 32 |
| `ArrowUpRight` | exported | 38 |
| `AlertCircle` | exported | 44 |
| `AlertTriangle` | exported | 50 |
| `CheckCircle2` | exported | 56 |
| `XCircle` | exported | 62 |
| `Building2` | exported | 68 |
| `LogOut` | exported | 74 |
| `KeyRound` | exported | 80 |
| `FileText` | exported | 86 |
| `FileCheck` | exported | 92 |
| `Clock` | exported | 98 |
| `Calendar` | exported | 104 |
| `Search` | exported | 110 |
| `Percent` | exported | 116 |
| `Send` | exported | 122 |
| `Loader2` | exported | 128 |
| `Info` | exported | 134 |
| `ShieldAlert` | exported | 140 |
| `Bell` | exported | 146 |
| `FileCheck2` | exported | 152 |
| `TrendingUp` | exported | 158 |

##### Imports

- `react`

---

#### `aggregator-portal/src/components/Navbar.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [Navbar.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/src/components/Navbar.jsx) |
| **Repository Path** | `aggregator-portal/src/components/Navbar.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | React JSX |
| **Lines** | 92 |
| **Size** | 3,958 bytes |

##### Exports

- `default: Navbar`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `Navbar` | default export | 5 |

##### Imports

- `react`
- `react-router-dom`
- `./Icons`
- `../services/api`

---

#### `aggregator-portal/src/index.css`

| Property | Value |
| --- | --- |
| **Source File** | [index.css](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/src/index.css) |
| **Repository Path** | `aggregator-portal/src/index.css` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | CSS |
| **Lines** | 25 |
| **Size** | 501 bytes |

---

#### `aggregator-portal/src/main.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [main.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/src/main.jsx) |
| **Repository Path** | `aggregator-portal/src/main.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | React JSX |
| **Lines** | 10 |
| **Size** | 243 bytes |

##### Imports

- `react-dom/client`
- `./App.jsx`
- `./index.css`

---

#### `aggregator-portal/src/pages/Dashboard.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [Dashboard.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/src/pages/Dashboard.jsx) |
| **Repository Path** | `aggregator-portal/src/pages/Dashboard.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | React JSX |
| **Lines** | 260 |
| **Size** | 13,600 bytes |

##### Exports

- `default: Dashboard`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `Dashboard` | default export | 5 |

##### Imports

- `react`
- `react-router-dom`
- `../components/Icons`
- `../services/api`

---

#### `aggregator-portal/src/pages/Login.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [Login.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/src/pages/Login.jsx) |
| **Repository Path** | `aggregator-portal/src/pages/Login.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | React JSX |
| **Lines** | 215 |
| **Size** | 8,970 bytes |

##### Exports

- `default: Login`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `Login` | default export | 6 |

##### Imports

- `react`
- `react-router-dom`
- `../components/Icons`
- `../services/api`
- `../components/ForcePasswordResetModal`

---

#### `aggregator-portal/src/pages/QuoteHistory.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [QuoteHistory.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/src/pages/QuoteHistory.jsx) |
| **Repository Path** | `aggregator-portal/src/pages/QuoteHistory.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | React JSX |
| **Lines** | 130 |
| **Size** | 6,594 bytes |

##### Exports

- `default: QuoteHistory`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `QuoteHistory` | default export | 5 |

##### Imports

- `react`
- `react-router-dom`
- `../components/Icons`
- `../services/api`

---

#### `aggregator-portal/src/pages/RfqDetails.jsx`

| Property | Value |
| --- | --- |
| **Source File** | [RfqDetails.jsx](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/src/pages/RfqDetails.jsx) |
| **Repository Path** | `aggregator-portal/src/pages/RfqDetails.jsx` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | React JSX |
| **Lines** | 376 |
| **Size** | 17,169 bytes |

##### Exports

- `default: RfqDetails`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `RfqDetails` | default export | 18 |

##### Imports

- `react`
- `react-router-dom`
- `../services/api`

---

#### `aggregator-portal/src/services/api.js`

| Property | Value |
| --- | --- |
| **Source File** | [api.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/src/services/api.js) |
| **Repository Path** | `aggregator-portal/src/services/api.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | JavaScript |
| **Lines** | 108 |
| **Size** | 3,466 bytes |

##### Exports

- `authService`
- `rfqService`
- `default: api`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `authService` | exported | 68 |
| `rfqService` | exported | 92 |
| `api` | default export | 107 |

##### API Paths Referenced

- `/auth/captcha`
- `/auth/login`
- `/auth/reset-password`
- `/auth/me`

##### Imports

- `axios`
- `../utils/crypto`

---

#### `aggregator-portal/src/utils/crypto.js`

| Property | Value |
| --- | --- |
| **Source File** | [crypto.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/src/utils/crypto.js) |
| **Repository Path** | `aggregator-portal/src/utils/crypto.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | JavaScript |
| **Lines** | 102 |
| **Size** | 3,063 bytes |

##### Overview

Central Bank of India - Payment Aggregator & RFQ Portal

##### Exports

- `CIPHER_PREFIX`
- `encryptPayload`
- `decryptPayload`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `CIPHER_PREFIX` | exported | 9 |
| `encryptPayload` | exported | 31 |
| `decryptPayload` | exported | 64 |
| `deriveKey` | function | 14 |

---

#### `aggregator-portal/src/utils/masking.js`

| Property | Value |
| --- | --- |
| **Source File** | [masking.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/src/utils/masking.js) |
| **Repository Path** | `aggregator-portal/src/utils/masking.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | JavaScript |
| **Lines** | 35 |
| **Size** | 1,007 bytes |

##### Overview

Central Bank of India - PAPG Vendor Aggregator Portal

##### Exports

- `maskPAN`
- `maskBankAccount`
- `maskMobile`
- `maskEmail`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `maskPAN` | exported | 5 |
| `maskBankAccount` | exported | 11 |
| `maskMobile` | exported | 18 |
| `maskEmail` | exported | 27 |

---

#### `aggregator-portal/tailwind.config.js`

| Property | Value |
| --- | --- |
| **Source File** | [tailwind.config.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/tailwind.config.js) |
| **Repository Path** | `aggregator-portal/tailwind.config.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | JavaScript |
| **Lines** | 25 |
| **Size** | 500 bytes |

##### Exports

- `default: (anonymous default)`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `(anonymous default)` | default export | 2 |

---

#### `aggregator-portal/vite.config.js`

| Property | Value |
| --- | --- |
| **Source File** | [vite.config.js](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/aggregator-portal/vite.config.js) |
| **Repository Path** | `aggregator-portal/vite.config.js` |
| **Architecture Tier** | Tier 1 — Presentation Tier (External Aggregator RFQ Portal) |
| **Language / Type** | JavaScript |
| **Lines** | 17 |
| **Size** | 328 bytes |

##### Exports

- `default: defineConfig`

##### Components, Hooks & Functions

| Name | Kind | Line |
| --- | --- | ---: |
| `defineConfig` | default export | 3 |

##### Imports

- `vite`
- `@vitejs/plugin-react`

---

### 6.5 DevOps & Utility Scripts (`scripts/`) (13 files)

#### `scripts/kill-ports.bat`

| Property | Value |
| --- | --- |
| **Source File** | [kill-ports.bat](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/scripts/kill-ports.bat) |
| **Repository Path** | `scripts/kill-ports.bat` |
| **Architecture Tier** | DevOps / Launcher / Migration Scripts |
| **Language / Type** | Windows Batch |
| **Lines** | 26 |
| **Size** | 845 bytes |

##### Script Preview

```bat
@echo off
setlocal enabledelayedexpansion
:: ============================================================
:: Universal kill-ports.bat (100% Pure CMD / Batch)
:: Frees application ports using netstat and taskkill.
:: Usage:
::   kill-ports.bat              (cleans default dev ports)
::   kill-ports.bat 9003 3001    (cleans specific ports)
:: ============================================================
echo [Kill-Ports] Checking and freeing active development ports...
set "PORTS=9003 3001 5173 5174 8000 8080 3000"
if not "%~1"=="" set "PORTS=%*"
for %%P in (%PORTS%) do (
for /f "tokens=5" %%A in ('netstat -aon ^| findstr ":%%P " 2^>nul') do (
if not "%%A"=="" if not "%%A"=="0" (
echo   Killing PID %%A on port %%P
taskkill /F /PID %%A >nul 2>&1
)
)
)
echo [OK] Selected ports cleared.
```

---

#### `scripts/phase2_oracle_migration.sql`

| Property | Value |
| --- | --- |
| **Source File** | [phase2_oracle_migration.sql](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/scripts/phase2_oracle_migration.sql) |
| **Repository Path** | `scripts/phase2_oracle_migration.sql` |
| **Architecture Tier** | DevOps / Launcher / Migration Scripts |
| **Language / Type** | SQL |
| **Lines** | 163 |
| **Size** | 9,431 bytes |

---

#### `scripts/README.md`

| Property | Value |
| --- | --- |
| **Source File** | [README.md](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/scripts/README.md) |
| **Repository Path** | `scripts/README.md` |
| **Architecture Tier** | DevOps / Launcher / Migration Scripts |
| **Language / Type** | Markdown |
| **Lines** | 91 |
| **Size** | 3,626 bytes |

##### Overview

Universal Project Scripts (100% Pure CMD / Batch)

##### Headings

- # Universal Project Scripts (100% Pure CMD / Batch)
- ## 📁 Directory Structure
- ## ⚡ 1. Share Entire Modules (`scripts\share\`)
- ### **Pack Full Backend & Frontend Modules:**
- ### **Apply Packages:**
- ## 🚀 2. Run Services (`scripts\run\`)
- ## 📦 3. Patch & Deploy Changed Files (`scripts\deploy\`)
- ## 🛑 4. Free Ports (`scripts\kill-ports.bat`)

---

#### `scripts/run/README.md`

| Property | Value |
| --- | --- |
| **Source File** | [README.md](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/scripts/run/README.md) |
| **Repository Path** | `scripts/run/README.md` |
| **Architecture Tier** | DevOps / Launcher / Migration Scripts |
| **Language / Type** | Markdown |
| **Lines** | 27 |
| **Size** | 1,040 bytes |

##### Overview

Universal Run Scripts — Quick Reference

##### Headings

- # Universal Run Scripts — Quick Reference
- ## 🚀 Quick Start
- ## 📁 Available Scripts
- ## 🌐 Dynamic URL & Port Detection

---

#### `scripts/run/Start-Backend.bat`

| Property | Value |
| --- | --- |
| **Source File** | [Start-Backend.bat](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/scripts/run/Start-Backend.bat) |
| **Repository Path** | `scripts/run/Start-Backend.bat` |
| **Architecture Tier** | DevOps / Launcher / Migration Scripts |
| **Language / Type** | Windows Batch |
| **Lines** | 132 |
| **Size** | 4,491 bytes |

##### Script Preview

```bat
@echo off
setlocal enabledelayedexpansion
title Universal Backend Server (100% Pure CMD)
:: ============================================================
:: Universal Start-Backend.bat (100% Pure CMD / Batch)
:: Generic Backend launcher for FastAPI, Flask, Django, Node, Go, Java.
:: Location: scripts/run/
:: ============================================================
set "ENV_MODE=%~1"
if "%ENV_MODE%"=="" set "ENV_MODE=DEV"
:: ── Resolve project root dynamically ─────────────────────────
pushd "%~dp0..\.."
set "PROJECT_ROOT=%CD%"
popd
for %%I in ("%PROJECT_ROOT%") do set "PROJECT_NAME=%%~nxI"
:: Auto-detect Backend directory
set "BACKEND_DIR="
if exist "%PROJECT_ROOT%\backend" (
set "BACKEND_DIR=%PROJECT_ROOT%\backend"
) else if exist "%PROJECT_ROOT%\server" (
set "BACKEND_DIR=%PROJECT_ROOT%\server"
) else if exist "%PROJECT_ROOT%\api" (
set "BACKEND_DIR=%PROJECT_ROOT%\api"
) else if exist "%PROJECT_ROOT%\app" (
set "BACKEND_DIR=%PROJECT_ROOT%"
```

---

#### `scripts/run/Start-Dev-3Tier.bat`

| Property | Value |
| --- | --- |
| **Source File** | [Start-Dev-3Tier.bat](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/scripts/run/Start-Dev-3Tier.bat) |
| **Repository Path** | `scripts/run/Start-Dev-3Tier.bat` |
| **Architecture Tier** | DevOps / Launcher / Migration Scripts |
| **Language / Type** | Windows Batch |
| **Lines** | 30 |
| **Size** | 1,383 bytes |

##### Script Preview

```bat
@echo off
setlocal
cd /d "%~dp0..\.."
echo ============================================================================
echo   PAPG PORTAL - 3-TIER DEVELOPMENT STACK LAUNCHER
echo ============================================================================
echo   Tier 3 (Data)        : SQLite (backend\paws.db) / Oracle DB
echo   Tier 2 (Application) : FastAPI API + Services   - http://127.0.0.1:8000
echo   Tier 1 (Presentation): React + Vite (Encrypted) - http://localhost:5174
echo ============================================================================
echo.
echo [Tier 3] Checking database layer...
if exist "backend\.venv\Scripts\python.exe" (
"backend\.venv\Scripts\python.exe" -c "import sys; sys.path.insert(0, 'backend'); from app.database.engine import check_oracle_health; print('  Oracle healthy:', check_oracle_health())"
) else (
echo   [WARN] backend\.venv not found. Skipping DB check.
)
echo.
echo [Tier 2] Starting Backend API Server on :8000...
start "PAPG Tier-2 Backend (:8000)" cmd /k "cd /d \"%cd%\backend\" && .venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000"
echo [Tier 1] Starting Frontend Dev Server on :5174...
start "PAPG Tier-1 Frontend (:5174)" cmd /k "cd /d \"%cd%\frontend\" && npm run dev -- --port 5174"
echo.
echo All 3 tiers launched. Check the opened Backend and Frontend windows.
endlocal
```

---

#### `scripts/run/Start-Dev.bat`

| Property | Value |
| --- | --- |
| **Source File** | [Start-Dev.bat](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/scripts/run/Start-Dev.bat) |
| **Repository Path** | `scripts/run/Start-Dev.bat` |
| **Architecture Tier** | DevOps / Launcher / Migration Scripts |
| **Language / Type** | Windows Batch |
| **Lines** | 57 |
| **Size** | 2,202 bytes |

##### Script Preview

```bat
@echo off
setlocal enabledelayedexpansion
title Universal Dev Launcher (100% Pure CMD)
:: ============================================================
:: Universal Start-Dev.bat (100% Pure CMD / Batch)
:: Generic development launcher for ANY fullstack / multi-service project.
:: Location: scripts/run/
:: ============================================================
set "ENV_MODE=%~1"
if "%ENV_MODE%"=="" set "ENV_MODE=DEV"
:: ── Resolve project root dynamically ─────────────────────────
pushd "%~dp0..\.."
set "PROJECT_ROOT=%CD%"
popd
for %%I in ("%PROJECT_ROOT%") do set "PROJECT_NAME=%%~nxI"
set "RUN_DIR=%PROJECT_ROOT%\scripts\run"
cls
echo.
echo  ============================================================
echo     %PROJECT_NAME%  --  DEV LAUNCHER
echo  ============================================================
echo  Environment  :  %ENV_MODE%
echo  Project Root :  %PROJECT_ROOT%
echo.
echo  Opening application services in dedicated windows.
```

---

#### `scripts/run/Start-Frontend.bat`

| Property | Value |
| --- | --- |
| **Source File** | [Start-Frontend.bat](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/scripts/run/Start-Frontend.bat) |
| **Repository Path** | `scripts/run/Start-Frontend.bat` |
| **Architecture Tier** | DevOps / Launcher / Migration Scripts |
| **Language / Type** | Windows Batch |
| **Lines** | 65 |
| **Size** | 1,938 bytes |

##### Script Preview

```bat
@echo off
setlocal enabledelayedexpansion
title Universal Frontend Server (100% Pure CMD)
:: ============================================================
:: Universal Start-Frontend.bat (100% Pure CMD / Batch)
:: Generic Frontend launcher for Vite, React, Next.js, Vue, Angular.
:: Location: scripts/run/
:: ============================================================
:: ── Resolve project root dynamically ─────────────────────────
pushd "%~dp0..\.."
set "PROJECT_ROOT=%CD%"
popd
for %%I in ("%PROJECT_ROOT%") do set "PROJECT_NAME=%%~nxI"
:: Auto-detect Frontend directory
set "FRONTEND_DIR="
if exist "%PROJECT_ROOT%\frontend" (
set "FRONTEND_DIR=%PROJECT_ROOT%\frontend"
) else if exist "%PROJECT_ROOT%\client" (
set "FRONTEND_DIR=%PROJECT_ROOT%\client"
) else if exist "%PROJECT_ROOT%\web" (
set "FRONTEND_DIR=%PROJECT_ROOT%\web"
) else if exist "%PROJECT_ROOT%\ui" (
set "FRONTEND_DIR=%PROJECT_ROOT%\ui"
) else if exist "%PROJECT_ROOT%\package.json" (
set "FRONTEND_DIR=%PROJECT_ROOT%"
```

---

#### `scripts/setup_git.ps1`

| Property | Value |
| --- | --- |
| **Source File** | [setup_git.ps1](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/scripts/setup_git.ps1) |
| **Repository Path** | `scripts/setup_git.ps1` |
| **Architecture Tier** | DevOps / Launcher / Migration Scripts |
| **Language / Type** | PowerShell |
| **Lines** | 11 |
| **Size** | 362 bytes |

##### Script Preview

```powershell
$gitDir = "C:\Users\admin\AppData\Local\Microsoft\WinGet\Packages\Git.MinGit_Microsoft.Winget.Source_8wekyb3d8bbwe\cmd"
$env:Path = "$gitDir;$env:Path"
Write-Output "--- Current Remote Configuration ---"
git remote -v
Write-Output "`n--- Fetching Latest from GitHub ---"
git fetch origin
Write-Output "`n--- Sync Status (Branch vs Remote) ---"
git status -sb
```

---

#### `scripts/share-projects-files/Apply-Changes.bat`

| Property | Value |
| --- | --- |
| **Source File** | [Apply-Changes.bat](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/scripts/share-projects-files/Apply-Changes.bat) |
| **Repository Path** | `scripts/share-projects-files/Apply-Changes.bat` |
| **Architecture Tier** | DevOps / Launcher / Migration Scripts |
| **Language / Type** | Windows Batch |
| **Lines** | 240 |
| **Size** | 7,541 bytes |

##### Script Preview

```bat
@echo off
setlocal EnableDelayedExpansion
title Apply Changes Utility (100% Pure CMD)
echo ===========================================
echo   APPLY CHANGES UTILITY (BASE64 - PURE CMD)
echo ===========================================
rem ---------------------------------------------------------------
rem 0. Parse arguments
rem      -InputFile "path\to\change_....txt"
rem      -TargetDir "path"           (defaults to repo root)
rem      -Force                      skip all prompts
rem ---------------------------------------------------------------
set "INPUTFILE="
set "TARGETDIR="
set "FORCEFLAG=0"
:parseargs
if "%~1"=="" goto argsdone
if /I "%~1"=="-Force" (
set "FORCEFLAG=1"
shift
goto parseargs
)
if /I "%~1"=="-InputFile" (
set "INPUTFILE=%~2"
shift
```

---

#### `scripts/share-projects-files/Pack-Changes.bat`

| Property | Value |
| --- | --- |
| **Source File** | [Pack-Changes.bat](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/scripts/share-projects-files/Pack-Changes.bat) |
| **Repository Path** | `scripts/share-projects-files/Pack-Changes.bat` |
| **Architecture Tier** | DevOps / Launcher / Migration Scripts |
| **Language / Type** | Windows Batch |
| **Lines** | 430 |
| **Size** | 11,919 bytes |

##### Script Preview

```bat
@echo off
setlocal EnableDelayedExpansion
title Pack Changes Utility (100% Pure CMD)
echo ===========================================
echo   PACK CHANGES UTILITY (BASE64 - PURE CMD)
echo ===========================================
set "MODE="
set "INCLUDEUNTRACKED=1"
set "NONINTERACTIVE=0"
set "EXPLICITFILES="
set "MAX_BYTES=8912896"
:parseargs
if "%~1"=="" goto argsdone
if /I "%~1"=="-AppAndSrc" (
set "MODE=APP_AND_SRC"
shift
goto parseargs
)
if /I "%~1"=="-All" (
set "MODE=APP_AND_SRC"
shift
goto parseargs
)
if /I "%~1"=="-Full" (
set "MODE=APP_AND_SRC"
```

---

#### `scripts/share-projects-files/README.md`

| Property | Value |
| --- | --- |
| **Source File** | [README.md](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/scripts/share-projects-files/README.md) |
| **Repository Path** | `scripts/share-projects-files/README.md` |
| **Architecture Tier** | DevOps / Launcher / Migration Scripts |
| **Language / Type** | Markdown |
| **Lines** | 112 |
| **Size** | 3,805 bytes |

##### Overview

Deploying Changes — `scripts/deploy/`

##### Headings

- # Deploying Changes — `scripts/deploy/`
- ## Files
- ## Workflow
- ### Step 1 — Pack (on source machine)
- ### Step 2 — Apply (on target machine)
- ### Step 3 — Test
- ### Step 4 — Revert (undo an apply)
- ## Requirements

---

#### `scripts/share-projects-files/Test-Deploy.bat`

| Property | Value |
| --- | --- |
| **Source File** | [Test-Deploy.bat](file:///d:/Projects/Projects/Payment%20Aggregator%20Portal%20-%20FullStack/scripts/share-projects-files/Test-Deploy.bat) |
| **Repository Path** | `scripts/share-projects-files/Test-Deploy.bat` |
| **Architecture Tier** | DevOps / Launcher / Migration Scripts |
| **Language / Type** | Windows Batch |
| **Lines** | 95 |
| **Size** | 3,155 bytes |

##### Script Preview

```bat
@echo off
setlocal EnableDelayedExpansion
title Test Deploy Scripts Utility (100% Pure CMD)
echo ===========================================
echo      TEST DEPLOY SCRIPTS UTILITY
echo ===========================================
echo.
set "SCRIPTDIR=%~dp0"
if "%SCRIPTDIR:~-1%"=="\" set "SCRIPTDIR=%SCRIPTDIR:~0,-1%"
for %%I in ("%SCRIPTDIR%\..\..") do set "REPO_ROOT=%%~fI"
echo [+] Repo root: %REPO_ROOT%
echo [+] Script dir: %SCRIPTDIR%
rem ---------------------------------------------------------------
rem Step 1. Create a dummy test file in repo root
rem ---------------------------------------------------------------
set "TESTFILE_REL=scripts\deploy\_test_sample.txt"
set "TESTFILE_ABS=%REPO_ROOT%\%TESTFILE_REL%"
set "TESTCONTENT=Test Deploy Script Content - %RANDOM%"
echo %TESTCONTENT% > "%TESTFILE_ABS%"
if not exist "%TESTFILE_ABS%" (
echo [-] FAIL: Could not create temporary test file: %TESTFILE_ABS%
goto testfailed
)
echo [+] Created test file: %TESTFILE_REL%
rem ---------------------------------------------------------------
```

---

## 7. Local / UAT 3-Tier Setup & Test Accounts

### Starting All 3 Tiers
```bat
scripts\run\Start-Dev-3Tier.bat
```
- **Tier 3 (Database)**: Checks Oracle / SQLite (`backend/paws.db`) health.
- **Tier 2 (Backend API)**: Starts FastAPI + Uvicorn on `http://127.0.0.1:8000` (Swagger at `/docs`).
- **Tier 1 (Frontend UI)**: Starts Vite dev server on `http://localhost:5174` (proxies `/api` and `/ws` to `:8000`).

### Strictly Isolated UAT Hierarchies (`backend/app/config/uat_users.json`)

| Group / Hierarchy | Role | PF ID | Officer Name | Zone | Region | Branch |
| --- | --- | --- | --- | --- | --- | --- |
| Central Office (All India) | `CO` | `145538` | Tarun Sharma | Zone `0` | Region `100` | Branch `1000` |
| Hierarchy 1 • West Zone / Mumbai | `ZO` | `145539` | Roshan Kulkarni | Zone `1` | Region `10` | Branch `1001` |
| Hierarchy 1 • West Zone / Mumbai | `RO` | `145540` | Rajesh Nair | Zone `1` | Region `10` | Branch `1001` |
| Hierarchy 1 • West Zone / Mumbai | `BO` | `145541` | Parvesh Verma | Zone `1` | Region `10` | Branch `1001` |
| Hierarchy 2 • North Zone / Delhi | `ZO` | `145542` | Sunita Rao | Zone `2` | Region `20` | Branch `2001` |
| Hierarchy 2 • North Zone / Delhi | `RO` | `145543` | Amit Joshi | Zone `2` | Region `20` | Branch `2001` |
| Hierarchy 2 • North Zone / Delhi | `BO` | `145544` | Priya Deshmukh | Zone `2` | Region `20` | Branch `2001` |

*(Hidden Super Admin `139822` — Tushar Kasbe — `showInQuickSelect: false`.)*

### Verification Summary
- Frontend unit tests (`npm test` / Vitest): **6/6 test files passed (29/29 tests)** including `secureStorage.test.js`.
- Production frontend build (`npm run build` / `vite build --mode prod`): **succeeded cleanly**.
- Backend Python compile check (`py_compile`) & isolated 3-tier repository/service checks: **passed (`ALL_3_TIER_CHECKS_PASSED`)**.
- Zero raw `localStorage.*` / `sessionStorage.*` calls in `frontend/src/` and zero PII masking code references remaining.
