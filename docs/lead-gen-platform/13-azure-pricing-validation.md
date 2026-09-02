# 13. Azure & Vendor Pricing Validation

The figures in [10-budget.md](./10-budget.md) were rough planning estimates.
This document replaces the guesswork with **current public retail pricing**
(sourced September 2026), flags where the original budget was wrong, and
provides a ready-to-send request pack for getting **actual quotes** — public
retail pricing is not a quote, and real Azure bills are usually lower once an
Enterprise Agreement / CSP discount and reserved-capacity pricing are applied.

> **What this document is not**: a substitute for talking to Microsoft, a CSP
> partner, and a WhatsApp Business Solution Provider. Treat §13.7 as the pack
> to send them, and update this document with the real numbers once quotes
> come back.

## 13.1 Exchange Rate Assumption

All Azure/Meta/SendGrid/Twilio/OpenAI billing is in **USD**; the original
budget converted to ZAR at an assumed rate. As of early September 2026:

| Rate point | Value |
|---|---|
| Spot USD/ZAR (early Sept 2026) | ≈ R16.00 |
| September 2026 forecast range | R15.44 – R16.66 |
| 2026 average (year-to-date) | ≈ R16.42 |

**Recommendation**: budget USD-billed line items at **R17.00–R17.50/USD**
(a buffer above the current spot/forecast range) rather than the R16.00 spot
rate, to absorb normal Rand volatility without needing a budget revision every
time the exchange rate moves. All ZAR conversions below use **R17.00/USD** as
the planning rate — re-run them at whatever rate Finance prefers.

## 13.2 Compute & Data Platform — Sourced Pricing

| Service | Sourced rate (USD) | ZAR equivalent @ R17/USD | vs. original [10-budget.md](./10-budget.md) estimate |
|---|---|---|---|
| Azure SQL Database, General Purpose, Gen5, 2 vCore | $0.504/hour ≈ $367/mo | ≈ R6,240/mo | Original: R6,000–R12,000/mo. **Broadly consistent** at 2 vCore; the low end of the original range was realistic, the high end assumed a larger tier |
| Azure SQL Database, General Purpose, Gen5, 4 vCore | $1.008/hour ≈ $735/mo | ≈ R12,500/mo | Above the original high end — flag if 4 vCore turns out to be the real MVP requirement |
| Azure Cosmos DB, provisioned throughput (single region) | $0.008/hr per 100 RU/s; autoscale ≈ $0.012/hr per 100 RU/s | 1,000 RU/s autoscale ≈ $86/mo ≈ R1,470/mo | Original: R3,000–R6,000/mo. **Original estimate has headroom** at MVP-scale throughput; storage ($0.25/GB/mo) is additional and small at MVP data volumes |
| Azure API Management — Consumption | First 1M calls/mo free, then ≈ $3.50/million | Near-zero at MVP call volume | Not previously itemised separately — **recommend Consumption tier for MVP** instead of a fixed Developer/Standard tier, given the original R12,000–R25,000/mo compute line bundled API Management with Container Apps/Functions |
| Azure API Management — Developer tier (non-SLA, dev/test only) | ≈ $48/mo | ≈ R820/mo | Fine for dev/test; **not production-eligible** (no SLA) — Standard tier (≈ $704/mo ≈ R12,000/mo) is the production floor if Consumption's shared-infra model isn't acceptable |
| Azure API Management — Standard v2 (production, SLA-backed) | ≈ $700–$734/mo (includes ~50M calls) | ≈ R11,900–R12,500/mo | This alone is close to the entire original R12,000–R25,000/mo "Azure compute" line — **the original compute line under-separated API Management from Container Apps/Functions; budget them as distinct line items going forward** |
| Azure Container Apps (Consumption plan) | ≈ $0.000024/vCPU-s active, $0.000003/GiB-s active; 180,000 vCPU-s + 360,000 GiB-s + 2M requests free/mo | A modest MVP workload (a few always-on 0.5 vCPU services) lands in the low hundreds of USD/mo after the free grant | Roughly consistent with the original compute range once split out from API Management |
| Azure Key Vault | $0.03 per 10,000 operations; ~$3/certificate renewal | Effectively negligible (tens of Rand/month) at this platform's scale | Original R2,000–R4,000/mo bundled Key Vault with Monitoring/Sentinel — **Key Vault itself is immaterial; nearly all of that line is Monitor/Sentinel ingestion cost (see below)** |
| Azure Monitor / Log Analytics | $2.30/GB ingested (Analytics Logs tier); first 5 GB/mo free | Depends entirely on log volume — a chatty microservice architecture can ingest tens of GB/month | **Flag for re-estimation once logging verbosity is decided** — this is the most volume-sensitive line in the "Monitoring/Sentinel/Key Vault" bucket and wasn't broken out separately in the original budget |
| Azure Synapse Analytics — Serverless SQL pool | $5 per TB of data scanned; 10 MB minimum per query | At MVP data volumes (reporting queries over a small CRM dataset), a handful of USD/month | Consistent with the original range being conservative for MVP; **scales with query volume, not data size at rest** — worth monitoring once reporting dashboards go live |

