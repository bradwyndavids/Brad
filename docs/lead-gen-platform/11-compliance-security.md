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
| Cross-border transfer safeguards | Standard Contractual Clauses / Microsoft's EU Data Boundary commitments reviewed where any processor (e.g. Azure OpenAI, SendGrid) processes data outside the residency region |
| Breach notification | Azure Sentinel alerting + documented incident-response runbook, meeting POPIA (Information Regulator, within reasonable time) and GDPR (72-hour) notification windows |
| Records of processing | Auto-generated from the OpenAPI spec's `x-pii` tagging + data model documentation in this blueprint, maintained as a living Register of Processing Activities |
| Automated decision-making safeguards | AI lead scoring informs prioritisation only — never auto-rejects/excludes a lead from being contacted; explainability (SHAP) available on request per POPIA's profiling provisions |
| Data Protection Impact Assessment | Conducted pre-launch (see [10-budget.md](./10-budget.md) setup costs) covering AI scoring, the manual SMS/WhatsApp CSV export/import process (§11.5), and cross-border processing |

## 11.2 Meta / Platform API Compliance

- **Official APIs only**: Graph API for Facebook Lead Ads, LinkedIn Marketing
  API — no scraping of profiles, pages, or private data, per the explicit
  requirement. **The platform does not integrate with the WhatsApp Business
  Cloud API** — WhatsApp is handled entirely through the manual CSV process
  in §11.5, which changes where responsibility for WhatsApp compliance sits
  (see below).
- **Webhook signature verification**: every inbound Meta/LinkedIn webhook payload
  is verified (`X-Hub-Signature-256` / equivalent) before processing, and rejected
  if invalid.
- **Data use restriction**: lead data pulled from Facebook Lead Ads is used solely
  for the purpose disclosed on the originating ad/form (Meta's Lead Ads Terms) —
  not merged with unrelated third-party data sources.
- **WhatsApp compliance is now a human-process control, not a platform-enforced
  one.** With the Cloud API, the automation engine could technically block a
  non-template send outside the 24-hour session window. With WhatsApp handled
  manually through the consumer WhatsApp Business App (§11.5), the platform has
  **no visibility or enforcement over the actual send** — it can only flag
  guidance on the export CSV (last-known session-window status, best-contact
  time) and rely on the marketer to follow WhatsApp's own rules. This is a
  real control gap versus an API integration: document it in the DPIA, and
  train whoever sends WhatsApp messages on WhatsApp's business messaging
  policy (24-hour window, anti-spam/broadcast limits) as a compensating
  control. Reassess if send volume or staff turnover makes this gap
  unacceptable.
- **Data retention per platform policy**: lead data from Meta sources (Facebook
  Lead Ads) is retained only as long as necessary and deleted/anonymised in
  line with Meta's Lead Ads data-handling requirements and the tenant's own
  retention policy.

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
For SMS/WhatsApp, "send time" is the moment a contact is added to a
`MessageExportBatch` (§11.5) — a withdrawn contact is excluded from the export
itself, not filtered out after the fact.

## 11.5 Manual CSV Channel — PII Handling Controls

Every CSV export or import (`/v1/leads/import`, `/v1/exports/messages`,
`/v1/imports/message-status` — see [03-api-design.md](./03-api-design.md)
§3.3) is a personal-data export or import in the POPIA/GDPR sense, and
introduces a control surface a live API integration wouldn't have: the file
exists outside the platform's database, on whatever device the marketer
downloads it to, for however long they keep it there. Controls:

| Risk | Control |
|---|---|
| CSV downloaded to an unmanaged/personal device | Export endpoints restricted to Marketing Manager / Call Centre Manager roles only (see [03-api-design.md](./03-api-design.md) §3.6, [04-roles-permissions.md](./04-roles-permissions.md)); company policy requires company-managed devices for anyone handling these exports |
| CSV shared insecurely (e.g. emailed, put in a personal cloud drive) | Policy: never email or forward the file; it is downloaded once, used to send messages, and the send-status result uploaded back the same session. Enforce via staff training and an acceptable-use policy addendum, since the platform cannot technically prevent a file from being copied once downloaded |
| CSV retained indefinitely on a local device | Policy: delete the local file once the send-status CSV has been uploaded back. Blob-side copies (`LeadImportBatch`/`MessageExportBatch` source files) are purged on a short retention window (recommend 30 days) rather than kept indefinitely |
| No audit trail of who accessed what | Every export/import call is written to `AuditLog` with row counts and the acting user (see [02-database-schema.md](./02-database-schema.md) §2.4) — this is the compensating control for not having a provider-side delivery log the way an API integration would |
| WhatsApp Business App itself flags/blocks the number for bulk-looking sends | Operational risk, not strictly a data-protection one — see [07-marketing-automation-workflows.md](./07-marketing-automation-workflows.md) §7.8 on the volume ceiling this process has |
| Lead-import CSV contains data collected without proper WhatsApp-side consent | The same `ConsentRecord` model applies regardless of import method — a `POST /v1/leads/import` row still needs a lawful basis captured (§11.1); train whoever compiles the WhatsApp conversations into a CSV to only include contacts who consented to being contacted, and to capture consent type/source in the import file |

This section exists because choosing a manual process over an API
integration (§13.6 note in
[13-azure-pricing-validation.md](./13-azure-pricing-validation.md)) traded
automated, provider-enforced controls for cheaper, human-enforced ones — that
trade should be revisited if this platform ever scales SMS/WhatsApp volume
meaningfully.
