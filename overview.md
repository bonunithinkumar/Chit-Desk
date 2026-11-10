# ChitDesk — End-to-End System & Process Overview

**ChitDesk** is a standalone desktop management application designed for local chit fund organizers. It eliminates manual notebook calculations, simplifies multi-chit member tracking, and automates monthly payment calculation and WhatsApp reminder dispatch.

---

## 1. Problem Context & Core Purpose

In traditional community chit funds (Kameti / Chitty):
1. **Multiple Chit Groups**: An organizer runs multiple chits simultaneously (e.g., "1 Lakh Trial", "2 Lakhs March", "3 Lakhs March").
2. **Cross-Group Memberships**: A single member may participate in 2, 3, or more different chit groups, and can even hold **multiple shares** within a single group (e.g., 2 shares in a 3-Lakh chit).
3. **Monthly Variable Contribution**: Each month, based on the auction or bidding dividend, the monthly payable contribution per chit group changes (e.g., ₹4,750 for Chit A, ₹8,200 for Chit B, ₹12,375 for Chit C).
4. **The Manual Pain Point**:
   - The organizer previously calculated total dues by hand for 20–50+ members across notebooks.
   - The organizer had to write separate individual WhatsApp messages calculating each person's specific total.
   - Calculation errors, forgotten members, or messaging people who owed ₹0 caused confusion.

**ChitDesk solves this in one workflow**: The organizer enters the monthly amount **once per chit group**, and the system computes the exact dues for every member and prepares personalized WhatsApp links with 1-click dispatch.

---

## 2. End-to-End Operational Process (The Organizer's Workflow)

The system is designed around a simple, sequential monthly operational cycle:

```
┌────────────────────────────────────────────────────────┐
│                   ORGANIZER WORKFLOW                   │
└────────────────────────────────────────────────────────┘
                           │
            1. Member Setup (One-time / As needed)
            • Add Name & Phone (with country code)
                           │
                           ▼
            2. Chit Group Setup & Share Allocation
            • Create/toggle active chit groups
            • Assign members & set share count (1, 2, ...)
                           │
                           ▼
            3. Monthly Amount Entry (Once per month)
            • Select Month & Year (e.g., "July 2026")
            • Enter base rupee amount for each active chit
            • Save to database
                           │
                           ▼
            4. Auto-Calculation Engine (Instant)
            • Total = Sum(Chit_Amount × Member_Shares)
            • Excludes members with ₹0 total
                           │
                           ▼
            5. Review & WhatsApp Dispatch
            • View individual or bulk message previews
            • Click "Open WhatsApp" -> wa.me deep link
```

### Step 1: Member Directory (`/members`)
- Maintain a centralized directory of all members.
- Input: **Full Name** and **Phone Number** (with country code picker: `+91`, `+1`, `+44`, `+971`, `+65`).
- Search bar filters instantly by name or phone digits.
- Edit details or delete members (with cascade protections).

### Step 2: Chit Groups & Membership Assignment (`/chits`)
- Create and organize chit groups (e.g., "2-Lakhs March", "3-Lakhs March").
- **Active / Inactive Toggle**: Completed or dormant chit groups are toggled to Inactive rather than hard deleted, preserving historical records.
- **Member Assignment & Share Multiplier**:
  - Assign members to chit groups using a searchable multi-select component.
  - Specify **Share Count** for each member (e.g., 1 share, 2 shares).
  - Example: If a member holds 2 shares in a ₹5,000 monthly chit, their contribution for that chit is calculated as ₹10,000.

### Step 3: Monthly Entry (`/monthly-entry`)
- Pick target month and year via the **MonthPicker** dropdown (e.g., `July 2026`).
- The system loads all **Active** chit groups.
- Organizer enters one single contribution amount (in whole rupees) for each active chit.
- Click **Save Monthly Amounts** (persisted in SQLite database, upserting per `[month, chit_id]`).

### Step 4: Summary Calculations & Message Generation (`/messages`)
- The Calculation Engine computes dues for each member:
  $$\text{Member Payable} = \sum_{\text{active chits with amount } > 0} (\text{Chit Monthly Amount} \times \text{Member Share Count})$$
