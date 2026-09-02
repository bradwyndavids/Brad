# 1. System Architecture

## 1.1 Architecture Principles

- **API-first**: every capability (lead capture, scoring, segmentation, messaging,
  call centre, reporting) is exposed via a versioned REST/GraphQL API before any UI
  consumes it.
- **Event-driven**: lead capture, engagement events (opens/clicks/calls) and pipeline
  transitions are published as events so automation, scoring and reporting react
  asynchronously without tight coupling.
- **Composable**: each capability is an independently deployable service so the
  platform can start as a modular monolith for MVP and be decomposed into services
  as scale demands (see [09-roadmap.md](./09-roadmap.md)).
- **Compliant by design**: consent, data residency (South Africa / EU) and audit
  trails are first-class citizens of the data model, not an afterthought.
- **Multi-channel, single source of truth**: every channel — including
  WhatsApp, captured via manual CSV import rather than a live API (see §1.4) —
  writes into one canonical Lead/Contact record.
- **No live SMS/WhatsApp API integration**: outbound SMS and WhatsApp, and
  WhatsApp-sourced lead capture, are handled through a manual CSV
  export/import loop rather than the Meta WhatsApp Business Cloud API or an
  SMS gateway. This removes Meta Business verification, per-message billing,
  and webhook compliance overhead from the MVP scope at the cost of the
  process being human-driven rather than automated (see §1.4 for the flow).

## 1.2 High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Sources["Automated Lead Sources"]
        FB["Facebook Lead Ads\n(Meta Graph API)"]
        GA["Google Ads\nLead Form Extensions"]
        WEB["Website / Landing Pages\n(Forms)"]
        LI["LinkedIn\nLead Gen Forms API"]
        REF["Referral Campaigns\n(Portal / Link Tracking)"]
    end

    subgraph Manual["Manual Channels (human-in-the-loop, no API integration)"]
        WA["WhatsApp Business App"]
        SMSTOOL["SMS sending tool"]
    end

    subgraph Ingestion["Ingestion Layer (Azure)"]
        APIM["Azure API Management\n(Gateway, throttling, auth)"]
        FUNC["Azure Functions\n(Webhook receivers, form handlers)"]
        CSVIO["CSV Import/Export Service\n(lead import, outreach export,\nsend-status import)"]
        SB["Azure Service Bus\n(lead.ingested events)"]
    end

    subgraph Processing["Lead Processing"]
        VALID["Validation Service\n(email/phone verification)"]
        DEDUPE["Deduplication Service\n(fuzzy match + merge)"]
        SCORE["AI Lead Scoring Service\n(Azure ML endpoint)"]
    end

    subgraph Core["Core Platform Services"]
        CRM["CRM Service\n(Leads, Contacts, Pipeline)"]
        SEG["Segmentation Service\n(dynamic audiences)"]
        AUTO["Marketing Automation Engine\n(journeys, scheduler)"]
        CC["Call Centre Service\n(assignment, queues, outcomes)"]
        AI["AI Assistant Service\n(Azure OpenAI)"]
    end

    subgraph Channels["Outbound Channels"]
        EMAIL["Email\n(SendGrid)"]
        CSVOUT["Manual Outreach Export\n(CSV: contact + rendered message)"]
    end

    subgraph Data["Data Platform"]
        SQL["Azure SQL Database\n(CRM system of record)"]
        COSMOS["Cosmos DB\n(events, engagement timeline)"]
        BLOB["Blob Storage\n(attachments, CSV exports/imports)"]
        SYNAPSE["Azure Synapse / Data Lake\n(analytics, ML training data)"]
    end

    subgraph Reporting["Reporting & BI"]
        PBI["Power BI via Microsoft Fabric\n(F-SKU capacity) Dashboards"]
    end

    subgraph IdentitySec["Identity & Security"]
        B2C["Azure AD B2C\n(auth, RBAC)"]
        KV["Azure Key Vault\n(secrets)"]
        MONITOR["Azure Monitor / Sentinel\n(logging, audit, SIEM)"]
    end

    FB --> APIM
    GA --> APIM
    WEB --> APIM
    LI --> APIM
    REF --> APIM
    WA -. "marketer compiles new\nconversations into a CSV" .-> CSVIO
    APIM --> CSVIO

    APIM --> FUNC --> SB
    CSVIO --> SB
    SB --> VALID --> DEDUPE --> SCORE --> CRM
    CRM <--> SEG
    CRM <--> AUTO
    CRM <--> CC
    CRM <--> AI

    AUTO --> EMAIL
    AUTO --> CSVOUT
    CC --> CSVOUT
    CSVOUT -. "marketer downloads,\nsends manually" .-> WA
    CSVOUT -. "marketer downloads,\nsends manually" .-> SMSTOOL
    WA -. "marketer uploads\nsend-status CSV" .-> CSVIO
    SMSTOOL -. "marketer uploads\nsend-status CSV" .-> CSVIO
    CSVIO --> CRM

    CRM --> SQL
    SCORE --> COSMOS
    AUTO --> COSMOS
    CRM --> BLOB
    SQL --> SYNAPSE
    COSMOS --> SYNAPSE
    SYNAPSE --> PBI
    SYNAPSE --> SCORE

    B2C -.auth.-> APIM
    KV -.secrets.-> Core
    Core -.audit.-> MONITOR
