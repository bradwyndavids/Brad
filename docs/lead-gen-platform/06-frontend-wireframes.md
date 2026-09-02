# 6. Frontend Dashboard Wireframes

Web-based SaaS frontend (React + Next.js), responsive, role-aware navigation
(menu items rendered per RBAC role from [04-roles-permissions.md](./04-roles-permissions.md)).

## 6.1 Global Layout

```
┌────────────────────────────────────────────────────────────────────┐
│ LOGO   Leads  Contacts  Segments  Campaigns  Call Centre  Reports   │  <- top nav (role-filtered)
│                                              [🔔] [AI ✨] [Avatar▾] │
├────────────────────────────────────────────────────────────────────┤
│                                                                      │
│                         < page content >                            │
│                                                                      │
└────────────────────────────────────────────────────────────────────┘
```

## 6.2 Executive / Reporting Dashboard (Marketing Manager, Read-Only)

```
┌────────────────────────────────────────────────────────────────────┐
│  Period: [Daily ▾ Weekly Monthly]      Campaign: [All ▾]  Export ⬇  │
├───────────────┬───────────────┬───────────────┬────────────────────┤
│ Leads Gen'd    │ Cost/Lead     │ Conversion %  │ Revenue             │
│   1,284        │  R 42.30      │   18.6%       │  R 612,400          │
│  ▲ 12% wow     │  ▼ 4% wow     │  ▲ 1.2pt      │  ▲ 9% wow            │
├───────────────┴───────────────┴───────────────┴────────────────────┤
│  Leads by Source (bar)         │  Funnel Stage Breakdown (funnel)   │
│  ▇▇▇▇▇▇ Facebook               │  New ▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇▇              │
│  ▇▇▇▇ Google Ads               │  Nurturing ▇▇▇▇▇▇▇▇▇▇              │
│  ▇▇▇ Website                   │  Sales Ready ▇▇▇▇▇                 │
│  ▇▇ LinkedIn                   │  Customer ▇▇▇                      │
│  ▇ WhatsApp / Referral         │                                    │
├─────────────────────────────────┴────────────────────────────────────┤
│  Campaign ROI Table                                                  │
│  Campaign          Spend    Leads   CPL     Conversions   ROI        │
│  Spring Promo      R25,000  620     R40.32  98             3.4x      │
│  Fibre Q3 Push      R18,500  410     R45.12  55             2.1x      │
├────────────────────────────────────────────────────────────────────┤
│  Agent Performance Leaderboard (table, sortable)                    │
└────────────────────────────────────────────────────────────────────┘
```

## 6.3 Lead / Contact List (CRM)

```
┌────────────────────────────────────────────────────────────────────┐
│ Search [___________] Filters: Industry▾ Location▾ Stage▾ Score▾  + │
├───┬───────────────┬───────────┬──────────┬─────────┬───────────────┤
│☐  │ Name          │ Source    │ Stage    │ Score   │ Assigned Agent│
├───┼───────────────┼───────────┼──────────┼─────────┼───────────────┤
│☐  │ Thandiwe Nkosi│ Facebook  │ Qualified│ 🟢 86   │ K. Mokoena    │
│☐  │ Sipho Dube    │ Website   │ New      │ 🟡 54   │ Unassigned    │
│☐  │ Anna Botha    │ Google Ads│ Nurturing│ 🟢 91   │ L. van Wyk    │
├───┴───────────────┴───────────┴──────────┴─────────┴───────────────┤
│ Bulk actions: Add to Segment ▾ | Assign Agent ▾ | Enrol in Journey │
└────────────────────────────────────────────────────────────────────┘
```

## 6.4 Contact 360° Profile

```
┌────────────────────────────────────────────────────────────────────┐
│ Thandiwe Nkosi          Stage: [Qualified ▾]    Score: 🟢 86        │
│ thandiwe@example.com · +27 82 123 4567 · Fibre Bundle · JHB         │
├───────────────┬──────────────────────────────────────────────────┤
│ AI Insight ✨  │ "Best time to call: 17:00–19:00. High purchase   │
│                │  likelihood (78%). Suggested: call today, ref    │
│                │  fibre upgrade promo."          [Call Now]       │
├───────────────┴──────────────────────────────────────────────────┤
│ Tabs: [Timeline] [Communications] [Calls] [Notes] [Consent]        │
│                                                                    │
│ Timeline (unified):                                                │
│  • 2026-09-01 14:02  Opened "Welcome to FastNet" email             │
│  • 2026-08-30 09:11  Submitted Facebook Lead Ad form                │
│  • 2026-08-30 09:12  AI Score computed: 86                          │
│  • 2026-08-29        WhatsApp opt-in confirmed                      │
├────────────────────────────────────────────────────────────────────┤
│ [+ Add Note]     [Log Call]  [Send Email]  [Queue SMS/WhatsApp ▾]  │
└────────────────────────────────────────────────────────────────────┘
```

## 6.5 Segment Builder

```
┌────────────────────────────────────────────────────────────────────┐
│ Segment Name: [Q3 Fibre Prospects - JHB]                            │
│ Match: (●) ALL  ( ) ANY of the following                            │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Industry        is        Telecoms              [x]          │  │
│  │ Location        is        Johannesburg           [x]          │  │
│  │ Product Interest is       Fibre Bundle            [x]          │  │
│  │ Funnel Stage    is        Nurturing or New        [x]          │  │
│  │ + Add condition                                                │  │
│  └──────────────────────────────────────────────────────────────┘  │
│  Live preview: 1,042 matching contacts        [Save Segment]        │
└────────────────────────────────────────────────────────────────────┘
```