- **Zero Exclusion**: Any member with ₹0 dues (or belonging only to inactive/unentered chits) is automatically excluded.
- **Message Formatting**: Formats a personalized, clean bulleted message:
  ```text
  Hello Ravi Kumar,
  Your chit payment details for July 2026:
  • Gold Chit - ₹4200
  • Festival Chit x2 - ₹7600
  Total Amount: ₹11800
  Thank you.
  ```
- **Dispatch**:
  - Phone numbers are normalized (stripping `+`, spaces, dashes: `+91 98765-43210` -> `919876543210`).
  - Pre-encoded deep link generated: `https://wa.me/{normalized_phone}?text={encoded_message}`.
  - Organizer clicks **Open WhatsApp** to open WhatsApp Web or Desktop with recipient and message pre-filled.
  - **View All Messages Modal**: Organizer can inspect, search, and cross-verify all contact reminder messages at once in a bulk modal before sending.

### Step 5: Dashboard Overview (`/`)
- Displays real-time operational status:
  - **Total Members** registered.
  - **Active Chits** currently running.
  - **Monthly Status**: Indicates whether amounts are saved or pending input for the selected month.
  - **Messages Ready**: Count of members ready to receive reminders.
  - Quick action buttons to jump directly to any step.

---

## 3. System Architecture & Tech Stack

ChitDesk uses a lightweight, modern full-stack architecture that runs completely on the organizer's local laptop without cloud dependencies or paid APIs.

```
┌────────────────────────────────────────────────────────┐
│                   FRONTEND (SPA)                       │
│  React 18 • TypeScript • Vite • Tailwind CSS           │
│  TanStack Query v5 • Axios • Lucide Icons              │
└───────────────────────────┬────────────────────────────┘
                            │ HTTP REST (/api/...)
                            ▼
┌────────────────────────────────────────────────────────┐
│                   BACKEND (API)                        │
│  FastAPI • Python 3.10+ • Pydantic v2                  │
│  SQLAlchemy 2.0 ORM • SQLite Connection                │
└───────────────────────────┬────────────────────────────┘
                            │ SQL Queries
                            ▼
┌────────────────────────────────────────────────────────┐
│                   DATABASE (LOCAL)                     │
│  SQLite (chitdesk.db) with PRAGMA foreign_keys=ON      │
└────────────────────────────────────────────────────────┘
```

### Backend Breakdown (`app/`)
| Directory / File | Role |
|---|---|
| `app/main.py` | FastAPI application initialization, CORS configuration, router mounting. |
| `app/database/connection.py` | SQLite engine creation, session factory (`SessionLocal`), `PRAGMA foreign_keys=ON` hook, `get_db` dependency. |
| `app/models/models.py` | SQLAlchemy 2.0 models: `Member`, `Chit`, `MonthlyAmount`, and `member_chits` association table (with `share_count`). |
| `app/schemas/schemas.py` | Pydantic v2 schemas for request validation, response serialization, and backward-compatible input converters. |
| `app/services/calculation_service.py` | Core calculation math, share multiplication, zero exclusion, and dashboard metrics. |
| `app/services/message_service.py` | Formats bulleted WhatsApp message strings and builds `wa.me` links. |
| `app/services/chit_service.py` | Chit group CRUD, active/inactive toggling, member & share assignments. |
| `app/services/member_service.py` | Member CRUD operations and directory retrieval. |
| `app/services/monthly_amount_service.py` | Upserting bulk monthly amounts and fetching historical values by month. |
| `app/utils/phone_utils.py` | Phone normalization (`normalize_phone_number`) and WhatsApp URL generator (`generate_whatsapp_link`). |
| `app/routers/` | REST API route definitions (`members_router`, `chits_router`, `monthly_amounts_router`, `summary_router`, `messages_router`). |

