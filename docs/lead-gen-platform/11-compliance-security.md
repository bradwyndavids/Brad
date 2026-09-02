# 11. Compliance & Security

## 11.1 POPIA (South Africa) & GDPR (EU) — Data Protection

| Requirement | Implementation |
|---|---|
| Lawful basis for processing | `ConsentRecord.LawfulBasis` captured per contact per processing purpose (Consent, Legitimate Interest, Contract) at point of capture |
| Explicit, granular consent | Separate consent flags per channel (`Marketing_Email`, `Marketing_SMS`, `Marketing_WhatsApp`) — a lead can opt into email but not WhatsApp |
| Right to withdraw consent | `DELETE /v1/contacts/{id}/consent/{consentId}`; automation engine hard-stops sends on that channel immediately (see [07-marketing-automation-workflows.md](./07-marketing-automation-workflows.md) §7.6) |
| Right of access (DSAR) | `POST /v1/contacts/{id}/dsar/export` — generates a full personal-data export (profile, communications, calls, consent history) within statutory timelines |
| Right to erasure | `POST /v1/contacts/{id}/dsar/delete` — cascades across CRM, Cosmos events, and Blob-stored recordings, respecting any legal hold (e.g. an active dispute) |
| Data minimisation | Only fields required for the stated marketing/sales purpose are captured; `RawPayloadJson` on `Lead` is purged after a defined retention window once promoted/rejected |
| Data residency | Azure resources deployed in **South Africa North** region (primary) with an EU region option for GDPR-scoped tenants/data subjects; `Tenant.DataResidency` flag drives routing |
| Cross-border transfer safeguards | Standard Contractual Clauses / Microsoft's EU Data Boundary commitments reviewed where any processor (e.g. Azure OpenAI, SendGrid, WhatsApp BSP) processes data outside the residency region |
| Breach notification | Azure Sentinel alerting + documented incident-response runbook, meeting POPIA (Information Regulator, within reasonable time) and GDPR (72-hour) notification windows |
| Records of processing | Auto-generated from the OpenAPI spec's `x-pii` tagging + data model documentation in this blueprint, maintained as a living Register of Processing Activities |
| Automated decision-making safeguards | AI lead scoring informs prioritisation only — never auto-rejects/excludes a lead from being contacted; explainability (SHAP) available on request per POPIA's profiling provisions |
| Data Protection Impact Assessment | Conducted pre-launch (see [10-budget.md](./10-budget.md) setup costs) covering AI scoring, WhatsApp messaging, and cross-border processing |

## 11.2 Meta / Platform API Compliance

- **Official APIs only**: Graph API for Facebook Lead Ads, LinkedIn Marketing API,
  WhatsApp Business Cloud API — no scraping of profiles, pages, or private data,
  per the explicit requirement.
- **Webhook signature verification**: every inbound Meta/LinkedIn webhook payload
  is verified (`X-Hub-Signature-256` / equivalent) before processing, and rejected
  if invalid.
- **Data use restriction**: lead data pulled from Facebook Lead Ads is used solely
  for the purpose disclosed on the originating ad/form (Meta's Lead Ads Terms) —
  not merged with unrelated third-party data sources.
- **WhatsApp 24-hour session rule**: outbound messages outside an active
  customer-initiated 24-hour window use only Meta-approved message templates
  (enforced at the `MessageTemplate.WhatsAppTemplateName` level — free-form send
  is blocked outside the window by the automation engine). This compliance
  behaviour is unaffected by Meta's move to per-message billing for
  service/utility messages from **1 October 2026** — but that change means a
  per-message cost now attaches even to sends inside the 24-hour window, which
  the automation engine's frequency-capping (§7.7) should account for as a
  cost control, not only a compliance one. See
  [13-azure-pricing-validation.md](./13-azure-pricing-validation.md) §13.4 for
  the rate card.
- **Data retention per platform policy**: lead data from Meta sources is retained
  only as long as necessary and deleted/anonymised in line with Meta's Lead Ads
  data-handling requirements and the tenant's own retention policy.

## 11.3 Security Controls

| Control | Implementation |
|---|---|
| Authentication | Azure AD B2C, OIDC/OAuth 2.0, MFA enforced for all internal roles |
| Authorization | RBAC (see [04-roles-permissions.md](./04-roles-permissions.md)), enforced at gateway + service + row level |
| Transport security | TLS 1.2+ everywhere; Azure Front Door/API Management terminate with managed certs |
| Data at rest | Azure SQL TDE, Cosmos DB encryption at rest, Blob Storage encryption, customer-managed keys (CMK) option via Key Vault for enterprise tier |
| Secrets management | Azure Key Vault, accessed via managed identities — no secrets in app config/source |
| Network isolation | VNet integration, private endpoints for SQL/Cosmos/Key Vault, API Management as the only public ingress |
| Input validation | Server-side validation on every inbound endpoint; webhook payload schema validation before processing |
| Audit logging | `AuditLog` table for all create/update/delete/export actions on personal data; immutable, queryable by Compliance Officer role |
| Vulnerability management | Dependency scanning (GitHub Dependabot/Advanced Security), container image scanning, scheduled penetration testing pre-launch and annually |
| Monitoring & SIEM | Azure Monitor + Application Insights for app telemetry; Microsoft Sentinel for security event correlation and alerting |
| Backup & DR | Azure SQL automated backups + geo-redundant storage; documented RPO/RTO targets (e.g. RPO 15 min, RTO 4 hours for MVP tier) |
| Least privilege | Service accounts (webhook receivers, provider integrations) scoped to the single permission they need (see [04-roles-permissions.md](./04-roles-permissions.md) §4.5) |

## 11.4 Consent & Suppression Enforcement

Consent state is checked **at send time**, not only at journey-enrolment time — a
contact who withdraws consent mid-journey is suppressed on the next step
automatically, across every channel and every currently running journey, via a
centralised suppression check in the automation engine before any outbound send.
