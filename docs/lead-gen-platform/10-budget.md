# 10. Budget Estimation

> Figures are indicative planning estimates (ZAR, at approx. blended South African
> dev-market rates) for scoping purposes — refine with vendor quotes and a detailed
> estimation workshop before committing to a fixed-price build. USD-billed vendor
> costs (Azure, Meta, SendGrid, Twilio, OpenAI) are converted at an assumed
> **R17.00/USD** planning rate (a buffer above the ~R16.00 spot rate as of early
> September 2026) — see [13-azure-pricing-validation.md](./13-azure-pricing-validation.md)
> for sourced current pricing, the exchange-rate basis, and a small number of
> corrections to the figures below (SMS gateway, WhatsApp, and the Power BI
> Embedded line item, which is a retired product).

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
| SMS gateway (per-message, MVP volume) | R 3,000 – R 8,000 ⚠️ *if using an SA-focused aggregator; Twilio's SA rate would push this materially higher at the same volume — see [13-azure-pricing-validation.md](./13-azure-pricing-validation.md) §13.4* |
| Monitoring/Sentinel/Key Vault | R 2,000 – R 4,000 |
| **Infra subtotal (monthly)** | **≈ R 29,000 – R 62,000/mo** |

### One-off / setup

| Item | Est. Cost (ZAR) |
|---|---|
| Meta Business/App review, WhatsApp Business verification | R 15,000 – R 40,000 |
| POPIA/GDPR compliance assessment & DPIA | R 60,000 – R 120,000 |
| Security review / penetration test (pre-launch) | R 80,000 – R 150,000 |

### MVP Total (indicative)

| | Estimate (ZAR) |
|---|---|
| Development (one-off) | ≈ R 1,987,500 |
| Setup/compliance/security (one-off) | ≈ R 155,000 – R 310,000 |
| Infrastructure (first year, ~7 months live @ midpoint run-rate) | ≈ R 315,000 |
| **Total MVP investment (Year 1, incl. build)** | **≈ R 2.45M – R 2.6M** |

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
| WhatsApp Business Cloud API (per-message pricing effective 1 Oct 2026, scaled volume — see [13-azure-pricing-validation.md](./13-azure-pricing-validation.md) §13.4 for the post-change rate card) | R 20,000 – R 80,000 |
| Increased Azure SQL/Cosmos/API Mgmt tiers (scale) | R 25,000 – R 60,000 |
| **Additional infra subtotal (monthly, at scale)** | **≈ R 95,000 – R 290,000/mo** |

### Enterprise Total (indicative, additional to MVP)

| | Estimate (ZAR) |
|---|---|
| Development (one-off, Phase 2+3) | ≈ R 5.5M – R 6.3M |
| Additional infra (ramp-up during the ~7–9 month Phase 2+3 build, rising toward the monthly run-rate above as each capability goes live — not a full 12 months at steady-state) | ≈ R 1.1M – R 2.0M |
| Optional Dynamics 365 licensing (if adopted) | Per-seat, ~R 900–R 1,600/user/month |
| **Total additional Enterprise investment** | **≈ R 6.6M – R 8.3M** |

> Once Enterprise capabilities are fully live, ongoing infra reverts to its
> steady-state monthly run-rate (R 95,000 – R 290,000/mo, ≈ R 1.14M – R 3.48M/yr) —
> budget for that as the recurring Year 2+ run cost, not the lower ramp-up figure above.

## 10.3 Combined View

| Tier | Timeframe | Indicative Investment (Year 1) |
|---|---|---|
| **MVP** | ~4–5 months to launch | **≈ R 2.45M – R 2.6M** |
| **MVP + Enterprise** (full roadmap) | ~11–14 months total | **≈ R 9M – R 10.9M** |

## 10.4 Cost-Saving Levers

- Start with **2 channels** (Website + Facebook) at MVP, add Google/LinkedIn/WhatsApp
  in Phase 2 — reduces MVP integration scope and Meta/WhatsApp compliance review time.
- Use **Azure consumption-based tiers** (Functions, Cosmos serverless, API Management
  Consumption tier) during low-volume early months; step up to provisioned tiers as
  lead volume grows.
- Defer **Dynamics 365 connector** and **mobile app** to enterprise phase — neither
  blocks the core lead-to-conversion loop.
- Negotiate **WhatsApp BSP** (e.g. via Twilio/360dialog) instead of direct Meta
  integration if in-house Meta compliance review capacity is limited — trades a
  small per-message margin for faster time-to-market.
