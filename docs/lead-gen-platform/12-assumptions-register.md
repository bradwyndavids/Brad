# 12. Assumptions Register — Business & Stakeholder Review

This register exists to turn [09-roadmap.md](./09-roadmap.md) and
[10-budget.md](./10-budget.md) from numbers-on-a-page into something stakeholders
can actually interrogate and sign off on. Every material assumption behind the
roadmap timeline and the budget is listed here with its basis, what happens if
it's wrong, and who needs to confirm it before the numbers are treated as
committed rather than indicative.

**How to use this document:** work it in a review session with the business
owner, finance, and whoever owns the Meta/WhatsApp/compliance relationships.
For each row, either confirm the assumption, correct it (and note the source),
or flag it as open. Nothing in [10-budget.md](./10-budget.md) or
[09-roadmap.md](./09-roadmap.md) should be treated as a committed number until
every row here is Confirmed or explicitly accepted as a risk.

## 12.1 Roadmap Assumptions

| # | Assumption | Basis | Risk if wrong | Confirmed by | Status |
|---|---|---|---|---|---|
| R1 | MVP scope = Website forms + Facebook Lead Ads only; Google Ads, LinkedIn, WhatsApp deferred to Phase 2 | Reduces Meta/compliance review surface for a faster launch | If the business needs all 6 channels live for launch (e.g. an existing paid LinkedIn program), Phase 1 timeline/cost understates true MVP cost | Marketing lead | ☐ Open |
| R2 | Team is dedicated (not shared with other projects) at the FTE% stated | Roadmap durations assume no context-switching overhead | Shared/part-time staff on other projects typically add 30-50% to elapsed time, not just cost | Delivery/engineering lead | ☐ Open |
| R3 | Azure landing zone + IaC can be stood up in ~5 weeks (Phase 0) | Assumes a greenfield Azure subscription with no existing enterprise policy/governance to integrate with | If the business already has Azure enterprise agreements, subscription hierarchies, or a central platform team with its own onboarding process, Phase 0 could take significantly longer | IT/cloud platform owner | ☐ Open |
| R4 | Meta App Review + WhatsApp Business verification completes within Phase 2's stated window | Meta's own review SLA is not guaranteed and can take weeks, especially for first-time WhatsApp Business verification of a new company | This is the single most common real-world roadmap slippage point for this kind of platform — start the Meta Business verification process in parallel with Phase 0, not when Phase 2 begins | Whoever owns the Meta Business Manager account | ☐ Open |
| R5 | POPIA/GDPR compliance assessment + DPIA can complete within the MVP hardening window (Phase 1) | Assumes an external advisor is engaged early and the assessment runs in parallel with build, not after it | If compliance sign-off is sequential (after build, not parallel), it adds weeks directly onto the MVP launch date | Compliance officer / legal | ☐ Open |
| R6 | No existing CRM/data migration required for MVP | Roadmap assumes a greenfield lead database, not a migration from an existing spreadsheet/CRM/call-centre system | If the business has an existing lead/contact database (common — most call centres do), add a data migration + cleansing workstream not currently in the roadmap | Business owner | ☐ Open |
| R7 | "Enterprise Release" (Phase 3) scope — AI Assistant, Dynamics 365 connector, mobile app — is genuinely needed, not just nice-to-have | These are the most speculative, highest-cost items in the roadmap | If the business doesn't need Dynamics 365 or a mobile agent app, cutting them shortens the roadmap by ~7 weeks and the budget by a meaningful slice (see B9 below) | Business owner | ☐ Open |

## 12.2 Budget Assumptions

