# ChitDesk (Version 1)

**ChitDesk** is a lightweight, single-organizer desktop management application built to automate monthly chit fund operations, total member payable calculations, and personalized WhatsApp message generation.

---

## 📌 Problem Statement

Many small chit fund organizers manage monthly operations manually using notebooks, phone calls, and WhatsApp messages. Every month, the organizer must:
1. Track members across multiple chit groups.
2. Determine which members belong to which chit groups.
3. Enter one monthly contribution amount for each chit group.
4. Manually calculate the total payable amount for every member (since a member may belong to multiple chit groups).
5. Format and send individual reminder/payment messages to every member.

This manual process is repetitive, time-consuming, and prone to calculation errors.

---

## 💡 Solution

**ChitDesk** automates the entire process locally on a single laptop:
- **Centralized Directories**: Manage all members and chit groups in one place.
- **Dynamic Group Assignments**: Easily assign members to single or multiple chit groups.
- **Single Monthly Entry**: Enter one amount per active chit group for a selected month (e.g. *July 2026*).
- **Auto-Calculation Engine**: Automatically calculates the exact total payable for every member based on their active chit group memberships.
- **Smart Member Exclusion**: Members without active chit amounts in the selected month are automatically excluded from reminders (no ₹0 messages).
- **WhatsApp Deep Links (`wa.me`)**: Generates pre-formatted payment reminder messages and pre-filled `wa.me` links with normalized phone numbers.

*Note: No automatic background messaging or external APIs are connected in Version 1. The organizer manually reviews and clicks to send messages via WhatsApp.*

---

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI (Python 3.10+)
- **ORM**: SQLAlchemy 2.0
- **Validation**: Pydantic v2
- **Database**: SQLite (`chitdesk.db`) with Foreign Keys enabled
- **Testing**: Python `unittest` suite

### Frontend
- **Framework**: React 18 + Vite + TypeScript
- **Styling**: Tailwind CSS (Monotone minimalist high-contrast theme)
- **Icons**: Lucide Icons
- **Routing**: React Router v6
- **Data Fetching & State**: TanStack React Query v5 + Axios

---

## 🚀 How to Run Locally

### 1. Start the Backend API (via Virtual Environment)
Navigate into `backend/`, activate `.venv`, and run:
```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000
```
*(Or from the root directory: `backend/.venv/bin/uvicorn app.main:app --app-dir backend --reload --port 8000`)*

- API Endpoint: `http://127.0.0.1:8000`
- Interactive Swagger Docs: `http://127.0.0.1:8000/docs`

### 2. Start the Frontend Application
Navigate into `frontend/` and start the Vite dev server:
```bash
cd frontend
npm run dev
```
- App Dashboard: `http://localhost:5173`

---

## 📂 Project Structure At a Glance

```
ChitDeskk/
├── backend/                  # FastAPI Python Backend
│   ├── .venv/                # Dedicated virtual environment
│   ├── app/                  # Application source
│   │   ├── database/         # SQLite connection & session maker
│   │   ├── models/           # SQLAlchemy 2.0 Database Models
│   │   ├── schemas/          # Pydantic Request & Response validation
│   │   ├── services/         # Core business logic & calculation services
│   │   ├── routers/          # FastAPI REST endpoints
│   │   ├── utils/            # Phone normalization & wa.me encoder
│   │   └── main.py           # FastAPI entrypoint
│   ├── tests/                # Automated unit test suite
│   ├── chitdesk.db           # SQLite database
│   └── requirements.txt      # Python dependencies
├── frontend/                 # React 18 + Vite + TypeScript Frontend
│   ├── src/                  # React source
│   │   ├── components/       # UI components (Header, Sidebar, Modal, MonthPicker, etc.)
│   │   ├── layouts/          # Dashboard desktop wrapper
│   │   ├── pages/            # Dashboard, Members, Chits, Monthly Entry, Messages, Settings
│   │   ├── services/         # Axios API client functions
│   │   └── types/            # TypeScript interface definitions
│   ├── index.html            # Single page entry HTML
│   ├── package.json          # Node dependencies & build scripts
│   ├── vite.config.ts        # Vite configuration & /api proxy to 8000
│   └── tailwind.config.js    # Tailwind CSS styling
├── overview.md               # End-to-end system and process guide
└── README.md                 # Project summary & launch instructions
```
