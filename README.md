# AI WhatsApp Data Extractor & CRM

A highly scalable, multi-tenant B2B SaaS platform that securely connects to WhatsApp accounts, reads inbound messages in the background, and uses generative AI to automatically extract structured lead data into a centralized CRM dashboard.

---

## 📖 Table of Contents
1. [Architecture Overview](#-architecture-overview)
2. [Tech Stack](#-tech-stack)
3. [Core Features & Engineering Decisions](#-core-features--engineering-decisions)
4. [Database Schema](#-database-schema)
5. [API Reference (Key Endpoints)](#-api-reference-key-endpoints)
6. [AI Extraction Pipeline](#-ai-extraction-pipeline)
7. [Installation & Setup](#-installation--setup)
8. [Anti-Ban Strategies](#-anti-ban-strategies)

---

## 🏗 Architecture Overview

The system is split into three main microservices:
1. **Frontend (Next.js):** Provides a reactive B2B dashboard for clients to manage their custom extraction fields, view conversations, and monitor WAHA connection states.
2. **Backend (FastAPI):** Orchestrates database operations, proxy requests to WAHA, and AI token-chunking logic.
3. **WAHA (WhatsApp HTTP API):** A standalone Docker container running the `GOWS` (Go WhatsApp) engine that intercepts raw WhatsApp socket events and exposes them via REST.

### Multi-Tenant Model
Instead of launching 1 container per client (which consumes immense server RAM), this system uses a **Single-Container, Multi-Session** architecture. 
The backend dynamically passes the client's internal Database `UUID` to WAHA as the `session_name`. This guarantees complete isolation between 50+ clients running simultaneously on one 4GB RAM VPS.

---

## 🛠 Tech Stack

- **Backend:** Python 3.12, FastAPI, SQLAlchemy 2.0 (asyncpg), Alembic, Pydantic, Cryptography (Fernet)
- **Frontend:** Next.js 14 (App Router), React, Tailwind CSS, Lucide Icons, Axios
- **Database:** PostgreSQL
- **AI/LLM:** LangChain / Core LLM Provider (configurable)
- **WhatsApp Provider:** WAHA Core (`devlikeapro/waha:latest`)

---

## 🚀 Core Features & Engineering Decisions

### 1. End-to-End Credential Encryption
Client API keys and WAHA endpoints are encrypted at rest.
- When `onboard_client.py` is run, it encrypts the WAHA configuration using `src/utils/encryption.py` (Fernet symmetric encryption).
- The FastAPI backend decrypts these credentials exclusively in memory right before making proxy requests to the WAHA container.

### 2. Dynamic Status Polling
The frontend (`page.tsx`) implements a reactive polling mechanism. 
- If a session is `STARTING` or `SCAN_QR_CODE`, it polls the backend every 15 seconds.
- Once the status resolves to `WORKING`, the polling halts to reduce server load.
- If the session dies, a pre-flight guardrail in `conversations_routes.py` blocks AI extraction requests, returning a 400 error to the frontend.

### 3. Customizable Extraction Fields
Clients can define exactly what the AI should look for via the UI (e.g., `Field Name: Budget`, `Description: The maximum amount the client wants to spend`). These are stored relationally and passed to the LLM context dynamically.

---

## 🗄 Database Schema

The PostgreSQL database uses the following core relational models:

| Table | Purpose | Key Relationships |
|-------|---------|-------------------|
| **`users`** | Represents a B2B client. Stores encrypted WAHA credentials. | `id` (UUID), `waha_endpoint`, `waha_api_key` |
| **`user_fields`** | Custom data fields the client wants the AI to extract. | Foreign Key: `user_id` |
| **`conversations`** | Tracks a specific chat between the client and a customer. | Foreign Key: `user_id`, `customer_phone` |
| **`extracted_data`** | The actual AI-extracted key-value pairs. | Foreign Keys: `conversation_id`, `field_id` |

---

## 🔌 API Reference (Key Endpoints)

### WhatsApp Auth Routes (`/api/whatsapp`)
- `POST /whatsapp/session/{user_id}`: Boots up the WAHA session for the specific user UUID.
- `GET /whatsapp/session/{user_id}/status`: Returns `WORKING`, `STOPPED`, `STARTING`, etc.
- `GET /whatsapp/session/{user_id}/qr`: Fetches the Base64 QR code image from WAHA.
- `PUT /whatsapp/session/{user_id}/config`: Securely updates the client's encrypted WAHA connection info.

### Conversations & AI Routes (`/api/conversations`)
- `GET /conversations/{user_id}`: Syncs the latest chats from WAHA into the DB, then returns all conversations.
- `POST /conversations/{conversation_id}/extract`: Triggers the AI. Fetches the latest 100 messages and runs the extraction pipeline.
- `GET /extracted-data/{user_id}`: Returns a flattened JSON of all AI-extracted data across all conversations for CRM display.

---

## 🧠 AI Extraction Pipeline

To prevent massive LLM token costs, the extraction endpoint uses an **Iterative Chunking Strategy**:

1. **Pre-flight Check:** Verifies WAHA status == `WORKING`.
2. **Fetch History:** Grabs up to 100 recent messages from WAHA for the specified conversation.
3. **Chunking:** Slices the messages into blocks of 20 (newest to oldest).
4. **Execution:** Feeds a chunk to the LLM alongside the dynamic `user_fields`. 
5. **Early Termination:** If the LLM successfully populates all required fields in the very first chunk, the loop breaks early, saving up to 80% on API costs.
6. **Upsert:** Stores the extracted JSON into the `extracted_data` table.

---

## 📦 Installation & Setup

### 1. WAHA Infrastructure
```bash
docker pull devlikeapro/waha:latest
docker run -d --name waha --env-file waha/.env -p 3050:3000 devlikeapro/waha:latest
```
*Note: Ensure you are using `devlikeapro/waha:latest` (Version 2026.6.1+) to unlock free multi-session support.*

### 2. Backend Environment
```bash
cd backend
uv sync
```
Create `backend/.env`:
```env
DATABASE_URL=postgresql+asyncpg://postgres:password@localhost:5432/agent_scrapper_db
ENCRYPTION_KEY=<GENERATE_FERNET_KEY_HERE>
PRODUCTION=0 # Set to 1 to hide Swagger docs
```
Run Migrations and Start:
```bash
uv run alembic upgrade head
uv run fastapi dev src/main.py
```

### 3. Frontend Environment
```bash
cd frontend
npm install
npm run dev
```

### 4. Client Onboarding Wizard
To provision a new isolated client, run:
```bash
uv run python scripts/onboard_client.py
```
This script handles credential encryption and generates the `User ID` required to access the dashboard. 

---

## ⚠️ Anti-Ban Strategies

WhatsApp heavily penalizes automated behavior. This platform is designed strictly for **Inbound Reading**.

**If scaling beyond 5 clients on one server:**
1. **Engine Selection:** Set `WHATSAPP_DEFAULT_ENGINE=WEBJS` in `waha/.env`. `WEBJS` runs a full Chromium headless browser, which drastically reduces bot-detection compared to raw-socket engines like `GOWS` or `NOWEB`.
2. **Session Proxies:** Meta will ban IP addresses hosting dozens of WhatsApp accounts. You must implement Session-Level Proxies by passing a residential proxy string when calling `POST /api/sessions` to mask the server's origin IP.
3. **Number Aging:** Do not scan QR codes for brand new, zero-day WhatsApp accounts. Ensure numbers have been actively used on physical phones before connecting them to WAHA.
