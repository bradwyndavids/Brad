# 4. User Roles & Permissions (RBAC)

## 4.1 Identity Provider

**Azure AD B2C** issues OIDC tokens for all human users (internal staff use a
Azure AD B2B-federated flow; agents/marketers use B2C accounts with MFA enforced).
Each JWT carries a `roles[]` claim populated from `UserRole` at token issuance
(via a custom policy / claims-mapping API call).

## 4.2 Roles

| Role | Description |
|---|---|
| **Platform Admin** | Full system access: users, roles, integrations, billing, tenant config |
| **Marketing Manager** | Full access to campaigns, segments, templates, journeys, reporting |
| **Marketing Analyst** | Read/write campaigns & segments, read-only reporting, no send/publish rights |
| **Call Centre Manager** | Full access to call centre module: assignment rules, agent management, agent performance reporting |
| **Call Centre Agent** | Access only to their assigned leads/contacts: view profile, log calls, add notes, update pipeline stage |
| **Compliance Officer** | Read-only across all data + full access to consent records, audit logs, DSAR tooling |
| **Integration / API Service Account** | Machine identity, scoped write access for a single channel webhook (e.g. `write:leads` only) |
| **Read-Only / Executive** | Dashboards and reports only, no record-level access |

## 4.3 Permission Matrix

| Capability | Platform Admin | Marketing Mgr | Marketing Analyst | CC Manager | CC Agent | Compliance Officer | Read-Only |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Manage users & roles | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Configure integrations (Meta, Google, WhatsApp) | ✅ | ⚠️ view | ❌ | ❌ | ❌ | ❌ | ❌ |
| View all leads/contacts | ✅ | ✅ | ✅ | ✅ | ❌ (assigned only) | ✅ | ❌ |
| Edit contacts | ✅ | ✅ | ⚠️ limited fields | ✅ | ⚠️ notes/stage only, assigned only | ❌ | ❌ |
| Create/edit segments | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Create/launch campaigns | ✅ | ✅ | ⚠️ draft only | ❌ | ❌ | ❌ | ❌ |
| Send email/SMS/WhatsApp | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Configure lead assignment rules | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| Log call outcomes | ✅ | ❌ | ❌ | ✅ | ✅ (own leads) | ❌ | ❌ |
| View agent performance | ✅ | ❌ | ❌ | ✅ | ⚠️ own only | ❌ | ✅ |
| View reporting dashboards | ✅ | ✅ | ✅ | ✅ | ⚠️ own metrics | ✅ | ✅ |
| Manage consent records | ✅ | ⚠️ view | ❌ | ❌ | ⚠️ capture verbal consent | ✅ | ❌ |
| Process DSAR export/delete | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| View audit logs | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| Use AI Assistant (content/next-best-action) | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |

✅ = full access · ⚠️ = partial/conditional access · ❌ = no access

## 4.4 Enforcement Model

- **Coarse-grained**: role → API scope, enforced at Azure API Management + service
  middleware (401/403 before hitting business logic).
- **Fine-grained (row-level)**: Call Centre Agents are restricted to contacts where
  `AgentAssignment.AgentProfileId = currentUser` via a mandatory query filter in the
  CRM service (never trust the client to scope its own queries).
- **Field-level**: sensitive fields (e.g. consent lawful basis, raw payloads) are
  redacted in API responses for roles without `compliance:read`.
- **Break-glass**: Platform Admin actions on personal data (e.g. manual export) are
  always written to `AuditLog` with justification field required.

## 4.5 Agent & Service Accounts

- Each inbound channel webhook (Facebook, Google, LinkedIn, WhatsApp) authenticates
  as its own **service principal** with a narrowly scoped `write:leads` permission
  and no read access — limiting blast radius if a webhook secret leaks.
- Outbound provider integrations (SendGrid, SMS gateway, WhatsApp Cloud API) use
  credentials stored in **Azure Key Vault**, retrieved at runtime via managed
  identity — never embedded in application config.
