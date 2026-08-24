# Copilot Support Triage & Ticket Management

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/goim-ved/copilot-support-triage.git)

An enterprise-grade customer support desk and automated ticket triaging platform built with **Spring Boot 3** and **React 18** styled in Microsoft Fluent Design.

It ingests raw customer queries, classifies priority, sentiment, and categories, extracts key pain points, and generates contextual resolution drafts across 4 selectable tones (Empathetic, Technical, Concise, Formal).

---

## Architecture Overview

- **Frontend**: React 18, Vite, Tailwind CSS (Microsoft Fluent 2 design, light theme only), Lucide Icons, Recharts.
- **Backend**: Java 21, Spring Boot 3, Spring Data JPA, H2 / PostgreSQL relational database.
- **AI Triage Engine**: Structured JSON system prompts with few-shot exemplars, automatic urgency scoring (1-10), pain point extraction, multi-tone response generator, and zero-latency heuristic fallback engine.

---

## Deploy to Vercel (One-Click)

Click the **Deploy with Vercel** button above or import the repository `https://github.com/goim-ved/copilot-support-triage.git` in your Vercel Dashboard. Vercel will automatically build the React dashboard from `frontend/` using the included `vercel.json`.

---

## Local Setup

### 1. Backend (Spring Boot)

Requires **Java 21**.

```bash
cd backend
./mvnw spring-boot:run
```

The REST API will start on `http://localhost:8081` and auto-seed 5 sample tickets.

### 2. Frontend (React)

Requires **Node.js 18+**.

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Key Features

- **Structured AI Triaging**: Converts raw customer text into formatted JSON containing priority (`URGENT`, `HIGH`, `MEDIUM`, `LOW`), sentiment (`FRUSTRATED`, `NEGATIVE`, `NEUTRAL`, `POSITIVE`), category, and urgency ratings.
- **Multi-Tone Refiner**: Refine resolution drafts instantly to *Empathetic*, *Technical*, *Concise*, or *Formal*.
- **Customer Query Simulator**: Modal to submit raw tickets or run test query presets.
- **Analytics Dashboard**: PowerBI-style visual charts tracking ticket volume, priority breakdown, category distribution, and triage speed.

---

## License

MIT
