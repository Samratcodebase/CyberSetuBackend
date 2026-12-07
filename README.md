# CyberSetu API — V1

Backend starter for CyberSetu using Node.js, Express 5, TypeScript, PostgreSQL, Prisma and the OpenAI Responses API.

The frontend API endpoints and TypeScript response types are documented in [API_CONTRACT.md](./API_CONTRACT.md).

## Included

- Phone/password registration and login with JWT
- Role-based route protection
- Scam analysis using deterministic indicators + OpenAI structured output
- ScamCheck real-time voice sessions using short-lived OpenAI Realtime credentials
- Public, published-only scheme discovery
- Scheme document checklist
- Bengali/English/Hindi citizen assistant grounded in a selected verified scheme record
- Citizen assistance requests
- Operator status updates
- Panchayat/admin summary endpoint
- PostgreSQL schema, Neon-compatible connection pooling and idempotent demo data
- Structured Winston request and error logs

## Requirements

- Node.js 20.19+
- npm
- PostgreSQL 16+ or a Neon PostgreSQL database
- OpenAI API key for AI endpoints

## Setup (Windows PowerShell)

```powershell
# 1. Install dependencies
npm install

# 2. Create environment file
Copy-Item .env.example .env

# 3. Configure PostgreSQL and Neon URLs in .env
# DATABASE_URL can use Neon's pooled endpoint for application traffic.
# DIRECT_URL should use Neon's direct endpoint for migrations.

# 4. Generate Prisma client
npm run prisma:generate

# 5. Create a development migration and apply it
npm run prisma:migrate -- --name init

# 6. Start API
npm run dev
```

Set a long random `JWT_SECRET`, your Neon `DATABASE_URL`, and `DIRECT_URL` in `.env`. Use Neon's pooled connection URL for `DATABASE_URL` and its direct connection URL for `DIRECT_URL`; keep credentials out of source control. For local development, the example file shows the PostgreSQL URL format.

Set `OPENAI_API_KEY` on the server to enable AI features. The ScamCheck voice
session uses `OPENAI_REALTIME_MODEL` when set and otherwise defaults to
`gpt-realtime`. Never expose the API key in frontend configuration.

Use `npm run prisma:migrate -- --name <change>` only against a development database. Apply committed migrations to staging/production with `npm run prisma:deploy`; this command does not create migrations or reset the database.

## Build

```powershell
npm run typecheck
npm run build
npm start
```

## Tests

```powershell
npm test
```

The API route tests stub Prisma and disable outbound AI calls, so they do not
modify the configured database or require an OpenAI API key.

## Demo data

Set `DEMO_SEED_PASSWORD` to a private password of at least 12 characters, then run:

```powershell
npm run db:seed
```

The seed inserts synthetic, clearly labelled test records for users (citizen,
operator and admin), a scheme/checklist, a scam report and an assistance request.
It skips duplicate rows and refuses to overwrite an existing account with one of
the demo phone numbers. Demo seeding is blocked in production unless
`ALLOW_DEMO_SEED=true` is deliberately set. Use the printed demo phones with the
password in `DEMO_SEED_PASSWORD` to log in and exercise protected routes.

Set `LOG_LEVEL` to `info` in production. Winston emits structured JSON logs;
request logs contain a request ID, method, path, status and duration, never
request bodies or authorization headers.

## API routes

