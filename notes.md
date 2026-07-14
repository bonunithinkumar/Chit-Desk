# ChitDesk - Deep Dive Architectural Notes & Code Map

This document provides a comprehensive breakdown of the entire **ChitDesk** codebase. Use this reference to quickly locate specific features, understand data flows, and extend functionality.

---

## 🏗️ 1. Architecture Overview & Core Business Rules

### General Architecture
ChitDesk follows a clean **layered architecture** with strict separation of concerns:
- **Routers (`app/routers/`)**: Thin controllers that receive HTTP requests, validate input via Pydantic schemas, delegate work to services, and return responses.
- **Services (`app/services/`)**: Encapsulates **all business logic** (CRUD, monthly calculations, message text formatting, phone normalization).
- **Models (`app/models/`)**: SQLAlchemy 2.0 ORM models defining SQLite database entities.
- **Frontend Components (`src/components/`, `src/pages/`)**: Reusable UI components and page views styled in a minimalist monotone black/white aesthetic.

### Strict Business Rules Enforced
1. **Rupee Amounts as Integers**: All currency amounts are stored and calculated as positive integers (no decimals).
2. **Member Exclusion**: Members with no active chit amount entered for the selected month are completely excluded from calculation outputs and message generation.
3. **Active/Inactive Status**: Completed or dormant chit groups are marked `active = False` rather than being deleted from the database.
4. **Phone Normalization**: Stored phone numbers are stripped of `+`, spaces, dashes, and non-digit characters before embedding in `https://wa.me/` links.

---

## 📊 2. Database Schema & Models