```

## 1.3 Component Responsibilities

| Component | Responsibility | Azure Service |
|---|---|---|
| API Gateway | Single entry point, auth, rate limiting, versioning | Azure API Management |
| Webhook / Form Receivers | Accept inbound leads from Meta, Google, LinkedIn, web forms | Azure Functions (HTTP trigger) |
| CSV Import/Export Service | Bulk lead import (WhatsApp-sourced conversations, referral lists), manual-outreach message export, send-status/reply import | Azure Functions + Blob Storage, authenticated via the web app (no public endpoint) |
| Event Bus | Decouple ingestion from processing; fan-out to consumers | Azure Service Bus (topics/subscriptions) |
| Validation Service | Email syntax + MX/SMTP check, phone E.164 + carrier lookup | Azure Functions + 3rd-party verification API |
| Deduplication Service | Fuzzy-match on email/phone/name, merge duplicate leads | Azure Functions, SQL |
| CRM Service | System of record for Lead/Contact/Company/Pipeline | App Service / Container Apps + Azure SQL |
| Segmentation Service | Build & maintain dynamic audience segments | Container Apps + SQL views / Cosmos |
| Marketing Automation Engine | Journey orchestration, scheduling, personalization | Durable Functions (stateful workflows) |
| AI Lead Scoring | Predict purchase likelihood, response probability, best contact time | Azure Machine Learning (managed endpoint) |
| AI Assistant | Next-best-action, content generation, call prioritisation | Azure OpenAI Service |
| Call Centre Service | Lead assignment, queueing, call outcome capture, callback scheduling | Container Apps + SQL |
| Reporting | Dashboards for leads, CPL, conversion, ROI, agent performance | Power BI via Microsoft Fabric F-SKU capacity + Synapse |
| Identity | Authentication, RBAC, MFA, B2B/B2C users | Azure AD B2C |
| Secrets | API keys, connection strings, certificates | Azure Key Vault |
| Observability | Logs, metrics, traces, audit trail, alerting | Azure Monitor, Application Insights, Sentinel |

## 1.4 Integration Model (Compliant Channel Ingestion)

- **Facebook / Instagram Lead Ads**: Meta **Lead Ads Webhooks** + **Graph API**
  (`/{page_id}/leadgen_forms`, `leadgen` webhook subscription). No scraping — only
  data the user explicitly submitted through an approved Lead Ad form, retrieved via
  official, authenticated API calls with a signed webhook payload (verified via
  `X-Hub-Signature-256`).
- **Google Ads**: Lead Form Extensions via **Google Ads API** lead form webhook, or
  CSV/API export via Google Ads scripts.
- **LinkedIn**: **LinkedIn Marketing API — Lead Gen Forms** with real-time webhook
  notifications, OAuth 2.0 app-level access.
- **Website / Landing Pages**: Native REST endpoint (`POST /v1/leads`) called from
  form front-ends (React), protected by CAPTCHA/Bot detection (Azure-hosted
  Turnstile/hCaptcha) and CORS allow-list.
- **Referral Campaigns**: Unique tracked referral links/codes resolved server-side,
  attributing the referring contact.
- **WhatsApp Business — manual CSV process (no live API)**: the platform does
  not integrate with the Meta WhatsApp Business Cloud API. Whoever manages the
  WhatsApp Business App periodically compiles new conversations/enquiries into
  a CSV and uploads it via `POST /v1/leads/import` (see
  [03-api-design.md](./03-api-design.md) §3.3) — those rows enter the same
  validation → dedupe → score → promote pipeline as any other lead source,
  just via a human step instead of a webhook. Outbound WhatsApp and SMS work
  the same way in reverse: the Marketing Automation Engine renders each
  journey step's message and queues it for export rather than calling a
  send API — see [07-marketing-automation-workflows.md](./07-marketing-automation-workflows.md)
  §7.8 for the full round-trip.

## 1.5 Multi-Environment & Scalability

- **Environments**: Dev → Test → Staging → Production, each an isolated Azure
  resource group, deployed via Infrastructure-as-Code (Bicep/Terraform) and CI/CD
  (Azure DevOps / GitHub Actions).
- **Scaling**: Container Apps / App Service auto-scale on CPU/queue depth; Service
  Bus absorbs ingestion spikes (e.g. Facebook lead-ad campaign bursts); Azure SQL
  with read replicas for reporting queries; Cosmos DB partitioned by `tenantId` for
  future multi-tenant SaaS expansion.
- **Multi-tenancy**: data model carries a `TenantId` on every core table from day
  one so the platform can be sold as SaaS to other call-centre businesses later
  without a schema migration.