Base URL: `http://localhost:4000/api/v1`

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/auth/register` | No | Register citizen |
| POST | `/auth/login` | No | Login |
| POST | `/scams/analyze` | Optional | Analyse a pasted message or URL. Optional `channel`: `SMS`, `WHATSAPP`, `CALL`, `UPI`, `GENERAL` |
| POST | `/scams/messages` | Optional | Analyse an SMS or WhatsApp message |
| POST | `/scams/check-url` | Optional | Check a suspicious link |
| POST | `/scams/calls` | Optional | Warn about a possible fraud call |
| POST | `/scams/payments` | Optional | Check a UPI or payment message |
| POST | `/scams/voice/session` | No | Create a short-lived Realtime voice session (10 requests/minute) |
| GET | `/scams/guidance?topic=` | No | Safety guidance for `sms`, `whatsapp`, `call`, `upi`, `phishing`, or `url` |
| GET | `/scams/my-reports` | Yes | User's scam reports |
| GET | `/schemes` | No | Search published schemes |
| GET | `/schemes/:id` | No | Scheme details |
| GET | `/documents/checklist/:schemeId` | No | Scheme document checklist |
| POST | `/documents/explain` | No | Basic document guidance |
| POST | `/assistant/ask` | No | AI citizen assistant |
| POST | `/help-requests` | Yes | Create assistance request |
| GET | `/help-requests/mine` | Yes | List own requests |
| PATCH | `/help-requests/:id/status` | Operator/Admin | Update request |
| GET | `/dashboard/summary` | Panchayat/Admin | Aggregated summary |

## Example requests

### Register

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "Test Citizen",
  "phone": "9876543210",
  "password": "change-this-password"
}
```

### Scam analysis

```http
POST /api/v1/scams/analyze
Content-Type: application/json

{
  "inputType": "TEXT",
  "channel": "SMS",
  "text": "Your bank account will be blocked today. Share your OTP immediately.",
  "language": "bn"
}
```

`channel` can be `SMS`, `WHATSAPP`, `CALL`, `UPI`, or `GENERAL`. Leave it out for a general paste. The same checks are available at `/scams/messages`, `/scams/check-url`, `/scams/calls`, and `/scams/payments`. Results are warnings, not proof of fraud. If the AI service is unavailable, the API still returns the pattern-based warning.

### ScamCheck voice session

`POST /api/v1/scams/voice/session` accepts `{ "language": "en", "analysisType": "CALL" }`
and returns a temporary `clientSecret`, expiry, and WebRTC session
configuration. The browser uses that secret to establish WebRTC directly with
OpenAI; microphone input and assistant audio stream over the peer connection,
with transcript and interruption events on its data channel. The session
automatically interrupts assistant speech when the user starts speaking and
truncates older context when the model's context limit is reached. See the
[voice session contract](./apiContract.md#4-create-a-scamcheck-voice-session)
for the connection flow and event handling. Submit the reviewed transcript to
`/scams/messages`, `/scams/calls`, or `/scams/payments` for the structured
assessment.

### Ask about a scheme

```http
POST /api/v1/assistant/ask
Content-Type: application/json

{
  "question": "এই প্রকল্পে কী কী কাগজপত্র লাগবে?",
  "language": "bn",
  "schemeId": "database-scheme-id-or-slug"
}
```

### Create help request

```http
POST /api/v1/help-requests
Authorization: Bearer YOUR_JWT
Content-Type: application/json

{
  "category": "DOCUMENT_HELP",
  "subject": "Income certificate guidance",
  "description": "I need help understanding the documents required."
}
```

## Important setup tasks before a real pilot

1. Create operator/admin accounts through a controlled admin-provisioning flow. Public registration always creates a CITIZEN.
2. Populate the scheme database only with reviewed official information. Set `isPublished=true` only after verification.
3. Implement panchayat-level data scoping in operator/admin queries before multi-panchayat deployment.
4. Add audit events for status changes and document access.
5. Add file storage, malware scanning and OCR before accepting document uploads.
6. Add request ownership checks and stricter rate limits for AI endpoints.
7. Evaluate scam detection against a labelled Bengali/English dataset; the AI result is guidance, not proof.
8. Configure privacy notices, consent, retention and deletion workflows before collecting personal documents.

## Security notes

- Never put the OpenAI key in frontend code.
- Never ask users for OTPs, UPI PINs, passwords or CVVs.
- Do not store raw message content longer than necessary. This starter stores it for report history; change this policy before production.
- Do not treat HTTPS as proof that a website is legitimate.
- Do not claim a scheme's eligibility or document list without a verified official source.
- This starter is a development baseline, not a production-certified system.
