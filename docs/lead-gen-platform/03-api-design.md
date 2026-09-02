# 3. API Design

## 3.1 Principles

- **API-first, contract-driven**: OpenAPI 3.1 spec is the source of truth; frontend,
  mobile, and partner integrations all consume the same versioned contract.
- **REST** for CRUD-style resources (leads, contacts, campaigns); a small
  **GraphQL** gateway layered on top for the reporting dashboard where flexible,
  nested queries reduce round-trips.
- **Versioned** via URL path (`/v1/...`); breaking changes ship as `/v2` alongside
  `/v1` with a deprecation window.
- **AuthN/AuthZ**: OAuth 2.0 / OIDC via Azure AD B2C; every call carries a bearer
  JWT; scopes map to the RBAC roles in [04-roles-permissions.md](./04-roles-permissions.md).
- **Idempotency**: all `POST` endpoints that create resources accept an
  `Idempotency-Key` header (important for webhook-sourced lead creation, which may
  retry on failure).
- **Rate limiting & throttling** enforced at Azure API Management, tiered per
  tenant/plan.
- **Webhooks out**: the platform emits its own webhooks (`lead.created`,
  `lead.scored`, `contact.stage_changed`, `call.completed`) so it can integrate with
  Dynamics 365 or other downstream systems.
- **No live SMS/WhatsApp send API**: there is no `/v1/webhooks/whatsapp` and no
  outbound SMS/WhatsApp send endpoint. Those channels are handled through the
  CSV import/export endpoints in §3.3 — see
  [01-architecture.md](./01-architecture.md) §1.4 for why.

## 3.2 Core Resources

| Resource | Path | Notes |
|---|---|---|
| Leads | `/v1/leads` | Raw inbound captures |
| Contacts | `/v1/contacts` | Canonical CRM record |
| Companies | `/v1/companies` | B2B account grouping |
| Segments | `/v1/segments` | Dynamic audience definitions |
| Campaigns | `/v1/campaigns` | Marketing campaigns |
| Journeys | `/v1/campaigns/{id}/journeys` | Automation sequences within a campaign |
| Message Templates | `/v1/templates` | Email/SMS/WhatsApp templates |
| Communications | `/v1/contacts/{id}/communications` | Sent/received message history |
| Pipeline | `/v1/contacts/{id}/pipeline` | Sales stage transitions |
| Lead Scores | `/v1/contacts/{id}/scores` | AI scoring history |
| Agents | `/v1/agents` | Call centre agent profiles |
| Assignments | `/v1/assignments` | Lead-to-agent assignment |
| Calls | `/v1/contacts/{id}/calls` | Call outcome log |
| Reports | `/v1/reports/*` | Aggregated KPIs |
| AI Assistant | `/v1/ai/*` | Next-best-action, content generation |
| Webhooks (inbound) | `/v1/webhooks/{channel}` | Meta (Facebook), Google, LinkedIn receivers — **no WhatsApp webhook**, see below |
| Lead Imports | `/v1/leads/import` | CSV bulk lead import (WhatsApp-sourced conversations, referral lists) |
| Message Exports | `/v1/exports/messages` | CSV export of contacts + rendered content queued for manual SMS/WhatsApp send |
| Message Status Imports | `/v1/imports/message-status` | CSV upload of manual send outcomes (sent/delivered/failed/replied) |
| Consent | `/v1/contacts/{id}/consent` | Consent grant/withdraw, DSAR export/delete |

## 3.3 Representative Endpoint Catalogue

### Lead capture

```
POST   /v1/leads                          Create a lead (used by web forms; internal for webhooks)
GET    /v1/leads/{leadId}                 Retrieve a lead
GET    /v1/leads?status=New&source=Facebook  List/filter leads
POST   /v1/leads/{leadId}/promote         Validate + dedupe + promote to Contact
POST   /v1/webhooks/facebook               Meta Lead Ads webhook receiver (signature-verified)
POST   /v1/webhooks/google-ads             Google Ads lead form webhook receiver
POST   /v1/webhooks/linkedin               LinkedIn Lead Gen Forms webhook receiver
POST   /v1/leads/import                    Bulk-upload a CSV of leads (WhatsApp-sourced conversations, referral lists) — creates a LeadImportBatch, each row enters the same validate/dedupe/score pipeline
GET    /v1/leads/import/{batchId}          Retrieve an import batch's status (row/success/error counts, per-row errors)
```

### Manual outreach (SMS / WhatsApp — CSV export/import, no live send API)

```
GET    /v1/exports/messages?channel=WhatsApp&status=PendingManualSend   Preview contacts currently queued for manual send
POST   /v1/exports/messages                CSV export request — creates a MessageExportBatch, returns a downloadable CSV of {contactId, phone, name, channel, renderedMessage, journeyStepId}
GET    /v1/exports/messages/{batchId}      Retrieve an export batch's status (row count, exported timestamp, whether status has been imported back)
POST   /v1/imports/message-status          Upload a CSV of send outcomes {contactId or exportRowId, status, sentAtUtc, notes} — updates the matching CommunicationLog rows
```

