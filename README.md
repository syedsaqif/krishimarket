<div align="center">

# 🌾 KrishiMarket

### A farmer–buyer marketplace built around fairer price discovery and more transparent agricultural trade.

**Smart India Hackathon 2026 · Problem Statement 26132 · Team Altis**

[**🌐 Explore the Live Demo**](https://krishimarket-frontend.onrender.com/) · [**💻 View Source**](https://github.com/syedsaqif/krishi-market-showcase) · [**📖 Technical Runbook**](docs/runbook.md)

![Next.js](https://img.shields.io/badge/Next.js-14-000000?logo=nextdotjs&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?logo=fastapi&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Frontend-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supported-4169E1?logo=postgresql&logoColor=white)

</div>

---

## The idea

Farmers often make selling decisions with limited visibility into market prices, while buyers may struggle to discover available produce and negotiate directly with sellers.

**KrishiMarket** explores a more connected agricultural marketplace: farmers list produce, buyers discover lots and submit offers, and both sides can follow transactions through a shared platform. Price charts, simple forecasting, alerts, and logistics recommendations help make decisions easier to understand.

This is a **hackathon-built prototype**, not a production trading or payment service.

## What you can explore

| Area | Capabilities |
| --- | --- |
| **Farmer marketplace** | Create and manage produce lots with commodity, quantity, grade, asking price, and location; review and accept or reject buyer offers. |
| **Buyer experience** | Search and filter available lots, inspect details, submit offers, and track accepted transactions. |
| **Price discovery** | Explore mandi price history by commodity and location; fetch market records through a data.gov.in / Agmarknet integration when available. |
| **Sell-now / hold forecast** | View 7- and 14-day price estimates and an explainable recommendation derived from historical records using linear regression and a moving average. |
| **Price alerts** | Set commodity price thresholds and receive in-app notifications when matching records are checked during a price sync. |
| **Fulfilment support** | Match lots to hubs, recommend pickup, local transport, Kisan Rail, or consolidated transport through rule-based logic, and track delivery states. |
| **Trust and accountability** | OTP-based authentication, farmer/buyer/admin roles, buyer-verification requests, dispute handling, and transaction ratings. |
| **Accessibility** | English, Hindi, and Marathi interfaces, browser read-aloud, optional voice input, responsive design, dark mode, and basic PWA support. |

> **Data note:** Price records may be imported from external sources or generated for development. Demo-generated prices are **synthetic**, and forecasts are illustrative—not financial or agricultural advice.

## How the marketplace works

```mermaid
flowchart LR
    A[Farmer lists produce] --> B[Buyer browses lots]
    B --> C[Buyer submits offer]
    C --> D{Farmer decision}
    D -->|Accept| E[Transaction created]
    D -->|Reject| B
    E --> F[Payment status and delivery workflow]
    F --> G[Ratings or dispute resolution]
```

**For farmers:** list produce, compare available price information, manage incoming offers, and follow transaction updates.

**For buyers:** discover produce, negotiate through offers, review suggested fulfilment options, and manage purchases from a single interface.

## Tech stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Radix UI / shadcn-style components |
| **Charts and localisation** | Recharts, next-intl (English / Hindi / Marathi) |
| **Backend** | Python, FastAPI, Pydantic, SQLAlchemy, APScheduler |
| **Database** | PostgreSQL via `DATABASE_URL`; SQLite fallback for local development; Alembic migrations |
| **Forecasting** | scikit-learn `LinearRegression`, NumPy |
| **Integrations** | data.gov.in / Agmarknet, 2Factor.in SMS, Bhashini services, optional Firebase Cloud Messaging |
| **Deployment** | Render configuration for frontend and backend |

### Architecture at a glance

```mermaid
flowchart TD
    U[Farmer / Buyer / Admin] --> FE[Next.js frontend]
    FE -->|REST / JSON| API[FastAPI backend]
    API --> DB[(PostgreSQL or SQLite)]
    API --> S[Marketplace and fulfilment services]
    S --> P[Price ingestion and forecasting]
    S --> N[Notifications and verification]
    P -.-> DATA[data.gov.in / Agmarknet]
    N -.-> EXT[Optional SMS / voice / push providers]
```

The frontend handles page navigation and user interactions. FastAPI provides authentication, role checks, marketplace operations, pricing, logistics recommendations, and transaction workflows.

## Run locally

### Prerequisites

- **Python 3.11+**
- **Node.js 20+** and npm
- Git
- PostgreSQL is **optional** for local development; SQLite is used when `DATABASE_URL` is not set.

### 1. Clone the repository

```bash
git clone https://github.com/syedsaqif/krishi-market-showcase.git
cd krishi-market-showcase
```

### 2. Start the backend

In a terminal:

```bash
cd backend
python -m venv .venv
```

Activate the environment:

```powershell
# Windows PowerShell
.\.venv\Scripts\Activate.ps1
```

```bash
# macOS / Linux
source .venv/bin/activate
```

Then install and run:

```bash
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload
```

Backend: **http://localhost:8000** · API documentation (development): **http://localhost:8000/docs**

For a local prototype, the backend can run without an external PostgreSQL database. For deployments, configure `DATABASE_URL`, a strong `SECRET_KEY`, `ENVIRONMENT=production`, and any third-party credentials you actually use. Store these in environment variables or an untracked `.env` file; **never commit secrets**.

### 3. Start the frontend

Open a **second terminal** from the repository root:

```bash
cd frontend
npm install
```

Create `frontend/.env.local` containing:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start Next.js:

```bash
npm run dev
```

Open **http://localhost:3000** (the application uses locale-prefixed routes such as `/en`).

### Development data

This showcase repository intentionally does **not** contain SQLite database files or private environment files. A new SQLite database is created on first backend startup, but price histories, hub information, and other useful demo records may need to be populated separately.

For a **disposable development database only**, `backend/seed_prices.py` can generate synthetic mandi prices. **It clears existing price records before seeding**, so do not run it against important or production data. External-price ingestion and optional voice/SMS integrations depend on service availability and configuration.

### Tests

Backend tests are in `backend/tests/`. From the `backend` directory, with the virtual environment activated:

```bash
python -m pip install pytest
python -m pytest -q
```

## Project structure

```text
krishi-market-showcase/
├── backend/
│   ├── app/
│   │   ├── routers/          # Auth, listings, offers, pricing, transactions, etc.
│   │   └── services/         # Forecasting, notifications, logistics, integrations
│   ├── alembic/              # Database migrations
│   └── tests/                # Backend tests
├── frontend/
│   ├── app/[locale]/         # Locale-aware Next.js pages
│   ├── components/           # Shared UI and feature components
│   ├── messages/             # English, Hindi, Marathi translations
│   └── public/               # PWA assets
├── docs/                     # Technical notes and runbooks
└── render.yaml               # Deployment blueprint
```

## Prototype scope and limitations

The project demonstrates a working set of marketplace features alongside integrations and flows that need further development before real-world use:

- **Forecasts are simple, data-dependent estimates**—not a validated agricultural forecasting model. Development datasets can be synthetic.
- **Payment status is recorded manually**; no payment gateway processes or verifies real payments.
- **In-app notifications are implemented.** Push delivery depends on additional client/provider integration and configuration.
- **Logistics recommendations are rule-based.** They are not live carrier bookings or guaranteed delivery-price quotes.
- **Voice services and some advanced workflows depend on external credentials, available data, or further integration.** PWA support does not mean all write actions work offline.

## Project ownership and credits

**KrishiMarket was developed collaboratively for Smart India Hackathon 2026 by Team Altis.** I completed most of the application implementation, with teammates contributing assistance, fixes, and improvements. This repository is a **clean portfolio snapshot** and starts with a new Git history; it is not a claim that the entire project was built alone.

For the collaborative development context, see the [original team repository](https://github.com/samyosaha/sih-ps26132-krishimarket) and [my development fork](https://github.com/syedsaqif/krishimarket).

---

<div align="center">

**Built to explore more transparent, accessible agricultural markets.**

[Live Demo](https://krishimarket-frontend.onrender.com/) · [Back to top](#-krishimarket)

</div>