**Database Engine File**: [app/database/connection.py](file:///Users/bonukirankumar/Desktop/ChitDeskk/app/database/connection.py)  
*(Configured with `PRAGMA foreign_keys=ON` for SQLite consistency)*

**SQLAlchemy Models File**: [app/models/models.py](file:///Users/bonukirankumar/Desktop/ChitDeskk/app/models/models.py)

| Table Name | Primary Key | Columns & Constraints | Description |
|---|---|---|---|
| `Members` | `id` | `name` (String, non-null), `phone` (String, non-null) | Member contact directory |
| `Chits` | `id` | `name` (String, non-null), `active` (Boolean, default True) | Chit fund group directory |
| `MemberChits` | `(member_id, chit_id)` | Foreign Keys to `Members.id` & `Chits.id` (Composite PK, Cascade Delete) | Many-to-many junction table |
| `MonthlyAmounts` | `id` | `month` (String), `chit_id` (FK -> `Chits.id`), `amount` (Integer), Unique `(month, chit_id)` | Single monthly entry per chit group |

---

## 🗺️ 3. Comprehensive File-to-Functionality Mapping

### 📁 Backend Layer (`app/`)

#### 🔹 [connection.py](file:///Users/bonukirankumar/Desktop/ChitDeskk/app/database/connection.py)
- **Functionality**: Creates the SQLAlchemy engine, SQLite session factory (`SessionLocal`), and `get_db()` dependency generator for FastAPI endpoints.

#### 🔹 [models/models.py](file:///Users/bonukirankumar/Desktop/ChitDeskk/app/models/models.py)
- **Functionality**: Declares `Member`, `Chit`, `MonthlyAmount` ORM models and `member_chits` association table with relationships.

#### 🔹 [schemas/schemas.py](file:///Users/bonukirankumar/Desktop/ChitDeskk/app/schemas/schemas.py)
- **Functionality**: Defines all Pydantic v2 schemas:
  - `MemberCreate`, `MemberUpdate`, `MemberResponse`, `MemberDetailResponse`
  - `ChitCreate`, `ChitUpdate`, `ChitResponse`, `ChitDetailResponse`, `AssignMembersRequest`
  - `BulkMonthlyAmountCreate`, `MonthlyAmountResponse`
  - `MemberSummaryResponse`, `DashboardSummaryResponse`, `GeneratedMessageResponse`

#### 🔹 [utils/phone_utils.py](file:///Users/bonukirankumar/Desktop/ChitDeskk/app/utils/phone_utils.py)
- **Functionality**:
  - `normalize_phone_number(phone: str) -> str`: Strips `+`, spaces, dashes, leaving pure digits.
  - `generate_whatsapp_link(phone: str, message: str) -> str`: Formats `https://wa.me/{normalized_phone}?text={urllib.parse.quote(message)}`.

#### 🔹 Business Services (`app/services/`)
- [member_service.py](file:///Users/bonukirankumar/Desktop/ChitDeskk/app/services/member_service.py): Handlers for creating, reading, updating, and deleting members.
- [chit_service.py](file:///Users/bonukirankumar/Desktop/ChitDeskk/app/services/chit_service.py): Handlers for creating chits, updating name/active status, assigning/removing member lists, and listing active chits.
- [monthly_amount_service.py](file:///Users/bonukirankumar/Desktop/ChitDeskk/app/services/monthly_amount_service.py): Handles upserting bulk monthly amounts for a given month and retrieving historical entries.
- [calculation_service.py](file:///Users/bonukirankumar/Desktop/ChitDeskk/app/services/calculation_service.py):
  - Core math engine: maps active chit amounts to each member's assigned chits.
  - Excludes members with zero total payable.
  - Generates dashboard operational metrics.
- [message_service.py](file:///Users/bonukirankumar/Desktop/ChitDeskk/app/services/message_service.py): Formats individual member bulleted text reminders and appends pre-filled WhatsApp deep links.

#### 🔹 API Routers (`app/routers/`)
- [members_router.py](file:///Users/bonukirankumar/Desktop/ChitDeskk/app/routers/members_router.py): `GET/POST/PUT/DELETE /api/members`
- [chits_router.py](file:///Users/bonukirankumar/Desktop/ChitDeskk/app/routers/chits_router.py): `GET/POST/PUT/DELETE /api/chits`, `PUT /api/chits/{id}/assign-members`, `PATCH /api/chits/{id}/toggle-active`
- [monthly_amounts_router.py](file:///Users/bonukirankumar/Desktop/ChitDeskk/app/routers/monthly_amounts_router.py): `POST /api/monthly-amounts`, `GET /api/monthly-amounts/{month}`
- [summary_router.py](file:///Users/bonukirankumar/Desktop/ChitDeskk/app/routers/summary_router.py): `GET /api/summary/dashboard`, `GET /api/summary/{month}`
- [messages_router.py](file:///Users/bonukirankumar/Desktop/ChitDeskk/app/routers/messages_router.py): `GET /api/messages/{month}`

#### 🔹 [main.py](file:///Users/bonukirankumar/Desktop/ChitDeskk/app/main.py)
- **Functionality**: FastAPI application instantiation, CORS configuration, database table initialization on boot, router registration.

---

### 📁 Frontend Layer (`src/`)

#### 🔹 API Client & Data Types
- [types/index.ts](file:///Users/bonukirankumar/Desktop/ChitDeskk/src/types/index.ts): TypeScript interface contracts matching backend schemas.
- [services/api.ts](file:///Users/bonukirankumar/Desktop/ChitDeskk/src/services/api.ts): Axios instance and API call helper functions wrapping all REST endpoints.

#### 🔹 UI Components & Layouts
- [layouts/DashboardLayout.tsx](file:///Users/bonukirankumar/Desktop/ChitDeskk/src/layouts/DashboardLayout.tsx): Master desktop layout containing sidebar and main header.
- [components/Sidebar.tsx](file:///Users/bonukirankumar/Desktop/ChitDeskk/src/components/Sidebar.tsx): Dark monochrome navigation sidebar.
- [components/Header.tsx](file:///Users/bonukirankumar/Desktop/ChitDeskk/src/components/Header.tsx): Top header bar displaying section titles and mode indicators.
- [components/Modal.tsx](file:///Users/bonukirankumar/Desktop/ChitDeskk/src/components/Modal.tsx): Reusable modal container for forms and message previews with ESC key listeners.
- [components/MultiSelect.tsx](file:///Users/bonukirankumar/Desktop/ChitDeskk/src/components/MultiSelect.tsx): Searchable multi-selection control used when assigning members to chit groups.

#### 🔹 Application Pages (`src/pages/`)
- [DashboardPage.tsx](file:///Users/bonukirankumar/Desktop/ChitDeskk/src/pages/DashboardPage.tsx): High-level operational summary metrics (Total Members, Active Chits, Current Month status, Messages Ready) and workflow guide.
- [MembersPage.tsx](file:///Users/bonukirankumar/Desktop/ChitDeskk/src/pages/MembersPage.tsx): Searchable table of members with assigned chit count badges, and modal form for adding/editing member records.
- [ChitsPage.tsx](file:///Users/bonukirankumar/Desktop/ChitDeskk/src/pages/ChitsPage.tsx): Table of chit groups with Active/Inactive toggle buttons and modal form using `MultiSelect` for member assignments.
- [MonthlyEntryPage.tsx](file:///Users/bonukirankumar/Desktop/ChitDeskk/src/pages/MonthlyEntryPage.tsx): Primary operational view for selecting month, inputting rupee amounts per chit group, saving data, and navigating to messages.
- [MessagesPage.tsx](file:///Users/bonukirankumar/Desktop/ChitDeskk/src/pages/MessagesPage.tsx): Table displaying calculated member totals, View Message modal (with pre-formatted text & copy button), and `wa.me` links.
- [SettingsPage.tsx](file:///Users/bonukirankumar/Desktop/ChitDeskk/src/pages/SettingsPage.tsx): Architecture overview and system documentation page.

---

## 🧪 4. Automated Verification & Test Suite

**Test Suite File**: [tests/test_backend.py](file:///Users/bonukirankumar/Desktop/ChitDeskk/tests/test_backend.py)

**Execution Command**:
```bash
python3 -m unittest tests/test_backend.py
```

### Coverage
1. **Phone Normalization Unit Test**: Verifies string stripping logic and proper URL encoding of `wa.me` strings.
2. **End-to-End Business Flow Test**:
   - Creates members (Ravi & Sita).
   - Creates 3 chit groups (*Gold*, *Festival*, *Savings*) and assigns members across them.
   - Posts monthly amounts for *July 2026*.
   - Asserts monthly payable totals: Ravi (₹8000), Sita (₹6700).
   - Validates generated message text lines and WhatsApp link parameters.
