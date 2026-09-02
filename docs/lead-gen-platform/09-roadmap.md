# 9. Development Roadmap

## 9.1 Phased Delivery Overview

```mermaid
gantt
    title Lead Gen & Marketing Automation Platform — Delivery Roadmap
    dateFormat  YYYY-MM-DD
    axisFormat  %b %Y

    section Phase 0 - Foundation
    Architecture, IaC, Azure landing zone     :p0a, 2026-09-15, 21d
    Identity (Azure AD B2C), API Gateway      :p0b, after p0a, 14d

    section Phase 1 - MVP
    Lead capture (Web forms + Facebook)       :p1a, after p0b, 21d
    CRM core (Contacts, Pipeline, Notes)      :p1b, after p0b, 28d
    Validation + Dedup                        :p1c, after p1a, 14d
    Basic segmentation                        :p1d, after p1b, 14d
    Email automation (welcome/follow-up)      :p1e, after p1c, 21d
    Call centre module (assign, log, queue)   :p1f, after p1b, 28d
    Core reporting dashboard                  :p1g, after p1d, 14d
    MVP hardening, UAT, POPIA/GDPR review     :p1h, after p1g, 14d
    MVP Launch                                :milestone, m1, after p1h, 0d

    section Phase 2 - Growth
    Google Ads + LinkedIn integration         :p2a, after p1h, 21d
    Manual outreach CSV export/import         :p2b, after p1h, 10d
    AI Lead Scoring v1 (Azure ML)             :p2d, after p1h, 35d
    Advanced dynamic segmentation             :p2e, after p2d, 14d
    Abandoned enquiry + re-engagement flows   :p2f, after p2b, 14d
    Agent performance dashboards              :p2g, after p2a, 14d
    Phase 2 Release                           :milestone, m2, after p2e p2g, 0d

    section Phase 3 - AI & Scale
    AI Assistant (next-best-action, content)  :p3a, after p2g, 28d
    Referral campaign tracking                :p3b, after p2g, 14d
    Advanced reporting/ROI (Fabric capacity)  :p3c, after p3a, 21d
    Multi-tenant SaaS hardening               :p3d, after p3c, 21d
    Dynamics 365 connector (enterprise)       :p3e, after p3d, 21d
    Mobile agent app (PWA)                    :p3f, after p3d, 28d
    Enterprise Release                        :milestone, m3, after p3f, 0d
```

## 9.2 Phase Detail

### Phase 0 — Foundation (~5 weeks)
- Azure landing zone, resource groups, network/security baseline
- IaC (Bicep/Terraform) repo, CI/CD pipelines
- Azure AD B2C tenant, RBAC roles, API Management gateway
- Core data platform provisioning (Azure SQL, Cosmos DB, Key Vault)

### Phase 1 — MVP (~12–14 weeks)
**Goal: a working, compliant lead-to-agent loop on the two highest-value channels
(Website + Facebook).**
- Lead capture: website forms + Facebook Lead Ads webhook
- Validation & deduplication service
- CRM core: Contact, Company, Pipeline, Notes, Timeline
- Basic manual + rule-based segmentation
- Email automation: welcome + follow-up journeys (SendGrid)
- Call centre module: round-robin assignment, call logging, callback scheduling
- Reporting: leads generated, CPL, conversion rate, basic funnel view
- Consent capture + audit logging (POPIA/GDPR baseline) — **non-negotiable for MVP**, not deferred

### Phase 2 — Growth (~10–12 weeks)
- Additional channels: Google Ads, LinkedIn Lead Gen Forms
- Manual outreach CSV export/import for SMS/WhatsApp (queue, download, send
  manually, upload status — see
  [07-marketing-automation-workflows.md](./07-marketing-automation-workflows.md)
  §7.8); no Meta WhatsApp Business verification or SMS gateway procurement
  needed, which removes one of the roadmap's biggest external dependencies
  (compare [12-assumptions-register.md](./12-assumptions-register.md) row R4)
- Behavioural triggers wired to the manual outreach queue
- AI Lead Scoring v1 (purchase likelihood, quality score) live in agent queue
- Abandoned-enquiry and re-engagement journeys
- Agent performance dashboards

### Phase 3 — AI & Scale (~12–14 weeks)
- AI Assistant: next-best-action, AI-generated content, priority call list
- Referral campaign tracking
- Advanced Power BI-embedded reporting (campaign ROI, revenue attribution)
- Multi-tenant hardening (if platform will be resold as SaaS)
- Optional Dynamics 365 Sales/Marketing connector for enterprise customers
- Mobile-friendly agent experience (PWA)

## 9.3 Team Composition (indicative, per phase)

| Role | Phase 0-1 (MVP) | Phase 2-3 (Enterprise) |
|---|---|---|
| Solutions/Cloud Architect | 1 (part-time) | 1 (part-time) |
| Backend Engineers (.NET/Node) | 2 | 3 |
| Frontend Engineer (React/Next.js) | 1–2 | 2 |
| Data/ML Engineer | 0 (Phase 1) → 1 (late Phase 1) | 1–2 |
| DevOps/Platform Engineer | 1 (part-time) | 1 |
| QA Engineer | 1 | 1–2 |
| Product Manager | 1 | 1 |
| Compliance/Data Protection advisor | Consulting (part-time) | Consulting (part-time) |

## 9.4 Key Milestones & Exit Criteria

| Milestone | Exit Criteria |
|---|---|
| MVP Launch | Leads flow from Website + Facebook → validated, deduped, scored (rule-based) → assigned to agent → outcome logged → basic dashboard live; POPIA/GDPR consent + audit trail verified |
| Phase 2 Release | All 6 lead sources live (WhatsApp via manual CSV import); AI scoring in production; manual outreach CSV export/import live for SMS/WhatsApp; agent performance reporting live |
| Enterprise Release | AI Assistant live; multi-tenant ready; enterprise reporting/ROI; optional Dynamics 365 connector; mobile agent experience |
