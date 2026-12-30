# FactCheck AI

Real-time bilingual (**Bengali & English**) fact-checking and rumor verification platform powered by live present-day **Google News RSS**, web evidence retrieval, and the **Gemini Interactions API**.

Verify social media claims, headlines, forwarded messages, and uploaded screenshots against up-to-date published news with structured verdicts, sub-claim breakdowns, trust scores, and clickable reference links.

---

## Features

- **Always-Current Live Rumor Radar** — Automatically fetches present-day fact-check and rumor headlines from live Google News RSS feeds (`GET /api/rumor-radar`), refreshes every 5 minutes or on demand, and lets you filter by category, search by keyword/source, or open the original article directly.
- **Live Quick-Test Headlines** — Sample test buttons on the verification form dynamically mirror today's live Rumor Radar headlines rather than static text.
- **Instant Evidence-Grounded Verification** — Cross-references every claim against real-time Google News RSS articles (in both Bengali and English) and web search snippets anchored to the exact current UTC timestamp.
- **Screenshot & Image Analysis** — Drag-and-drop, upload, or paste (`Ctrl+V`) PNG, JPG, or WebP screenshots (up to 10 MB). Text is extracted automatically via Gemini Vision before verification.
- **Structured Verdict Reports** — Displays verdict category (`True`, `Fake`, `Misleading`, or `Unverified`), 0–100 trust score, markdown explanation, sub-claim decomposition, dated source cards, and copy-ready shareable debunk alerts.
- **Live Telegram Bot Preview** — Interactive preview modal wired directly to `/api/verify-fact` so test messages return real live verdicts while keeping bot credentials strictly server-side.
- **Local Verification History** — Persists your last 30 verified reports in browser `localStorage` with language-aware timestamps, per-item deletion, and Clear All.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS 4, Lucide Icons, `react-markdown`
- **Backend:** Express 4 (`server.ts`), `@google/genai` SDK (`ai.interactions.create`), `dotenv`
- **Live Data Sources:** Google News RSS (`bn`/`en` editions) and DuckDuckGo HTML search
- **AI Models:** `gemini-3.5-flash-lite` (primary) with `gemini-helium` fallback
- **Build & Runtime:** `tsx` in development; Vite + `esbuild` (`dist/server.cjs`) in production

---

## Project Structure

```text
.
├── index.html                    # HTML entry point and metadata
├── metadata.json                 # App metadata and capabilities
├── package.json                  # Scripts and dependencies
├── server.ts                     # Express API, live RSS/web retrieval, Gemini Interactions API & SPA host
├── src/
│   ├── main.tsx                  # React root mount
│   ├── index.css                 # Tailwind CSS entry
│   ├── App.tsx                   # Main app shell, live radar polling, verification & history state
│   ├── types.ts                  # Shared TypeScript types for frontend and backend
│   ├── utils/
│   │   └── helpers.ts            # Safe HTTP URL checks, clipboard helper, relative/localized dates
│   └── components/
│       ├── Header.tsx            # Brand bar, navigation tabs, language switcher, bot modal trigger
│       ├── VerificationForm.tsx  # Claim input, screenshot upload/paste, live quick-test headlines
│       ├── VerdictCard.tsx       # Verdict banner, trust meter, breakdown, dated sources, copy alert
│       ├── RumorRadar.tsx        # Live searchable, filterable, refreshable rumor radar feed
│       ├── HistoryDrawer.tsx     # Slide-over history drawer with per-item delete
│       ├── TelegramBotModal.tsx  # Live interactive preview connected to /api/verify-fact
│       └── Footer.tsx            # Methodology and integration summary footer
└── vite.config.ts                # Vite configuration
```

---

## Getting Started

### Prerequisites

- **Node.js** 20+
- **npm** (or Bun)
- A **Gemini API key** configured in `GEMINI_API_KEY`

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and set your server-side secrets:

```bash
cp .env.example .env
```

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes (for verification) | Gemini API key used server-side for screenshot OCR, live radar enrichment, and claim verification. |
| `APP_URL` | Optional | Public URL where the app is hosted. |
| `PORT` | Optional | Server port (defaults to `3000`). |

