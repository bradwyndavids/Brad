# 10. Budget Estimation

> Figures are indicative planning estimates (ZAR, at approx. blended South African
> dev-market rates) for scoping purposes — refine with vendor quotes and a detailed
> estimation workshop before committing to a fixed-price build. USD-billed vendor
> costs (Azure, Meta, SendGrid, OpenAI) are converted at an assumed
> **R17.00/USD** planning rate (a buffer above the ~R16.00 spot rate as of early
> September 2026) — see [13-azure-pricing-validation.md](./13-azure-pricing-validation.md)
> for sourced current pricing and the exchange-rate basis.
>
> **SMS and WhatsApp have no vendor cost line below** — the platform uses a
> manual CSV export/import process instead of a live SMS gateway or the Meta
> WhatsApp Business Cloud API (see
> [01-architecture.md](./01-architecture.md) §1.4 and
> [07-marketing-automation-workflows.md](./07-marketing-automation-workflows.md)
> §7.8), so there is no per-message billing, gateway subscription, or Meta
> WhatsApp Business verification cost to budget for.

## 10.1 MVP Budget (Phase 0 + Phase 1, ~4–5 months)

### Development (people cost)

| Role | Duration | Est. Monthly Cost (ZAR) | Subtotal |
|---|---|---|---|
| Solutions Architect (part-time) | 5 months @ 0.4 FTE | R 90,000 | R 180,000 |
| Backend Engineers x2 | 5 months | R 80,000 ea. | R 800,000 |
| Frontend Engineer | 5 months | R 75,000 | R 375,000 |
| DevOps Engineer (part-time) | 5 months @ 0.3 FTE | R 85,000 | R 127,500 |
| QA Engineer | 4 months | R 55,000 | R 220,000 |
| Product Manager | 5 months @ 0.5 FTE | R 90,000 | R 225,000 |
| Compliance/POPIA-GDPR advisor (consulting) | ad hoc | — | R 60,000 |
| **Development subtotal** | | | **≈ R 1,987,500** |

### Infrastructure & third-party services (MVP, monthly run-rate once live)

| Item | Est. Monthly Cost (ZAR) |
|---|---|
| Azure compute (Container Apps, Functions, API Mgmt Developer/Standard tier) | R 12,000 – R 25,000 |
| Azure SQL Database (General Purpose tier) | R 6,000 – R 12,000 |
| Cosmos DB (provisioned/serverless, MVP volume) | R 3,000 – R 6,000 |
| Azure AD B2C (per MAU, MVP volume) | R 1,500 – R 3,000 |
| SendGrid (email, MVP volume) | R 1,500 – R 4,000 |
| Blob Storage for CSV import/export files (lead imports, outreach exports, status uploads) | R 200 – R 500 |
| Monitoring/Sentinel/Key Vault | R 2,000 – R 4,000 |
| **Infra subtotal (monthly)** | **≈ R 26,200 – R 54,500/mo** |

### One-off / setup

| Item | Est. Cost (ZAR) |
|---|---|
| Meta Business/App review (Facebook Lead Ads only — **no WhatsApp Business verification needed**) | R 10,000 – R 25,000 |
| POPIA/GDPR compliance assessment & DPIA | R 60,000 – R 120,000 |
| Security review / penetration test (pre-launch) | R 80,000 – R 150,000 |

### MVP Total (indicative)

| | Estimate (ZAR) |
|---|---|
| Development (one-off) | ≈ R 1,987,500 |
| Setup/compliance/security (one-off) | ≈ R 150,000 – R 295,000 |
| Infrastructure (first year, ~7 months live @ midpoint run-rate) | ≈ R 280,000 |
| **Total MVP investment (Year 1, incl. build)** | **≈ R 2.42M – R 2.56M** |

## 10.2 Enterprise Budget (Phase 2 + Phase 3, additional ~7–9 months)

### Development (people cost)

