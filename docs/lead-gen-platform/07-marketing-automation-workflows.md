# 7. Marketing Automation Workflows

All journeys are built on the `Journey` / `JourneyStep` model from
[02-database-schema.md](./02-database-schema.md) and executed by **Azure Durable
Functions** (stateful orchestration handles waits, retries, and branching reliably
at scale).

> **Channel note**: Email sends automatically via SendGrid. **SMS and WhatsApp
> steps do not send automatically** — there is no live API integration for
> either (see [01-architecture.md](./01-architecture.md) §1.4). A "Send
> WhatsApp"/"Send SMS" step in a journey actually **queues** the contact and
> rendered message for a marketer to export as a CSV and send by hand; the
> flowcharts below use "Queue:" to make that explicit. The full round-trip is
> described in §7.8.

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
    D -- Yes --> E["Queue: WhatsApp intro message\nfor manual send (CSV export)"]
    D -- No --> F["Queue: SMS nudge\nfor manual send (CSV export)"]
    E --> G["Wait 2 days"]
    F --> G
    G --> H{"Engaged? (opened/clicked, or\nmanually-reported WhatsApp/SMS status)"}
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
    E -- No --> G["Queue: WhatsApp follow-up\nfor manual send (CSV export)"]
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
    D -- No --> F["Queue: SMS reminder w/ incentive\nfor manual send (CSV export)"]
    F --> G["Wait 1 day"]
    G --> H{"Converted?"}
    H -- Yes --> E
    H -- No --> I["Queue: WhatsApp last-touch message\nfor manual send (CSV export)"]
    I --> J["End journey; tag Cold\nEligible for future win-back campaign"]
```

## 7.5 Re-engagement / Win-Back Campaign

```mermaid
flowchart TD
    A["Trigger: Inactivity > 30 days\nFunnelStage still Nurturing"] --> B["Send: 'We miss you' email\nwith updated offer"]
    B --> C["Wait 3 days"]
    C --> D{"Engaged?"}
    D -- Yes --> E["Re-enter main Nurture journey"]
    D -- No --> F["Queue: WhatsApp win-back (if opted in)\nfor manual send (CSV export)"]
    F --> G["Wait 5 days"]
    G --> H{"Engaged?"}
    H -- Yes --> E
    H -- No --> I["Mark FunnelStage = Lost (dormant)\nSuppress further sends 90 days"]
```

## 7.6 Behavioural Triggers (SMS/WhatsApp) — Requirement 5

All triggers below **queue** a contact into the manual outreach export
(§7.8) — none send automatically. "Immediate" means immediately queued and
surfaced as priority in the next export/call list, not immediately delivered
to the contact; actual delivery timing now depends on how often the marketer
runs an export and sends it.

| Behaviour | Trigger |
|---|---|
| Lead score crosses "hot" threshold (≥ 80) | Contact flagged priority and added to the next WhatsApp/SMS manual-outreach export, plus an immediate priority-call-list update (the call centre channel *is* still real-time — see [09-roadmap.md](./09-roadmap.md) Phase 1) |
| No response to 2 consecutive emails | Next touch queued to the SMS/WhatsApp export instead of email (channel-preference fallback) |
| WhatsApp message reported read-but-not-replied (from a send-status CSV) | A lighter-touch follow-up is queued for the next export. Meta's 24-hour session/template rule is a property of the underlying WhatsApp Business App conversation, not of this platform's CSV loop — it still applies to whoever sends the message |
| Call outcome = "Callback Requested" | SMS confirmation of the scheduled callback slot queued for the next export (or the agent can send it immediately via their own SMS tool for time-sensitive callbacks) |
| Consent withdrawn on any channel | Immediately suppress all future **queuing** for that contact/channel across every active journey (hard stop enforced at the automation-engine level, not per-journey) — a withdrawn contact is excluded from every future export regardless of what's already mid-journey |

## 7.7 Personalisation & Governance

- Merge fields (`{{firstName}}`, `{{productInterest}}`, `{{agentName}}`) resolved
  at render time from the `Contact` record — for email at send time; for
  SMS/WhatsApp at the point the message is queued (rendered content is stored
  on the `CommunicationLog` row so it's exactly what ends up in the export CSV).
- AI Assistant (see [05-ai-model-design.md](./05-ai-model-design.md)) can draft
  email body and SMS/WhatsApp variants per segment; a human marketer approves
  before a template goes live in a journey, and for SMS/WhatsApp a human also
  sends the final message manually.
- Every journey step writes a `CommunicationLog` row — for email this is set
  as `Sent` once SendGrid confirms; for SMS/WhatsApp it starts as
  `PendingManualSend`, moves to `Exported` when included in a CSV, then to
  `Sent`/`Delivered`/`Failed`/`Replied` once the marketer uploads a
  send-status CSV (§7.8). This is both the engagement data source for
  scoring/reporting and the audit trail for compliance.
- **Frequency capping**: engine enforces a max-touches-per-contact-per-week rule
  (configurable) across all concurrently running journeys to prevent
  over-messaging — applied at queue time, so a contact isn't queued twice for
  the same channel within the cap even if two journeys would otherwise both
  queue them.
- **Send-time optimisation**: where AI best-contact-time is available, it's
  shown alongside each row in the manual outreach export as guidance for when
  the marketer should actually send it — the platform can't enforce timing on
  a manual channel the way it can schedule an automated email.

## 7.8 Manual SMS/WhatsApp Round-Trip (CSV Export/Import)

Since there is no live SMS/WhatsApp send API (see
[01-architecture.md](./01-architecture.md) §1.4), every SMS/WhatsApp touch —
whether from a journey step or an agent's ad hoc message — follows the same
loop:

```mermaid
flowchart TD
    A["Journey step or agent action\nqueues a contact for SMS/WhatsApp"] --> B["CommunicationLog row created\nStatus = PendingManualSend\nRenderedBody = personalised message"]
    B --> C["Marketer opens Manual Outreach Queue\n(see 06-frontend-wireframes.md §6.7)"]
    C --> D["Marketer clicks Export CSV"]
    D --> E["MessageExportBatch created\nStatus -> Exported on all included rows"]
    E --> F["Marketer downloads CSV:\ncontact, phone, channel, rendered message"]
    F --> G["Marketer sends manually via\nWhatsApp Business App / SMS tool"]
    G --> H["Marketer records outcomes\n(sent/delivered/failed/replied) in a status CSV"]
    H --> I["Marketer uploads status CSV via\nPOST /v1/imports/message-status"]
    I --> J["Matching CommunicationLog rows updated\nStatus, SentAtUtc set"]
    J --> K["Feeds AI scoring (engagement signal)\nand reporting (campaign performance)"]
```

**Operational implications worth calling out explicitly:**

- **Latency**: delivery/reply data is only as fresh as the last status-CSV
  upload — this is not real-time like email. Journeys with a "wait for
  engagement" condition after a WhatsApp/SMS step (see §7.2–§7.5) should
  assume this lag when setting wait durations.
- **Volume ceiling**: this process doesn't scale the way an API integration
  would — a marketer manually sending hundreds of WhatsApp messages a day
  through the consumer WhatsApp Business App risks tripping Meta's own
  anti-spam/broadcast detection (see
  [11-compliance-security.md](./11-compliance-security.md) §11.4). Treat this
  as an MVP-appropriate process for moderate volume, not a permanent
  substitute for an API integration if WhatsApp/SMS volume grows significantly.
- **Consent still gates every row**: a contact who has withdrawn WhatsApp/SMS
  consent is never added to the export in the first place (§7.6) — the
  manual process doesn't relax the consent requirement.