> **Security note:** Never expose `GEMINI_API_KEY` or Telegram bot tokens in client-side code (`src/`). Keep all credentials strictly in server-side environment variables.

### 3. Run in Development

```bash
npm run dev
```

Starts the Express server with Vite middleware at `http://localhost:3000`.

### 4. Type-Check, Build, and Run in Production

```bash
npm run lint     # TypeScript type-checking (tsc --noEmit)
npm run build    # Builds frontend to dist/ and bundles backend to dist/server.cjs
npm start        # Runs the production server on PORT (default 3000)
```

---

## API Reference

### `GET /api/health`

Returns server readiness and whether `GEMINI_API_KEY` is configured (without exposing the key).

### `GET /api/rumor-radar?lang=bn|en&refresh=1`

Returns live present-day fact-check and rumor headlines aggregated from Google News RSS (cached for 5 minutes per language, with `?refresh=1` forcing a fresh pull).

```json
{
  "items": [
    {
      "id": "live-0-...",
      "title": "...",
      "claim": "...",
      "category": "politics",
      "categoryLabelBn": "জাতীয় ও অর্থনীতি",
      "categoryLabelEn": "National & Economy",
      "verdict": "Unverified",
      "verdictType": "unverified",
      "trustScore": 70,
      "publishedAt": "2026-12-30T10:00:00.000Z",
      "sourceName": "Publisher Name",
      "sourceUrl": "https://...",
      "debunkSnippetBn": "...",
      "debunkSnippetEn": "..."
    }
  ],
  "sampleClaims": ["..."],
  "updatedAt": "2026-12-30T10:30:00.000Z",
  "language": "en",
  "aiEnhanced": true,
  "cached": false
}
```

### `POST /api/verify-fact`

Verifies a text claim, an uploaded screenshot, or both against present-day live news and web evidence.

**Request Body:**

```json
{
  "claim": "Headline or claim text to verify",
  "imageBase64": "data:image/png;base64,...",
  "language": "en"
}
```

- `claim` (`string`, optional if `imageBase64` is provided, max `5000` characters)
- `imageBase64` (`string`, optional data URI for `image/jpeg`, `image/png`, or `image/webp`, up to ~10 MB)
- `language` (`'bn' | 'en'`, defaults to `'bn'`)

Returns a `FactCheckResult` JSON payload including `verdict`, `verdictType`, `trustScore`, `summary`, `explanation`, `claimBreakdown`, dated `sources`, `safetyAdvisory`, `shareableText`, `checkedAt`, and `modelUsed`. If Gemini is unconfigured or unavailable, the API returns an explicit `503` / `429` error rather than fabricated results.

---

## Verification Pipeline

1. **Input Validation** — Validates JSON syntax, claim length, allowed image MIME types, and payload size.
2. **Vision OCR (Optional)** — Extracts text from uploaded screenshots via `ai.interactions.create` (`gemini-helium` → `gemini-3.5-flash-lite`).
3. **Present-Day Evidence Retrieval** — Queries Google News RSS (`bn` & `en`) and DuckDuckGo HTML search in parallel with timeouts, deduplicating URLs and sorting newest dated articles first.
4. **Date-Anchored AI Analysis** — Calls `ai.interactions.create` (`store: false`, JSON `response_format` schema) with the exact current UTC timestamp and retrieved live articles.
5. **Honest Error Reporting** — Propagates missing-key, rate-limit, and upstream errors cleanly to the UI with localized retry messages.

---

## Integrating a Live Telegram Bot (Optional)

The **Telegram Bot** modal previews the verification format using the live `/api/verify-fact` route. To connect a real Telegram bot:

1. Create a bot via `@BotFather` and store the token as a server-side `TELEGRAM_BOT_TOKEN` secret.
2. Add a webhook route in `server.ts` that receives Telegram updates and runs the verification pipeline.
3. Reply via the Telegram Bot API with the formatted verdict, trust score, summary, and source links.

---

## License

Private / All rights reserved unless otherwise specified by the repository owner.