### Frontend Breakdown (`src/`)
| Directory / File | Role |
|---|---|
| `src/main.tsx` & `src/App.tsx` | React root, query client provider, and React Router routes. |
| `src/layouts/DashboardLayout.tsx` | App shell with monochrome sidebar navigation and top header. |
| `src/components/MonthPicker.tsx` | Custom dropdown selector for choosing Month and Year (e.g., "July 2026"). |
| `src/components/MultiSelect.tsx` | Searchable multi-selection dropdown for assigning members to chit groups. |
| `src/components/Modal.tsx` | Accessible modal dialog with backdrop and ESC key listener. |
| `src/services/api.ts` | Axios client configured with base URL `/api` and typed endpoint methods. |
| `src/types/index.ts` | TypeScript interfaces mirroring backend schemas. |
| `src/pages/` | `DashboardPage`, `MembersPage`, `ChitsPage`, `MonthlyEntryPage`, `MessagesPage`, `SettingsPage`. |

---

## 4. Relational Database Schema

```
┌──────────────────┐               ┌──────────────────┐
│     Members      │               │      Chits       │
├──────────────────┤               ├──────────────────┤
│ id (PK, int)     │◄──────┐       │ id (PK, int)     │◄──────┐
│ name (varchar)   │       │       │ name (varchar)   │       │
│ phone (varchar)  │       │       │ active (boolean) │       │
└──────────────────┘       │       └──────────────────┘       │
                           │                                  │
                 ┌─────────┴─────────┐              ┌─────────┴─────────┐
                 │    MemberChits    │              │  MonthlyAmounts   │
                 ├───────────────────┤              ├───────────────────┤
                 │ member_id (FK, PK)│              │ id (PK, int)      │
                 │ chit_id (FK, PK)  │              │ month (varchar)   │
                 │ share_count (int) │              │ chit_id (FK)      │
                 └───────────────────┘              │ amount (int)      │
                                                    └───────────────────┘
                                                    UNIQUE(month, chit_id)
```

1. **`Members`**: Stores individual directory info (`name`, `phone`).
2. **`Chits`**: Stores chit groups with active/inactive flag.
3. **`MemberChits`**: Many-to-many junction table with composite primary key `(member_id, chit_id)` and a `share_count` integer (defaults to 1).
4. **`MonthlyAmounts`**: Records the single contribution amount per chit per month, enforced by a unique constraint on `(month, chit_id)`.

---

## 5. Strict Business Rules Enforced

1. **Integer Currency Values**: All amounts are strictly positive integers (no floating-point cents/paise).
2. **Zero Member Exclusion**: Members with ₹0 calculated total for the selected month are excluded from generated messages and summaries.
3. **Soft Chit Deactivation**: Completed chits are marked `active = False` to preserve historical monthly amounts.
4. **Phone Normalization**: Phone numbers are cleansed of spaces, `+`, and dashes before building `wa.me` links so WhatsApp opens properly on all devices.
5. **No Third-Party Messaging Overhead**: In Version 1, messages are triggered directly from the user's browser/app via `wa.me` without requiring paid Meta API credentials or backend WhatsApp bots.

---

## 6. How to Run & Test Locally

### Start Backend (with Virtual Environment):
```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000
```
*(Or directly from root: `backend/.venv/bin/uvicorn app.main:app --app-dir backend --reload --port 8000`)*
- API root: `http://127.0.0.1:8000`
- Swagger UI docs: `http://127.0.0.1:8000/docs`

### Start Frontend:
```bash
cd frontend
npm run dev
```
- App UI: `http://localhost:5173`

### Run Backend Unit Tests:
```bash
cd backend
.venv/bin/python -m unittest tests/test_backend.py
```
*(All tests verify phone normalization, end-to-end calculation workflows, chit deletion, and multi-share calculations)*

### Build Frontend:
```bash
cd frontend
npm run build
```

---

## 7. Future Extension Points & Roadmap

When you are ready to update or expand ChitDesk, here are logical next-step extensions:
1. **Payment Collection Tracking**:
   - Marking members as "Paid" or "Pending" for a given month.
   - Recording payment mode (UPI, Cash, Bank Transfer) and date.
2. **Payment Receipt / Acknowledgment Messages**:
   - Generating "Thank you, payment received" confirmation messages.
3. **Auction & Dividend Calculator**:
   - Computing the monthly installment automatically from the total chit value minus the auction bid amount.
4. **Export & Reports**:
   - One-click PDF or Excel export of the monthly collection sheet for offline records.
5. **Multi-User / Cloud Migration**:
   - SQLite schema is designed using standard SQL types, making migration to PostgreSQL effortless.