## 6.6 Journey Builder (Marketing Automation)

```
┌────────────────────────────────────────────────────────────────────┐
│  Journey: Welcome Series          Trigger: New Lead → Segment X     │
│                                                                      │
│   [Trigger: New Lead]                                                │
│         │                                                            │
│   [Send: Welcome Email] ──▶ [Wait: 1 day] ──▶ [Condition: Opened?]  │
│                                                     │yes    │no      │
│                                     [Queue: SMS Offer] [Queue: WA]   │
│                                     (CSV export, manual send)        │
│                                                     │              │
│                                          [Wait: 3 days]              │
│                                                     │              │
│                                    [Condition: Still Not Contacted?] │
│                                                     │yes             │
│                                          [Assign to Agent Queue]     │
│                                                                      │
│   Drag-and-drop step palette: Send Email | Queue SMS (CSV) |        │
│   Queue WhatsApp (CSV) | Wait | Condition | Update Field |          │
│   Assign Agent | End                                                │
│                                                                      │
│   ℹ Queue steps add the contact + rendered message to the Manual    │
│     Outreach Queue (see §6.7) — nothing sends automatically.        │
└────────────────────────────────────────────────────────────────────┘
```

## 6.7 Manual Outreach Queue (Marketing Manager / Call Centre Manager)

```
┌────────────────────────────────────────────────────────────────────┐
│ Channel: [WhatsApp ▾]     Pending: 214 contacts     Last export: —  │
├────────────────────────────────────────────────────────────────────┤
│ ☐  Contact          Phone            Message (preview)      Source │
│ ☐  Thandiwe Nkosi   +27 82 123 4567  "Hi Thandiwe, just..." Journey│
│ ☐  Sipho Dube       +27 71 555 0192  "Following up on..."   Agent  │
│ ☐  Anna Botha       +27 83 222 8841  "Reminder: your..."    Journey│
├────────────────────────────────────────────────────────────────────┤
│ [Select All]                              [Export CSV ⬇] (214 rows)│
├────────────────────────────────────────────────────────────────────┤
│ ℹ After exporting, send these manually via the WhatsApp Business    │
│   App. When done, upload the results below to close the loop.       │
├────────────────────────────────────────────────────────────────────┤
│ Upload send-status CSV:  [Choose file...]  [Upload & Apply]         │
│ Last upload: 2026-09-01 16:40 by K. Mokoena — 198 sent, 3 failed,   │
│ 13 no-status (still pending)                                        │
└────────────────────────────────────────────────────────────────────┘
```

New leads compiled from WhatsApp conversations use the same pattern in
reverse — a **"Import Leads"** screen (Leads list → `[Import CSV ▾]`) accepts
a CSV, runs it through validation/dedupe/scoring like any other source, and
shows a per-row success/error summary (`LeadImportBatch`, see
[02-database-schema.md](./02-database-schema.md) §2.2).

## 6.8 Call Centre Agent Dashboard

```
┌────────────────────────────────────────────────────────────────────┐
│  Agent: K. Mokoena       Today: 14 calls | 5 connected | 2 won      │
├────────────────────────────────────────────────────────────────────┤
│  My Call Queue (AI-prioritised)                                     │
│  🟢 86  Thandiwe Nkosi    Best time: 17:00-19:00     [Call] [Skip]  │
│  🟢 82  Anna Botha        Best time: now              [Call] [Skip]  │
│  🟡 61  Sipho Dube        Callback requested 10:00     [Call] [Skip]  │
├────────────────────────────────────────────────────────────────────┤
│  Active Call Panel (on Call click)                                  │
│  Contact card + AI talking points + Outcome buttons:                │
│  [Connected] [No Answer] [Voicemail] [Not Interested] [Converted]   │
│  Notes: [____________________]   Schedule callback: [date/time]     │
└────────────────────────────────────────────────────────────────────┘
```

## 6.9 Call Centre Manager Dashboard

```
┌────────────────────────────────────────────────────────────────────┐
│ Team Overview      Leads in queue: 340   Unassigned: 12             │
├───────────────┬───────────────┬───────────────┬────────────────────┤
│ Agent         │ Assigned      │ Connected %   │ Conversion %        │
│ K. Mokoena    │ 48            │ 42%           │ 18%                 │
│ L. van Wyk    │ 51            │ 38%           │ 15%                 │
├───────────────┴───────────────┴───────────────┴────────────────────┤
│ Assignment Rules: [Round Robin ▾] [Skill-Based] [Score-Weighted]    │
│ [Rebalance Now]                                                     │
└────────────────────────────────────────────────────────────────────┘
```

## 6.10 Design System Notes

- Component library: shared design tokens (colour, spacing, type) across all
  dashboards; charts via a consistent data-viz component set.
- Accessibility: WCAG 2.1 AA target — colour is never the sole signal (score
  badges pair colour with a number; status uses icon + text).
- Responsive breakpoints: agent call panel and mobile-first for agents who may
  work from tablets; manager/exec dashboards optimise for desktop widescreen.
