# 8. Technology Stack Recommendations

## 8.1 Summary Table

| Layer | Technology | Rationale |
|---|---|---|
| Frontend | **React + Next.js** (TypeScript) | SSR for fast dashboards, strong ecosystem, easy to hire for |
| Backend API | **.NET 8 (ASP.NET Core Minimal APIs)** primary; Node.js/TypeScript for lightweight webhook receivers | .NET 8 gives strong typing, performance, first-class Azure integration for the CRM/automation core; Node.js is a good fit for fast, event-driven Azure Functions (webhook ingestion) |
| Database (relational) | **Azure SQL Database** | Managed, HA, strong relational integrity for CRM/pipeline data; PostgreSQL (Azure Database for PostgreSQL) is a valid equivalent if open-source licensing is preferred |
| Database (NoSQL/events) | **Cosmos DB** | Massive-scale engagement event ingestion, partitioned by contact, low-latency writes |
| CRM layer | Custom CRM service (this platform) with optional **Dynamics 365 Sales** connector for enterprise tier | Custom CRM keeps MVP cost down and data model tailored to this business; Dynamics 365 offered as an enterprise-tier integration/migration path, not a hard MVP dependency |
| Email | **SendGrid** (Azure-native partner) for MVP; **Dynamics 365 Marketing** as enterprise upsell | SendGrid is fast to integrate, generous deliverability tooling, pay-as-you-go |
| SMS | **Clickatell** (SA-headquartered) as default; Twilio only if its global feature set is required | Twilio's published South Africa SMS rate (≈ $0.109/message, see [13-azure-pricing-validation.md](./13-azure-pricing-validation.md) §13.4) is materially higher than SA-focused aggregators — get quotes from both before committing, but budget on the SA-focused option by default |
| WhatsApp | **Meta WhatsApp Business Cloud API** (direct, or via a Meta Business Solution Provider like Twilio/360dialog) | Official, compliant channel access |
| AI / ML | **Azure Machine Learning** (lead scoring), **Azure OpenAI Service** (AI Assistant), **Azure AI Search** (RAG grounding) | Native Azure integration, managed MLOps, enterprise data-privacy controls (no training on tenant data) |
| Hosting/Compute | **Azure Container Apps** (services) + **Azure Functions** (event-driven/webhooks) | Serverless-friendly scaling, cost-efficient for spiky lead-ad-driven traffic |
| API Gateway | **Azure API Management** | Auth, throttling, versioning, developer portal for future partner API |
| Messaging/Events | **Azure Service Bus** | Reliable pub/sub for ingestion → processing → automation fan-out |
| Identity | **Azure AD B2C** | Managed OIDC, MFA, social/enterprise login, B2C+B2B in one platform |
| Secrets | **Azure Key Vault** | Centralised secret/cert management with managed-identity access |
| Analytics/BI | **Power BI reporting embedded via Microsoft Fabric F-SKU capacity** (legacy Power BI Embedded A-SKUs are retired) + **Azure Synapse Analytics** | Native reporting embedding into the SaaS dashboard, strong ZA/EU enterprise familiarity — see [13-azure-pricing-validation.md](./13-azure-pricing-validation.md) §13.5 for current licensing model and pricing |
| Observability | **Azure Monitor + Application Insights**, **Microsoft Sentinel** for security/audit SIEM | Full-stack tracing, alerting, compliance-grade audit trail |
| CI/CD | **GitHub Actions** or **Azure DevOps Pipelines** | IaC-driven (Bicep/Terraform) multi-environment deploys |
| IaC | **Bicep** (native Azure) or **Terraform** | Reproducible environments, PR-reviewed infra changes |

## 8.2 Alternatives Considered

| Decision | Chosen | Alternative | Why chosen wins here |
|---|---|---|---|
| Backend language | .NET 8 | Node.js/NestJS for everything | Stronger typing + performance for the CRM/pipeline core; still uses Node for lightweight Functions where it's a natural fit |
| Relational DB | Azure SQL | PostgreSQL on Azure | Slight edge in native Azure tooling/support parity for a Microsoft-preferred stack; PostgreSQL is fully acceptable if the team prefers open-source licensing — schema in this blueprint is portable to either |
| CRM | Custom-built | Dynamics 365 Sales as system of record | Full data-model control at lower cost for MVP; Dynamics 365 becomes an *option* at enterprise tier where the customer already has a Microsoft 365/Dynamics investment |
| LLM | Azure OpenAI | Self-hosted OSS LLM | Enterprise data governance (no data retention for training), faster time-to-market, consistent quality |

## 8.3 Mobile Considerations (future phase)

- Agent-facing mobile app (React Native or a PWA shell around the same
  Next.js dashboard) for on-the-go call handling — deferred to post-MVP roadmap
  phase (see [09-roadmap.md](./09-roadmap.md)).