| Role | Duration | Est. Monthly Cost (ZAR) | Subtotal |
|---|---|---|---|
| Solutions Architect (part-time) | 8 months @ 0.3 FTE | R 90,000 | R 216,000 |
| Backend Engineers x3 | 8 months | R 80,000 ea. | R 1,920,000 |
| Frontend Engineers x2 | 8 months | R 75,000 ea. | R 1,200,000 |
| Data/ML Engineer(s) x1–2 | 8 months | R 95,000 ea. | R 760,000 – R 1,520,000 |
| DevOps Engineer | 8 months @ 0.5 FTE | R 85,000 | R 340,000 |
| QA Engineers x2 | 6 months | R 55,000 ea. | R 660,000 |
| Product Manager | 8 months @ 0.6 FTE | R 90,000 | R 432,000 |
| **Development subtotal** | | | **≈ R 5.5M – R 6.3M** |

### Additional infrastructure/services (incremental monthly run-rate at scale)

| Item | Est. Monthly Cost (ZAR) |
|---|---|
| Azure ML (training + managed online endpoints) | R 15,000 – R 40,000 |
| Azure OpenAI Service (AI Assistant usage-based) | R 10,000 – R 50,000 (volume-dependent) |
| Azure Synapse Analytics | R 10,000 – R 25,000 |
| Power BI reporting via Microsoft Fabric F-SKU capacity | R 15,000 – R 35,000 |
| Increased Azure SQL/Cosmos/API Mgmt tiers (scale) | R 25,000 – R 60,000 |
| **Additional infra subtotal (monthly, at scale)** | **≈ R 75,000 – R 210,000/mo** — *no SMS/WhatsApp line: still a manual CSV process at this scale (see the note above); re-cost this if/when volume justifies an API integration* |

### Enterprise Total (indicative, additional to MVP)

| | Estimate (ZAR) |
|---|---|
| Development (one-off, Phase 2+3) | ≈ R 5.5M – R 6.3M |
| Additional infra (ramp-up during the ~7–9 month Phase 2+3 build, rising toward the monthly run-rate above as each capability goes live — not a full 12 months at steady-state) | ≈ R 0.8M – R 1.5M |
| Optional Dynamics 365 licensing (if adopted) | Per-seat, ~R 900–R 1,600/user/month |
| **Total additional Enterprise investment** | **≈ R 6.3M – R 7.8M** |

> Once Enterprise capabilities are fully live, ongoing infra reverts to its
> steady-state monthly run-rate (R 75,000 – R 210,000/mo, ≈ R 0.9M – R 2.52M/yr) —
> budget for that as the recurring Year 2+ run cost, not the lower ramp-up figure above.
> If SMS/WhatsApp volume later justifies moving off the manual CSV process onto
> a live gateway/API, add that vendor cost back in at that point (see
> [13-azure-pricing-validation.md](./13-azure-pricing-validation.md) §13.4 for
> what that would have cost).

## 10.3 Combined View

| Tier | Timeframe | Indicative Investment (Year 1) |
|---|---|---|
| **MVP** | ~4–5 months to launch | **≈ R 2.42M – R 2.56M** |
| **MVP + Enterprise** (full roadmap) | ~11–14 months total | **≈ R 8.7M – R 10.4M** |

## 10.4 Cost-Saving Levers

- Start with **2 channels** (Website + Facebook) at MVP, add Google/LinkedIn/WhatsApp
  in Phase 2 — reduces MVP integration scope and Meta compliance review time.
- **SMS and WhatsApp run as a manual CSV export/import process instead of a
  live gateway/API** (see [01-architecture.md](./01-architecture.md) §1.4) —
  this is itself the single largest saving in this budget versus the earlier
  draft: no SMS gateway subscription, no WhatsApp per-message billing, and no
  Meta WhatsApp Business verification. The trade-off is operational (a human
  sends every message) rather than financial — see
  [07-marketing-automation-workflows.md](./07-marketing-automation-workflows.md)
  §7.8 for the volume ceiling where this stops being the right call.
- Use **Azure consumption-based tiers** (Functions, Cosmos serverless, API Management
  Consumption tier) during low-volume early months; step up to provisioned tiers as
  lead volume grows.
- Defer **Dynamics 365 connector** and **mobile app** to enterprise phase — neither
  blocks the core lead-to-conversion loop.
