# 5. AI Model Design

## 5.1 Objectives

The AI layer serves two distinct needs and is built as two cooperating components:

1. **Lead Scoring Model** (predictive ML) — ranks and prioritises leads.
2. **AI Assistant** (generative, LLM-based) — recommends actions and drafts content.

## 5.2 Lead Scoring Model

### 5.2.1 Predictions

| Output | Type | Use |
|---|---|---|
| Purchase Likelihood | Probability (0–1) | Prioritise leads most likely to convert |
| Response Probability | Probability (0–1) | Prioritise leads most likely to answer/reply |
| Best Contact Time | Time window | Schedule call/message for max pickup rate |
| Lead Quality Score | 0–100 composite | Single ranking number for agent queue sort |

### 5.2.2 Feature Set

| Category | Example Features |
|---|---|
| Source & acquisition | Channel (Facebook/Google/LinkedIn/WhatsApp/Referral/Website), campaign, ad creative, CPL of source |
| Demographic/firmographic | Industry, location, age group, company size (if B2B) |
| Declared intent | Product interest field, form completion depth, free-text enquiry sentiment |
| Engagement behaviour | Email opens/clicks (real-time), WhatsApp/SMS reply rate/time (only as fresh as the last manually-uploaded status CSV — see [01-architecture.md](./01-architecture.md) §1.4), website session depth, time-since-last-touch |
| Historical outcomes | Similar-segment historical conversion rate, prior campaign responses |
| Call history | Number of attempts, past outcomes, time-of-day/day-of-week of past connects |
| Recency/frequency | Days since capture, number of touches, velocity of engagement |

### 5.2.3 Modelling Approach

- **Algorithm**: Gradient-boosted trees (LightGBM/XGBoost) for tabular
  purchase-likelihood and response-probability models — strong accuracy, fast
  inference, explainable via SHAP.
- **Best-contact-time**: multi-class classifier over time-of-day buckets, trained
  on historical `CallLog`/`CommunicationLog` connect outcomes.
- **Composite Quality Score**: weighted blend of the above (configurable weights
  per business, tunable by Marketing Manager without a redeploy).
- **Cold start**: leads with no engagement history yet fall back to a
  source/segment-level prior (historical conversion rate for that channel +
  industry + product combination) until enough behavioural signal accrues.
- **Feature latency for manual channels**: WhatsApp/SMS engagement features are
  only as fresh as the marketer's last status-CSV upload, not real-time like
  email opens/clicks. The scoring pipeline should treat these as batch-updated
  features (refreshed on upload, not per-event) rather than assume the
  low-latency behaviour email/web features have.

### 5.2.4 MLOps Pipeline (Azure Machine Learning)

```mermaid
flowchart LR
    A["Azure SQL + Cosmos DB\n(feature source)"] --> B["Azure Synapse\nFeature Engineering Pipeline"]
    B --> C["Feature Store\n(Synapse / Delta tables)"]
    C --> D["Azure ML\nTraining Pipeline\n(scheduled retrain)"]
    D --> E["Model Registry\n(Azure ML)"]
    E --> F["Managed Online Endpoint\n(Azure ML)"]
    F --> G["Scoring Service API\n(/v1/scoring/score)"]
    G --> H["LeadScore table\n(Azure SQL)"]
    H --> I["Model Monitor\n(drift, accuracy vs. actual outcomes)"]
    I -. triggers retrain .-> D
```

- **Training cadence**: weekly automated retrain + drift-triggered retrain if
  live AUC drops below threshold.
- **Explainability**: SHAP values surfaced to agents ("why this lead is hot") to
  build trust and satisfy compliance requirements around automated decision-making.
- **Bias & fairness checks**: model monitored for disparate treatment across
  protected attributes (age, location, gender where captured) before each
  promotion to production — required given POPIA's fairness expectations around
  automated profiling.
- **Human-in-the-loop**: scoring informs prioritisation and suggested next action;
  it never auto-rejects a lead outright — a compliance/opt-out safeguard.

## 5.3 AI Assistant (Generative)

Built on **Azure OpenAI Service** (GPT-family models), grounded with
Retrieval-Augmented Generation over the tenant's own CRM data (contact profile,
communication history, product catalogue) via Azure AI Search.

### 5.3.1 Capabilities

| Capability | Endpoint | Description |
|---|---|---|
| Next-best-action | `POST /v1/ai/next-best-action` | Given a contact, recommend: call now / send email / add to segment / wait |
| Campaign suggestion | `POST /v1/ai/suggest-campaign` | Given underperforming segment/funnel stage, propose a campaign concept + channel mix |
| Personalised content generation | `POST /v1/ai/generate-email` | Draft subject + body personalised to contact's profile/history, on-brand tone |
| Priority call list | `GET /v1/ai/priority-call-list` | Combines LeadScore + agent capacity + best-contact-time into a ranked daily call list per agent |

### 5.3.2 Guardrails

- All generated marketing content passes through a **template/brand-voice
  system prompt** plus a lightweight policy filter (no unsubstantiated claims,
  required unsubscribe/opt-out footer, POPIA/GDPR-safe language) before being
  saved as a `MessageTemplate` draft — always human-reviewed/approved before
  first send of a new AI-generated template.
- **WhatsApp/SMS content is drafted, never sent, by the AI**: since these
  channels are a manual CSV export a marketer sends by hand through the
  WhatsApp Business App or an SMS tool (not the Cloud API — see
  [01-architecture.md](./01-architecture.md) §1.4), the formal Meta
  template-approval mechanism doesn't apply here the way it does for an API
  integration. What does apply is WhatsApp's own anti-spam/broadcast limits on
  the consumer app — AI-drafted WhatsApp content should stay short,
  personalised, and sent only to contacts who've opted in and saved/messaged
  the business number, per [11-compliance-security.md](./11-compliance-security.md) §11.4.
- No AI output is auto-sent without either (a) being part of an already
  human-approved journey step (email), or (b) explicit user action — and for
  WhatsApp/SMS, a human always sends the final message manually regardless.

## 5.4 Evaluation Metrics

| Model | Metric | Target |
|---|---|---|
| Purchase likelihood | AUC-ROC | ≥ 0.75 |
| Response probability | AUC-ROC | ≥ 0.70 |
| Best contact time | Top-1 accuracy vs. actual connects | ≥ 40% (vs. ~14% random across 7 buckets) |
| Business impact | Conversion rate uplift, agent time-to-first-contact | Tracked via A/B holdout (score-sorted queue vs. FIFO) |
