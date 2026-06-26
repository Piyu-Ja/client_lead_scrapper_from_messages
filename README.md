# AI WhatsApp Data Extractor

A highly scalable, multi-tenant B2B SaaS platform that securely connects to WhatsApp accounts, reads inbound messages in the background, and uses generative AI to automatically extract structured lead data into a centralized CRM dashboard.

Built specifically to help marketing agencies, real estate firms, and lead-generation teams bypass expensive official API fees while maintaining full automation.

## 🚀 Key Features

- **True Multi-Tenancy Architecture:** Host 50+ isolated client WhatsApp sessions inside a single lightweight WAHA (WhatsApp HTTP API) Docker container.
- **AI-Powered Extraction Engine:** Dynamically configure exactly what fields you want to extract (e.g., "Budget", "Email", "Property Type"). The AI pipeline automatically chunks conversation history, pulls the requested data, and stops early to optimize LLM token usage.
- **Secure End-to-End Credentialing:** Client API keys and WAHA endpoints are encrypted at rest in the PostgreSQL database using `cryptography.fernet`.
- **Dynamic Session Guardrails:** Pre-flight status checks prevent AI extraction from running if a client's WhatsApp session disconnects.
- **Zero-Friction Client Onboarding:** Interactive Python CLI script automatically provisions new client UUIDs, encrypts credentials, and prepares the backend for QR code pairing.
- **Modern Next.js Dashboard:** A sleek, reactive frontend to manage connections, define AI extraction fields, and view scraped lead data in real-time.

---

## 🛠 Tech Stack

### Backend
- **Framework:** FastAPI (Python 3.12+)
- **Database:** PostgreSQL with SQLAlchemy 2.0 (Asyncpg) & Alembic Migrations
- **AI/LLM:** LangChain / Custom Agent Pipelines
- **WhatsApp Engine:** WAHA (WhatsApp HTTP API) running on the `GOWS` (Go WhatsApp) core for extreme memory efficiency.

### Frontend
- **Framework:** Next.js (React)
- **Styling:** Tailwind CSS (Modern Glassmorphism aesthetics)
- **Icons:** Lucide React

---

## 📦 Local Setup & Installation

### 1. Prerequisites
- Docker & Docker Compose
- Node.js (v18+)
- Python (v3.12+) and `uv` package manager

### 2. Start the WAHA Container
WAHA is the core engine that interfaces directly with WhatsApp.
```bash
# Pull the latest open-source core image
docker pull devlikeapro/waha:latest

# Run the container locally
docker run -d --name waha --env-file waha/.env -p 3050:3000 devlikeapro/waha:latest
```

### 3. Setup the Backend
Navigate to the `backend` directory and install dependencies.
```bash
cd backend
uv sync
```

**Environment Variables (`backend/.env`):**
Ensure your PostgreSQL server is running, then configure your environment:
```env
DATABASE_URL=postgresql+asyncpg://postgres:password@localhost:5432/agent_scrapper_db
ENCRYPTION_KEY=<YOUR_FERNET_KEY>
PRODUCTION=0
```

**Run Database Migrations & Start Server:**
```bash
uv run alembic upgrade head
uv run fastapi dev src/main.py
```

### 4. Setup the Frontend
Navigate to the `frontend` directory.
```bash
cd frontend
npm install
npm run dev
```

---

## 👥 Onboarding a New Client

Because this system is built for B2B multi-tenancy, you must provision clients before they can connect their phones. 

1. **Run the Onboarding CLI:**
   From the `backend` directory, run:
   ```bash
   uv run python scripts/onboard_client.py
   ```
2. **Follow the Wizard:**
   Enter the client's business name and WAHA endpoint. The script will securely encrypt the credentials and output a new `User ID` (UUID).
3. **Connect the Device:**
   Paste the generated `User ID` into your frontend dashboard URL:
   `http://localhost:5173/dashboard?userId=<THE_UUID>`
4. Navigate to the **WhatsApp Web** tab and scan the QR code to instantiate their isolated container session.

---

## 🏗 System Architecture 

1. **Connection Phase:** The client navigates to the dashboard. The frontend requests a QR code. The FastAPI backend dynamically creates an isolated session inside the WAHA container named using the client's UUID to prevent data cross-contamination.
2. **Sync Phase:** Background workers periodically sync raw text messages from WAHA's local SQLite cache into the persistent PostgreSQL database.
3. **Extraction Phase:** When triggered, the backend pulls the un-extracted conversational context, chunks it into optimized arrays, and feeds it to the AI.
4. **Storage Phase:** The AI responds with structured JSON matching the client's defined `UserFields`. The data is saved to `extracted_data` and displayed on the frontend.

## ⚠️ Important Disclaimer (Anti-Ban Strategy)

This software utilizes unofficial WhatsApp APIs (WAHA). Meta aggressively flags and bans numbers used for bulk spam. 
**This platform is designed purely for INBOUND reading and extraction.** To minimize ban risks:
- Do NOT use this platform to send unsolicited outbound blasts.
- Use the `WEBJS` engine in your `waha/.env` if you require maximum stealth (simulates a Chromium browser).
- Avoid attaching brand new SIM cards; always use "aged" accounts.