## 13.3 AI Services — Sourced Pricing

| Service | Sourced rate (USD) | Notes vs. original estimate |
|---|---|---|
| Azure OpenAI — GPT-4o class model | $2.50 / million input tokens, $10.00 / million output tokens (pay-as-you-go) | Original budget: R10,000–R50,000/mo, volume-dependent — **directionally right, but needs a bottom-up model**: e.g. 1,000 AI-generated emails/month × ~800 tokens each (input+output) ≈ 800K tokens ≈ **$5–6/month** for content generation alone; the real driver of cost at scale is next-best-action / RAG calls per lead, which needs its own per-lead token budget once Phase 3 is scoped (see [12-assumptions-register.md](./12-assumptions-register.md) row B7) |
| Azure Machine Learning — managed online endpoint (e.g. Standard_DS3_v2-class) | ≈ $0.20–$0.29/hour per instance | A single always-on scoring endpoint ≈ $145–$210/mo ≈ **R2,500–R3,600/mo** — sits comfortably inside the original R15,000–R40,000/mo range, which also covers training pipeline compute (Synapse/AML training jobs run on-demand, not continuously) |

## 13.4 Messaging Vendors — Sourced Pricing (corrects the original budget)

| Service | Sourced rate | Correction needed |
|---|---|---|
| **Twilio SMS to South Africa** | **≈ $0.109/message** (≈ R1.85 at R17/USD) | **The original SMS gateway line (R3,000–R8,000/mo) assumed a much lower per-message cost.** At Twilio's SA rate, that budget only covers **~1,600–4,300 messages/month** — likely too low for an MVP running welcome/follow-up/callback-confirmation SMS across a growing lead base. Either (a) re-budget SMS at Twilio's real rate for the expected message volume, or (b) switch to a cheaper SA-focused aggregator (regional providers were quoted in market research as low as $0.004–$0.007/message — **verify directly, third-party comparison figures, not a quote**) |
| **WhatsApp Business Platform — pricing model change** | Meta is moving **service/utility messages to per-message billing from 1 October 2026** (utility ≈ R0.12/message, marketing ≈ R0.62/message, authentication ≈ R0.12/message, international auth ≈ R0.32/message) | This platform's WhatsApp integration lands in Phase 2 — **by the time it ships, the old "first message in a 24-hour window is effectively bundled" model will already be gone.** Every WhatsApp trigger in [07-marketing-automation-workflows.md](./07-marketing-automation-workflows.md) §7.6 (callback confirmations, hot-lead alerts, re-engagement) needs re-costing under the new per-message rate card, not the model assumed when the original budget was written. At even modest volume (10,000 utility messages/month) this is only ≈ R1,200/mo — cheap in isolation, but marketing-category messages (R0.62 each) are materially more expensive and should be modelled separately from utility/transactional sends |
| **SendGrid (email)** | Essentials tier ≈ $19.95/mo for up to ~100,000 emails/mo | Consistent with the original R1,500–R4,000/mo estimate — **no correction needed** at MVP volume |

## 13.5 Reporting / BI — Correction Needed

| Item | Finding |
|---|---|
| **Power BI Embedded (legacy A-SKU)** | **Retired.** The A-SKU hourly-billed model referenced implicitly in [08-tech-stack.md](./08-tech-stack.md) and [10-budget.md](./10-budget.md) is no longer how Microsoft sells embedded Power BI capacity. Embedding now runs on **Microsoft Fabric F-SKU capacity** (F2/F4/F8/…), a different purchasing model that also bundles OneLake storage and other Fabric workloads, not just report embedding. |
| **Fabric F-SKU indicative pricing** | Pay-as-you-go: F2 ≈ $0.36/hr (≈ $263/mo run continuously), F4 ≈ $0.72/hr (≈ $526/mo), F8 ≈ $1.44/hr (≈ $1,051/mo). Reserved capacity (annual commitment) cuts this by roughly 40%: F2 ≈ $156/mo, F4 ≈ $311/mo, F8 ≈ $623/mo. |
| **Budget impact** | At R17/USD, an F4 reserved capacity (≈ $311/mo ≈ **R5,290/mo**) is a reasonable MVP-tier starting point for embedded reporting — **within** the original R15,000–R35,000/mo Power BI Embedded line in [10-budget.md](./10-budget.md) §10.2, so the Enterprise-tier budget figure itself likely still holds; what needs fixing is the **product name and licensing model** referenced in [08-tech-stack.md](./08-tech-stack.md), not necessarily the number. |

