# NexusPLM — Enterprise PLM & CAx Operations Command Center

A full-stack enterprise web application built with **Node.js**, **Express**, a **persistent JSON data layer**, and a **vanilla JavaScript / SVG Data Visualization frontend** for managing Product Lifecycle Management (PLM), CAx integrations, support ticketing (TMS), global engineering sites, and product strategy roadmaps.

## ✨ Key Features

- **Control Tower & Executive KPIs**: Real-time cluster latency, Active Workspace (AWC) node health, 3D JT rendering FPS, active CAD seat utilization, and YTD engineering change savings.
- **Enterprise Project Portfolio**:
  - Track core initiatives across TCUA branches (`PLM`, `CATIA in PLM`, `Digital Manufacturing`, `CAE & Simulation`).
  - Toggle between **Grid View** (with interactive SVG Donut phase charts) and **Executive Table View**.
  - Inspect project leads, assigned team members, open Problem Reports (PRs), milestones, and update project completion progress live via REST API.
  - Create new projects or log new issues directly into persistent storage (`db/store.json`).
- **Support TMS (Ticket Management System)**:
  - Interactive SVG Pie & Donut charts covering Ticket Status Distribution, Priority Breakdown, Module Volume, and SLA Compliance.
  - Escalation leads directory and 7-column Active Incident Feed with live ticket creation.
- **Global Sites & Strategy Roadmap**: Multi-site R&D/plant telemetry cards and quarterly 2026–2027 engineering roadmap timeline.
- **Enterprise SSO Flow & Theme Support**: Clean login/password recovery view and instant Dark/Light theme switching.

## 🛠️ Tech Stack

- **Backend**: Node.js, Express v5, CORS, File-backed JSON Database (`db/database.js`)
- **Frontend**: HTML5, CSS3 (Glassmorphism + CSS Variables), Vanilla JS SPA, Custom Vector SVG Charts, Remix Icons

## 🚀 Getting Started

1. Navigate to the project folder and install dependencies:
   ```bash
   npm install
   ```
2. Start the server:
   ```bash
   npm start
   ```
3. Open your browser at:
   `http://localhost:8088`

### Demo Login Credentials
- **Email**: `admin@nexusplm.io`
- **Password**: `NexusPLM@2026`

## 📡 REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Server & database health status |
| `POST` | `/api/auth/login` | Authenticate user session |
| `GET` | `/api/kpis` | Fetch executive KPIs |
| `GET` | `/api/system-health` | Fetch Control Tower cluster telemetry |
| `GET` | `/api/projects` | List/filter projects (`?branch=&search=`) |
| `POST` | `/api/projects` | Create a new project |
| `PATCH` | `/api/projects/:id/progress` | Update project completion progress |
| `POST` | `/api/projects/:id/issues` | Log a new Problem Report / issue |
| `GET` | `/api/tms` | Fetch TMS charts, leads, and incident feed |
| `POST` | `/api/tms/tickets` | Log a new Support TMS ticket |
| `GET` | `/api/plants` | Fetch global engineering & plant site telemetry |
| `GET` | `/api/roadmap` | Fetch strategic roadmap milestones |
