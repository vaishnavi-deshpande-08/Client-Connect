# ClientConnect — Sales & Customer Engagement CRM

A frontend-only **React** CRM dashboard built for managing leads, contacts, sales pipelines, notes, follow-up tasks, and interactive **Chart.js** analytics — running entirely in the browser with **Local Storage** persistence and zero backend dependencies.

> **Important Note:** ClientConnect uses **demonstration data**, a **frontend-only demo login** (not real production authentication/security), and **rule-based demo pipeline insights** (no external AI API calls). All records stay in your browser's Local Storage.

---

## Features

- **Demo Login & Protected Routes (`React Router`)**
  - Redirects unauthenticated users to `/login` and authenticated users to `/dashboard`.
  - Predefined demo credentials displayed on the login page (`demo@clientconnect.io` / `demo1234`), with one-click **Auto-fill** and **Enter Demo Workspace** buttons.
  - Session state persists in Local Storage until you sign out.
- **Dashboard & Analytics (`Chart.js` + `react-chartjs-2`)**
  - KPI cards for Active Pipeline Goal, Weekly Revenue (last 7 days won deals), Closed-Deal Win Rate, Total Leads, and Open Tasks.
  - **Pipeline Engagement** bar chart with Monthly / Annual toggle.
  - **Revenue Trend** smooth curved area chart computed from actual `Won` deals inside the selected date range.
  - **Leads by Source** doughnut chart with synchronized interactive legend.
  - Working date-range selector: `This Month`, `Last 30 Days`, `This Quarter`, and `This Year`.
  - **Pipeline Insights (Rule-Based Demo):** Calculates weighted forecast, risks, and suggested next actions strictly from your local CRM records (clearly labelled as rule-based, not AI).
- **Leads Management (`/leads`)**
  - Full CRUD (add, edit, inline stage/priority updates, delete with confirmation modal).
  - Search by name, company, email, or phone; filter by stage, priority, and source.
- **Contacts Directory (`/contacts`)**
  - Full CRUD with automatic/explicit lead association and dynamic deal count & total value rollups.
  - Search and filter by company, job title, and linked status.
- **Sales Pipeline Kanban (`/pipeline`)**
  - Five pipeline stages: `New`, `Qualified`, `Proposal`, `Won`, `Lost`.
  - Move deals via drag-and-drop or each card's stage dropdown, persisted immediately to Local Storage.
- **Notes (`/notes`)**
  - Full CRUD linked to optional leads and/or contacts, with search and link-type filters.
- **Follow-ups & Tasks (`/tasks`)**
  - Full CRUD grouped into `Overdue`, `Upcoming & Today`, and `Completed`.
  - Toggle completion directly from either the Dashboard or Tasks view, with linked lead/contact references.
- **Settings (`/settings`)**
  - Summarizes local data counts and demo account details.
  - Includes a **Restore Default Demo Data** action (with inline confirmation) to reset Local Storage back to the initial sample dataset.

---

## Technology Stack

- **HTML5 & CSS3**
- **JavaScript (ES6+)**
- **React 19**
- **Tailwind CSS v4**
- **Chart.js** & **react-chartjs-2**
- **React Router (`react-router-dom`)**
- **Vite**
- **Lucide React** (icons)
- **Browser Local Storage** (client-side persistence)
- **Git & GitHub**

No backend server, Express, MongoDB, Mongoose, Gemini API, API keys, or `.env` configuration are required.

---

## Architecture Overview

```text
├── index.html                  # App entry HTML & metadata
├── package.json                # Frontend dependencies & Vite scripts
├── vite.config.js              # Vite + Tailwind + asset copy configuration
└── src/
    ├── main.jsx                # React root mount
    ├── index.css               # Tailwind CSS import & utility styles
    ├── App.jsx                 # React Router routes, RequireAuth & workspace shell
    ├── data/
    │   └── demoData.js         # Centralized sample data & demo credentials
    ├── services/
    │   ├── localStore.js       # Local Storage wrapper, CRUD, cascade cleanup, analytics & demo insights
    │   └── api.js              # Clean frontend service facade used by UI components
    ├── assets/images/          # Contact avatar images
    └── components/
        ├── auth/AuthPage.jsx
        ├── charts/             # Chart.js Bar, Line, and Doughnut components
        ├── contacts/ContactsView.jsx
        ├── dashboard/DashboardView.jsx
        ├── layout/             # Sidebar & TopHeader
        ├── leads/LeadsView.jsx
        ├── modals/             # Add, edit, and delete confirmation modals
        ├── notes/NotesView.jsx
        ├── pipeline/PipelineView.jsx
        ├── settings/SettingsView.jsx
        ├── tasks/TasksView.jsx
        └── ui/                 # Shared Avatar, Button, and Card components
```

