# 7. Marketing Automation Workflows

All journeys are built on the `Journey` / `JourneyStep` model from
[02-database-schema.md](./02-database-schema.md) and executed by **Azure Durable
Functions** (stateful orchestration handles waits, retries, and branching reliably
at scale).

## 7.1 Trigger Types

| Trigger | Example |
|---|---|
| `NewLead` | Lead promoted to Contact within a target segment |
| `FunnelStageChange` | Contact moves from `New` → `Nurturing`, or `SalesReady` → `Lost` |
| `Inactivity` | No engagement in N days (re-engagement journeys) |
| `DateBased` | Anniversary, renewal date, birthday (age-band campaigns) |
| `BehaviourEvent` | Started but didn't submit a form, viewed pricing page, clicked but didn't book a call ("abandoned enquiry") |
| `ManualEnrol` | Marketer manually adds a segment to a journey |

## 7.2 Welcome Campaign

```mermaid
flowchart TD
    A["Trigger: New Lead promoted"] --> B["Send: Welcome Email\n(personalised, product interest)"]
    B --> C["Wait 1 day"]
    C --> D{"Opened email?"}
    D -- Yes --> E["Send: WhatsApp intro message\n(Meta-approved template)"]
    D -- No --> F["Send: SMS nudge"]
    E --> G["Wait 2 days"]
    F --> G
    G --> H{"Engaged (opened/clicked/replied)?"}
    H -- Yes --> I["Update FunnelStage = Nurturing\nScore recalculated"]
    H -- No --> J["Enrol in Re-engagement journey (7.5)"]
    I --> K["Assign to Agent Queue\n(priority = AI score)"]
```

## 7.3 Follow-Up Campaign (post first agent contact, no conversion yet)

```mermaid
flowchart TD
    A["Trigger: CallLog outcome = NoAnswer/NotReadyYet"] --> B["Wait 1 day"]
    B --> C["Send: Follow-up Email\n(address objection / more info)"]
    C --> D["Wait 2 days"]
    D --> E{"Replied or clicked CTA?"}
    E -- Yes --> F["Notify assigned Agent\n+ Schedule callback"]
    E -- No --> G["Send: WhatsApp follow-up"]
    G --> H["Wait 3 days"]
    H --> I{"Engaged?"}
    I -- Yes --> F
    I -- No --> J["Move to long-term Nurture cadence\n(bi-weekly, low-touch)"]
```

## 7.4 Abandoned Enquiry Campaign

```mermaid
flowchart TD
    A["Trigger: Form started / pricing page viewed,\nno submission within 30 min"] --> B["Send: 'Still interested?' Email\n+ 1-click resume form link"]
    B --> C["Wait 4 hours"]
    C --> D{"Resumed/completed form?"}
    D -- Yes --> E["Promote to Lead → normal pipeline"]
    D -- No --> F["Send: SMS reminder w/ incentive"]
    F --> G["Wait 1 day"]
    G --> H{"Converted?"}
    H -- Yes --> E
    H -- No --> I["Send: WhatsApp last-touch message"]
    I --> J["End journey; tag Cold\nEligible for future win-back campaign"]
```

## 7.5 Re-engagement / Win-Back Campaign

```mermaid
flowchart TD
    A["Trigger: Inactivity > 30 days\nFunnelStage still Nurturing"] --> B["Send: 'We miss you' email\nwith updated offer"]
    B --> C["Wait 3 days"]
    C --> D{"Engaged?"}
    D -- Yes --> E["Re-enter main Nurture journey"]
    D -- No --> F["Send: WhatsApp win-back (if opted in)"]
    F --> G["Wait 5 days"]
    G --> H{"Engaged?"}
    H -- Yes --> E
    H -- No --> I["Mark FunnelStage = Lost (dormant)\nSuppress further sends 90 days"]
```

## 7.6 Behavioural Triggers (SMS/WhatsApp) — Requirement 5

| Behaviour | Automated Trigger |
|---|---|
| Lead score crosses "hot" threshold (≥ 80) | Immediate WhatsApp/SMS alert queued for next available agent + priority call-list update |
| No response to 2 consecutive emails | Auto-switch next touch to SMS/WhatsApp (channel-preference fallback) |
| WhatsApp message read but not replied within 24h | Send a lighter-touch follow-up template (respecting Meta's 24-hour session-window rule — outside the window, only pre-approved template messages are sent) |
| Call outcome = "Callback Requested" | SMS confirmation of scheduled callback slot sent automatically |
| Consent withdrawn on any channel | Immediately suppress all future sends on that channel across every active journey (hard stop enforced at the automation-engine level, not per-journey) |

## 7.7 Personalisation & Governance

- Merge fields (`{{firstName}}`, `{{productInterest}}`, `{{agentName}}`) resolved
  at send time from the `Contact` record.
- AI Assistant (see [05-ai-model-design.md](./05-ai-model-design.md)) can draft
  email body variants per segment; a human marketer approves before a template
  goes live in a journey.
- Every journey step writes a `CommunicationLog` row — this is both the engagement
  data source for scoring/reporting and the audit trail for compliance.
- **Frequency capping**: engine enforces a max-touches-per-contact-per-week rule
  (configurable) across all concurrently running journeys to prevent over-messaging.
- **Send-time optimisation**: where AI best-contact-time is available, non-urgent
  journey sends are scheduled into that window rather than immediately.