**Action**: update [08-tech-stack.md](./08-tech-stack.md) to say "Power BI
reports embedded via Microsoft Fabric F-SKU capacity" rather than "Power BI
Embedded" as a standalone product, since that's no longer purchasable.

## 13.6 Summary of Required Corrections to the Budget Document

| Doc | Section | Correction |
|---|---|---|
| [08-tech-stack.md](./08-tech-stack.md) | Analytics/BI row | Rename "Power BI Embedded" → "Power BI reporting via Microsoft Fabric F-SKU capacity" |
| [10-budget.md](./10-budget.md) | §10.1 SMS gateway line | Re-cost against Twilio's actual SA rate (~$0.109/msg) or name a specific cheaper SA aggregator once quoted |
| [10-budget.md](./10-budget.md) | §10.2 WhatsApp line | Re-cost against Meta's post-1-Oct-2026 per-message rate card, split by utility vs. marketing message volume |
| [10-budget.md](./10-budget.md) | §10.2 "Power BI Embedded capacity" line | Rename to Fabric F-SKU; figure itself is broadly still in range |
| [10-budget.md](./10-budget.md) | Exchange rate basis | State the R17.00–R17.50/USD planning rate explicitly rather than leaving the ZAR figures unsourced |
| [11-compliance-security.md](./11-compliance-security.md) | §11.2 WhatsApp session-window note | Add that Meta's per-message billing for service messages starts 1 Oct 2026 — the compliance behaviour (template-only outside the 24h window) is unchanged, but it now has a direct per-message cost attached even inside the window |

## 13.7 Vendor Quote Request Pack

Send the following to get **actual** quotes rather than public retail pricing.

### To Microsoft (direct) or an Azure CSP/reseller partner

> We are scoping a new Azure workload for a call-centre lead-generation and
> marketing automation platform, targeting the **South Africa North** region
> (with a possible **EU** region for GDPR-scoped data). Please quote:
> - Azure SQL Database, General Purpose Gen5, starting at 2 vCore with room to
>   scale to 4–8 vCore
> - Azure Cosmos DB, autoscale provisioned throughput, starting at ~1,000 RU/s
> - Azure API Management, Standard tier (or Standard v2), production SLA
> - Azure Container Apps, Consumption plan, ~4–6 always-on services at 0.5–1 vCore each
> - Azure Functions, Consumption plan, for webhook ingestion
> - Azure Machine Learning, 1 managed online endpoint (Standard_DS3_v2-class)
>   plus periodic training pipeline compute
> - Azure OpenAI Service access (GPT-4o class model), pay-as-you-go
> - Microsoft Fabric F-SKU capacity (F4 to start) for embedded reporting
> - Azure AD B2C, Premium P1
> - Azure Monitor / Log Analytics + Microsoft Sentinel, estimated 10–30 GB/day ingestion at scale
> - Whether an Enterprise Agreement, MCA-E, or CSP arrangement gives us a
>   better discount than retail/pay-as-you-go pricing at our expected spend
>   level, and what reserved-capacity/savings-plan options apply

### To a WhatsApp Business Solution Provider (e.g. Twilio, 360dialog, MessageBird)

> We need WhatsApp Business Platform access for a South African call-centre
> business, expecting approximately [X] utility/transactional messages/month
> (callback confirmations, alerts) and [Y] marketing messages/month
> (journey nurture sends), post the 1 October 2026 Meta pricing change.
> Please quote your BSP platform fee plus Meta's pass-through per-message
> rate, and confirm South African number provisioning and WhatsApp Business
> verification support/timeline.

### To an SMS aggregator with strong South African coverage

> We need outbound (and ideally two-way) SMS to South African mobile numbers
> at approximately [X] messages/month at launch, scaling to [Y] within 12
> months. Please quote per-message rate, any monthly platform fee, and
> confirm delivery-receipt/webhook support for our automation engine.

**Fill in [X]/[Y] volumes once the business has a realistic MVP lead-volume
estimate** — that number doesn't exist yet in this blueprint and should come
from the business's actual paid-media budget and expected lead-to-message
ratio, not be guessed.

## 13.8 What Changes This Doesn't Cover

This pass validated the **infrastructure and vendor pricing**. It does not
validate the **people-cost side** of the budget (§10.1/10.2 development
subtotals) — those are market-rate assumptions, not vendor quotes, and belong
to [12-assumptions-register.md](./12-assumptions-register.md) row B1 (get
actual agency/contractor rate cards) rather than this document.