---

## How Demo Data & Local Storage Work

ClientConnect stores data under the following `localStorage` keys:

| Key | Purpose |
| --- | --- |
| `clientconnect_leads_v1` | Lead records and pipeline stages |
| `clientconnect_contacts_v1` | Contact records and optional lead links |
| `clientconnect_tasks_v1` | Follow-up tasks and completion states |
| `clientconnect_notes_v1` | Notes linked to leads/contacts or general accounts |
| `clientconnect_demo_session_v1` | Active demo login session |

- **Safe seeding:** Initial sample data is written **only when a key does not exist yet** (`null`). If you edit records or delete everything (`[]`), the app preserves your changes across reloads and never silently re-seeds.
- **Error handling:** Storage access is wrapped in `try/catch` with an in-memory fallback and user-friendly errors if Local Storage is unavailable or full.
- **Cascade cleanup:** Deleting a lead or contact automatically clears dangling references in linked contacts, tasks, and notes.
- **Manual reset:** Use **Settings → Restore Default Demo Data** at any time to restore the original sample dataset.

---

## Demo Login Credentials

| Field | Value |
| --- | --- |
| Email | `demo@clientconnect.io` |
| Password | `demo1234` |

> These credentials exist purely in frontend JavaScript for demonstration and portfolio review. They are **not** real authentication and provide no security for sensitive data.

---

## Getting Started Locally

### Prerequisites

- Node.js `>= 22.6.0` (or compatible modern Node LTS) and npm

### Installation & Run

```bash
# 1. Install dependencies
npm install

# 2. Start the development server (port 3000)
npm run dev

# 3. Check JavaScript syntax
npm run lint

# 4. Build for production
npm run build

# 5. Preview the production build
npm run preview
```

Open `http://localhost:3000` in your browser. No environment variables or external services are needed.

---

## Screenshots

Screenshots are not yet committed to the repository. Add captures under a `docs/screenshots/` folder when ready:

- `Login Page` — *[Placeholder: Demo login screen with auto-fill credentials]*
- `Dashboard Overview` — *[Placeholder: KPI cards, Chart.js analytics, and rule-based Pipeline Insights]*
- `Leads & Contacts` — *[Placeholder: Searchable tables and add/edit modals]*
- `Sales Pipeline Kanban` — *[Placeholder: Drag-and-drop stage columns]*
- `Tasks & Notes` — *[Placeholder: Grouped follow-up tasks and linked notes]*

---

## Known Limitations

- **Client-side only:** Data lives per browser/device in Local Storage and is not synced across devices or users.
- **Not production authentication:** Demo credentials are visible in source code and the UI for reviewer convenience.
- **Rule-based insights:** The Pipeline Insights card uses deterministic local formulas (e.g., stage weights `New 15%`, `Qualified 35%`, `Proposal 65%`) rather than an LLM or external API.
- **Static sample dates:** Default sample leads are dated in December 2026 to populate date-range charts out of the box; adding new leads uses your current system clock.
- **No automated test suite yet:** Verification currently relies on JavaScript syntax checks, Vite production builds, and store-level logic checks.

---

## Future Enhancements

- **Real Backend & Database:** Add an optional REST API and hosted database for multi-device synchronization and team collaboration.
- **Production Authentication:** Replace the frontend-only demo login with secure server-side authentication, hashed credentials, and role-based access control.
- **Data Import & Export:** Support CSV/JSON export and import for leads, contacts, tasks, and notes.
- **Automated Testing:** Add unit and end-to-end tests covering Local Storage persistence, CRUD workflows, drag-and-drop pipeline updates, and routing.
- **Real-Time Reminders & Notifications:** Add browser notifications or calendar export (`.ics`) for upcoming and overdue follow-up tasks.
- **Live Screenshots & Code Splitting:** Commit actual UI captures under `docs/screenshots/` and add route-level code splitting to reduce the initial bundle size.