### CRM

```
GET    /v1/contacts/{contactId}
PATCH  /v1/contacts/{contactId}
GET    /v1/contacts?segment={segmentId}&funnelStage=Qualified
POST   /v1/contacts/{contactId}/notes
GET    /v1/contacts/{contactId}/timeline        Unified contact-history feed (comms + calls + pipeline)
POST   /v1/contacts/{contactId}/pipeline/transition
```

### Segmentation

```
POST   /v1/segments                        { name, filter: { industry, location, ageGroup, productInterest, funnelStage } }
GET    /v1/segments/{segmentId}/members
POST   /v1/segments/{segmentId}/refresh     Force re-evaluation of dynamic membership
```

### Marketing automation

```
POST   /v1/campaigns
POST   /v1/campaigns/{id}/journeys
POST   /v1/campaigns/{id}/journeys/{journeyId}/steps
POST   /v1/campaigns/{id}/activate
GET    /v1/campaigns/{id}/performance
POST   /v1/templates                        Create email/SMS/WhatsApp template
POST   /v1/templates/{id}/generate-ai        Generate/refresh content via AI Assistant
```

### AI lead scoring

```
POST   /v1/scoring/score                    Sync scoring request (used post-promotion)
GET    /v1/contacts/{id}/scores/latest
GET    /v1/scoring/model-metadata            Current model version, feature list, last trained date
```

### Call centre

```
POST   /v1/assignments/auto-assign           Trigger assignment engine (batch or single lead)
GET    /v1/agents/{agentId}/queue
POST   /v1/contacts/{id}/calls
POST   /v1/contacts/{id}/calls/{callId}/schedule-callback
GET    /v1/agents/{agentId}/performance
```

### Reporting

```
GET    /v1/reports/leads?period=daily|weekly|monthly
GET    /v1/reports/cost-per-lead?campaignId=
GET    /v1/reports/conversion-rate
GET    /v1/reports/revenue
GET    /v1/reports/campaign-roi
GET    /v1/reports/agent-performance
```

### AI Assistant

```
POST   /v1/ai/next-best-action?contactId=
POST   /v1/ai/suggest-campaign
POST   /v1/ai/generate-email                 { contactId, tone, goal }
GET    /v1/ai/priority-call-list?agentId=
```

### Compliance / DSAR

```
POST   /v1/contacts/{id}/consent
DELETE /v1/contacts/{id}/consent/{consentId}
POST   /v1/contacts/{id}/dsar/export          Generate a POPIA/GDPR subject-access export
POST   /v1/contacts/{id}/dsar/delete          Right-to-erasure request (cascades, respects legal hold)
```

## 3.4 Example: Create Lead (Website Form)

```http
POST /v1/leads HTTP/1.1
Authorization: Bearer <public-form-token, scoped write:leads only>
Idempotency-Key: 6b1f...e9
Content-Type: application/json
```

```json
{
  "source": { "channel": "Website", "utmSource": "google", "utmMedium": "cpc", "utmCampaign": "spring-promo" },
  "firstName": "Thandiwe",
  "lastName": "Nkosi",
  "email": "thandiwe@example.com",
  "phone": "+27821234567",
  "productInterest": "Fibre Bundle",
  "consent": { "marketingEmail": true, "marketingWhatsApp": true, "lawfulBasis": "Consent" }
}
```

Response:

```http
HTTP/1.1 201 Created
```

```json
{
  "leadId": "b6e2...",
  "status": "New",
  "receivedAtUtc": "2026-09-02T09:15:00Z"
}
```

## 3.5 Example: Lead Score Response

```http
GET /v1/contacts/{id}/scores/latest HTTP/1.1
```

```json
{
  "contactId": "a91c...",
  "modelVersion": "lead-score-v3.2",
  "purchaseLikelihood": 0.78,
  "responseProbability": 0.64,
  "bestContactWindow": { "start": "17:00", "end": "19:00" },
  "qualityScore": 86,
  "scoredAtUtc": "2026-09-02T09:16:04Z"
}
```

## 3.6 API Governance

- OpenAPI spec published and versioned in this repo (`/api/openapi.yaml` once
  implementation starts) and rendered via API Management developer portal.
- Contract tests (Pact/Dredd) run in CI against the spec before deploy.
- All PII fields tagged in the spec (`x-pii: true`) so tooling can auto-generate
  data-flow diagrams for POPIA/GDPR records-of-processing documentation.
- The CSV endpoints (`/v1/leads/import`, `/v1/exports/messages`,
  `/v1/imports/message-status`) are **not public** — unlike the webhook
  receivers, they require an authenticated web-app session scoped to
  Marketing Manager or Call Centre Manager (see
  [04-roles-permissions.md](./04-roles-permissions.md)), since a downloaded
  CSV is a PII export in the POPIA/GDPR sense. Every call is written to
  `AuditLog` with row counts, per [11-compliance-security.md](./11-compliance-security.md) §11.4.
