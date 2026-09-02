# Lead Generation & Marketing Automation Platform — Blueprint

**Business:** Call centre sales business
**Objective:** Generate qualified sales leads, automate marketing communications, nurture prospects, and feed conversion-ready leads to call centre agents.
**Cloud:** Microsoft Azure
**Compliance:** POPIA (South Africa) + GDPR (EU)

This is the professional business and technical blueprint for the platform, split into
focused documents so each concern (architecture, data, API, AI, roadmap, budget) can be
read and maintained independently.

## Document Map

| # | Document | Covers |
|---|----------|--------|
| 1 | [01-architecture.md](./01-architecture.md) | System architecture, Azure services, data flow, integration model |
| 2 | [02-database-schema.md](./02-database-schema.md) | ERD + full SQL DDL for the CRM/marketing data model |
| 3 | [03-api-design.md](./03-api-design.md) | API-first design principles, resource model, endpoint catalogue, webhooks |
| 4 | [04-roles-permissions.md](./04-roles-permissions.md) | RBAC roles, permission matrix, Azure AD B2C setup |
| 5 | [05-ai-model-design.md](./05-ai-model-design.md) | Lead scoring model, features, MLOps pipeline on Azure ML |
| 6 | [06-frontend-wireframes.md](./06-frontend-wireframes.md) | Dashboard wireframes for each persona (marketer, agent, manager, admin) |
| 7 | [07-marketing-automation-workflows.md](./07-marketing-automation-workflows.md) | Email automation flows + the manual CSV export/import loop that drives SMS/WhatsApp, triggers, journeys |
| 8 | [08-tech-stack.md](./08-tech-stack.md) | Technology stack recommendations with rationale |
| 9 | [09-roadmap.md](./09-roadmap.md) | Development roadmap: MVP → Enterprise, phased delivery |
| 10 | [10-budget.md](./10-budget.md) | Budget estimation for MVP and Enterprise builds |
| 11 | [11-compliance-security.md](./11-compliance-security.md) | POPIA/GDPR compliance, Meta API compliance, security controls, audit logging |
| 12 | [12-assumptions-register.md](./12-assumptions-register.md) | Stakeholder review checklist — every material roadmap/budget assumption, its risk, and a sign-off tracker |
| 13 | [13-azure-pricing-validation.md](./13-azure-pricing-validation.md) | Sourced current Azure/vendor pricing, corrections to the original budget, and a vendor-quote request pack |

## Executive Summary

The platform is a **multi-tenant-ready, API-first SaaS system** built on Azure that:

1. **Captures** leads from Facebook Lead Ads, Google Ads, website/landing-page forms,
   LinkedIn Lead Gen Forms, WhatsApp Business (via manual CSV import — see below),
   and referral campaigns into a single ingestion layer.
2. **Normalises, validates and deduplicates** every lead before it lands in the CRM,
   and scores it using both rule-based and AI-driven models.
3. **Segments** the database dynamically (industry, location, age band, product
   interest, funnel stage, behaviour) so marketing automation can target precisely.
4. **Nurtures** leads via automated email journeys (welcome, follow-up,
   abandoned-enquiry, re-engagement) with personalised content, and via SMS/WhatsApp
   through a manual CSV export/import loop — a marketer downloads a CSV of
   contacts + rendered messages, sends them by hand through the WhatsApp
   Business App or an SMS tool, and uploads the results back. There is
   deliberately **no live SMS gateway or WhatsApp Business Cloud API
   integration** (see [01-architecture.md](./01-architecture.md) §1.4 and
   [07-marketing-automation-workflows.md](./07-marketing-automation-workflows.md)
   §7.8) — this removes Meta WhatsApp Business verification, per-message
   billing, and gateway vendor selection from the build, at the cost of the
   process being human-driven rather than real-time.
5. **Feeds the call centre** with a fair, automated lead-assignment engine, agent
   dashboards, call outcome capture, and follow-up scheduling.
6. **Reports** on lead volume, cost per lead, conversion rate, revenue, campaign ROI
   and agent performance in real time via Power BI dashboards (embedded through
   Microsoft Fabric F-SKU capacity).
7. **Assists** marketers and agents with an AI assistant that recommends next-best
   actions, drafts content (including SMS/WhatsApp copy for the manual export),
   and prioritises the call list.

The system is designed **API-first** so the web app, mobile apps, and third-party
integrations (Dynamics 365, Meta) all consume the same contract,
and **compliance-first** so consent, data residency and subject-access-request (DSAR)
handling are built into the data model from day one rather than bolted on later.