| # | Assumption | Basis | Risk if wrong | Confirmed by | Status |
|---|---|---|---|---|---|
| B1 | Blended dev rates (R55K–R95K/month by role) reflect this business's actual hiring market/agency rates | Rough South African market planning rates, not a specific vendor quote | Agency/contractor rates in South Africa currently range widely by seniority and whether the team is local, nearshore, or offshore — could be materially higher or lower | Finance / procurement | ☐ Open — **see [13-azure-pricing-validation.md](./13-azure-pricing-validation.md) for the vendor-quote pack to replace this with real numbers** |
| B2 | Azure infra estimates (R29K–R62K/mo MVP; R95K–R290K/mo Enterprise) | Built from public Azure retail pricing, not a Microsoft/CSP quote or an Enterprise Agreement discount | Actual cost could be lower (EA/CSP discounts, reserved capacity) or higher (usage assumptions wrong) — see doc 13 for the sourced pricing pass and what changed since the original estimate | IT/cloud platform owner | ☐ Open |
| B3 | SendGrid at MVP email volume costs R1,500–R4,000/mo | Based on SendGrid's published Essentials tier (~$19.95/mo for up to 100K emails) | Fine at MVP volume; re-check once volume is known post-launch | Marketing lead | ☐ Open |
| B4 | SMS gateway at MVP volume costs R3,000–R8,000/mo | **This assumption is now known to be wrong if Twilio is the chosen SMS vendor** — see 13.4 in doc 13: Twilio's South Africa SMS rate (~$0.109/message, ≈ R1.75-1.90) means even a modest MVP volume (a few thousand messages/month) could blow past this range | Marketing lead + finance | ☐ **Needs correction — see doc 13** |
| B5 | WhatsApp Business Cloud API costs are stable across the roadmap | Meta is changing WhatsApp Business Platform pricing to charge per-message for service/utility messages from **1 October 2026** — weeks from now, and before this platform even reaches Phase 2 (where WhatsApp integration happens) | Every WhatsApp-triggered journey in [07-marketing-automation-workflows.md](./07-marketing-automation-workflows.md) (callback confirmations, re-engagement, hot-lead alerts) needs its per-message cost re-modelled under the new rate card, not the old "conversation-based, first message free" model | Marketing lead | ☐ **Needs correction — see doc 13** |
| B6 | Power BI Embedded is available as a standalone SKU for the reporting dashboard | **Incorrect as of 2026** — legacy Power BI Embedded A-SKUs have been retired; embedding now runs on Microsoft Fabric F-SKU capacity, which is a different purchasing/licensing model | The tech stack and budget line item need to be re-labelled "Fabric F-SKU capacity" and re-costed against F-SKU pricing (see doc 13) | IT/cloud platform owner | ☐ **Needs correction — see doc 13** |
| B7 | AI (Azure OpenAI, Azure ML) costs stay within the stated ranges as usage scales | Based on per-token/per-hour public pricing; actual cost is a direct function of message volume × content-generation frequency, which isn't modelled per-lead yet | Once Phase 3's AI Assistant is scoped in detail, replace the range with a bottom-up estimate: (leads/month) × (AI touches per lead) × (tokens per touch) × (price per token) | Data/ML lead | ☐ Open |
| B8 | ZAR figures assume a stable USD/ZAR exchange rate | Azure, Meta, SendGrid, Twilio, and OpenAI all bill in USD; ZAR is a converted figure, not the vendor's actual billing currency | Rand volatility directly moves the effective ZAR cost of every USD-billed line item month to month — see doc 13 §13.6 for the exchange-rate assumption and how to hedge/budget for it | Finance | ☐ Open |
| B9 | Enterprise-phase items (Dynamics 365 connector, mobile app, multi-tenant hardening) are all needed in Year 1 | Tied to roadmap assumption R7 | Cutting any of these reduces both the Phase 3 timeline and its ~R6.6M–R8.3M cost — worth a scope decision before this is treated as committed | Business owner | ☐ Open |
| B10 | One-off setup costs (Meta review, DPIA, penetration test) are one-time, not recurring | Standard practice, but annual penetration testing is called out as a recurring control in [11-compliance-security.md](./11-compliance-security.md) §11.3 and is **not** in the Year 2+ run-rate anywhere in the budget | Add an annual recurring line (~R80K–R150K/yr) for Year 2 onward budgeting | Compliance officer | ☐ Open |

## 12.3 Sign-Off Tracker

| Reviewer | Role | Sections reviewed | Date | Outcome |
|---|---|---|---|---|
| | Business owner | Roadmap scope, Enterprise-phase priority | | ☐ Pending |
| | Finance | Dev rates, ZAR/USD assumption, budget totals | | ☐ Pending |
| | Marketing lead | Channel scope, SMS/WhatsApp/email vendor assumptions | | ☐ Pending |
| | IT/cloud platform owner | Azure infra estimates, landing zone assumption | | ☐ Pending |
| | Compliance officer / legal | POPIA/GDPR timeline, DPIA, recurring pen-test | | ☐ Pending |
| | Meta Business Manager owner | Meta App Review + WhatsApp verification timeline | | ☐ Pending |

## 12.4 Recommended Next Step

Hold one working session covering §12.1 and §12.2 row by row before this
blueprint's budget/roadmap are used as the basis for a fixed-price statement of
work or a board-level investment ask. The rows flagged **"Needs correction"**
(B4, B5, B6) should be resolved first — they're not just unconfirmed, they're
now known to be inaccurate against current vendor pricing (see
[13-azure-pricing-validation.md](./13-azure-pricing-validation.md)).
