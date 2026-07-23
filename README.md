# AIVOA Copilot — AI-Powered Customer Complaint Management System

An AI-powered Customer Complaint Management System built for the **AIVOA Round 1 Full Stack Developer Assessment**, targeted at the pharmaceutical manufacturing industry (API & FDF). The system uses a conversational AI agent — **AIVOA Copilot** — to extract, triage, and manage customer complaints end-to-end within a Quality Management System (QMS) workflow, from intake through Root Cause Analysis (RCA) and CAPA planning.

## 📋 Overview

Pharmaceutical manufacturers are required to log, investigate, and resolve customer complaints as part of their QMS (per cGMP / 21 CFR Part 211). This project digitizes and automates that workflow:

- A user describes a complaint in natural language (chat, or pasted email/PDF text).
- The AIVOA Copilot, powered by an LLM via **Groq**, extracts structured fields (product, batch/lot number, customer, dates, severity, etc.) and auto-fills the intake form.
- The user can conversationally correct any extracted field in real time.
- Once confirmed, the complaint is committed to a QMS ledger/registry.
- From the registry, users can open an **Investigation Workspace** to review the AI agent's reasoning, run RCA, and generate a CAPA plan and audit-ready summary.

## 🧠 AI Tools Implemented

| Feature | Description |
|---|---|
| **Complaint Extraction (Copilot Chat)** | Parses free-text complaint descriptions into structured form fields |
| **Conversational Corrections** | Updates specific fields live based on follow-up chat messages |
| **Completeness Checker** | Flags missing mandatory fields before a complaint can be committed |
| **AI Risk Classification** | Assigns a severity/risk level (e.g. Minor/Major/Critical) to the complaint |
| **RCA & Fishbone Studio** | Generates a 5-Whys root cause tree and a 6M Ishikawa (Fishbone) diagram |
| **CAPA Recommendation** | Suggests a Corrective and Preventive Action plan for review/approval |
| **Executive Summary** | Produces a 21 CFR Part 211-style audit report, exportable to PDF |
| **LangGraph Execution Trace** | Visualizes the agent pipeline's step-by-step state graph across all nodes |

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Redux (state management), Google Inter font |
| Backend | Python, FastAPI |
| AI Agent Framework | LangGraph |
| LLMs | Groq — `gemma2-9b-it` (primary), `llama-3.3-70b-versatile` (extended context) |
| Database | PostgreSQL / MySQL |

## 📂 Project Structure

```
pharma-complaint-qms/
├── backend/
│   ├── run.py                     # FastAPI entrypoint (uvicorn)
│   └── app/
│       ├── main.py                # App init, router registration
│       ├── routers/
│       │   ├── complaints.py      # Complaint intake, chat, commit endpoints
│       │   └── analytics.py       # Registry / dashboard endpoints
│       └── agent/
│           ├── graph.py           # LangGraph pipeline definition
│           └── nodes.py           # Agent nodes: extraction, completeness_checker,
│                                   #   risk assessment, RCA, CAPA, summary, etc.
└── frontend/
    ├── src/
    │   ├── components/            # Complaint form, Copilot chat, RCA/Fishbone, CAPA, PDF export
    │   └── store/                 # Redux store, slices
    └── ...
```

## 🚀 Getting Started

### Prerequisites
- Python 3.12+
- Node.js + npm
- PostgreSQL or MySQL running locally (or update connection string to a hosted instance)
- A Groq API key ([console.groq.com](https://console.groq.com/docs/models))

### 1. Environment Variables

Create a `.env` file in `backend/` with:

```
GROQ_API_KEY=your_groq_api_key_here
DATABASE_URL=postgresql://user:password@localhost:5432/complaint_qms
```

### 2. Backend

```bash
cd backend
pip install -r requirements.txt
python run.py
```

Backend runs at `http://127.0.0.1:8000`

### 3. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`

### 4. Open the App

Go to [http://localhost:3000](http://localhost:3000)

## 🧪 Demo Walkthrough

1. **Log a complaint** — paste a description into the AIVOA Copilot chat, e.g.:
   > "Apollo Pharmacy reported discolored capsules in Amoxicillin Capsules 500 mg. Batch number AMX240602. Manufacturing date March 2026. Expiry date February 2028."
   The form auto-fills (product, batch, customer, severity) and status moves to **Ready to Commit**.

2. **Correct a field conversationally** — e.g. type "the batch number is actually BMX240602" and watch the form update live.

3. **Commit to QMS Ledger** — saves the complaint to the registry.

4. **Open the Investigation Workspace** from the registry to explore:
   - LangGraph execution trace across agent nodes
   - RCA / Fishbone Studio (5-Whys + 6M diagram)
   - CAPA Plan (approve the recommended plan)
   - Executive Summary (21 CFR Part 211-style report, exportable to PDF)

## 🧩 Architecture & Design Decisions

- **LangGraph pipeline**: the complaint lifecycle (extraction → completeness check → risk classification → RCA → CAPA → summary) is modeled as a directed graph of nodes, so each stage's reasoning is traceable and independently testable.
- **Groq (gemma2-9b-it)** was chosen for low-latency extraction and classification; `llama-3.3-70b-versatile` is used where longer context or more nuanced reasoning is needed (e.g. RCA/CAPA generation).
- **Redux** centralizes complaint form and chat state so the Copilot chat and the form stay in sync in real time.
- **21 CFR Part 211 alignment**: the executive summary format mirrors standard pharmaceutical audit documentation to reflect real-world QMS requirements.

## 🔧 Troubleshooting

**"Error connecting to AI Copilot"** — ensure the backend (`python run.py`) is running before using the frontend, and that `GROQ_API_KEY` is set correctly.

Built for the AIVOA Round 1 Full Stack Developer Assessment — [aivoa.ai](https://aivoa.ai)
