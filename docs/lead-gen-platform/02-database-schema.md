# 2. Database Schema

Target: **Azure SQL Database** (system of record, relational integrity for CRM/pipeline)
with **Cosmos DB** for high-volume, append-only engagement events (email opens/clicks,
web activity) that don't need relational joins. SMS and WhatsApp are handled through a
manual CSV export/import loop rather than a live API (see
[01-architecture.md](./01-architecture.md) §1.4 and
[07-marketing-automation-workflows.md](./07-marketing-automation-workflows.md) §7.8) —
`LeadImportBatch` and `MessageExportBatch` below exist to support that loop.

## 2.1 Entity-Relationship Diagram (core CRM/marketing schema)

```mermaid
erDiagram
    TENANT ||--o{ USER_ACCOUNT : has
    TENANT ||--o{ LEAD : owns
    USER_ACCOUNT ||--o{ AGENT_PROFILE : "is"
    ROLE ||--o{ USER_ROLE : grants
    USER_ACCOUNT ||--o{ USER_ROLE : has

    LEAD ||--o| CONTACT : "promotes to"
    LEAD }o--|| LEAD_SOURCE : "captured from"
    LEAD ||--o{ LEAD_SCORE : "scored by"
    LEAD ||--o{ CONSENT_RECORD : "gives"
    LEAD ||--o{ DEDUPE_MATCH : "matched via"
    LEAD_IMPORT_BATCH ||--o{ LEAD : "bulk-imports"
    USER_ACCOUNT ||--o{ LEAD_IMPORT_BATCH : uploads

    MESSAGE_EXPORT_BATCH ||--o{ COMMUNICATION_LOG : "batches for manual send"

    CONTACT }o--o| COMPANY : "works at"
    CONTACT ||--o{ PIPELINE_ENTRY : "progresses through"
    CONTACT ||--o{ COMMUNICATION_LOG : "communicated via"
    CONTACT ||--o{ CALL_LOG : "called via"
    CONTACT ||--o{ NOTE : "annotated by"
    CONTACT ||--o{ AGENT_ASSIGNMENT : "assigned to"
    CONTACT }o--o{ SEGMENT : "member of"
    CONTACT ||--o{ LEAD_SCORE : "scored by"
    CONTACT ||--o{ CONSENT_RECORD : "gives"
    CONTACT ||--o{ DEDUPE_MATCH : "matched to"

    PIPELINE_STAGE ||--o{ PIPELINE_ENTRY : defines

    CAMPAIGN ||--o{ CAMPAIGN_SEGMENT : targets
    SEGMENT ||--o{ CAMPAIGN_SEGMENT : "targeted by"
    CAMPAIGN ||--o{ JOURNEY : contains
    JOURNEY ||--o{ JOURNEY_STEP : "made of"
    JOURNEY_STEP ||--o{ COMMUNICATION_LOG : produces

    AGENT_PROFILE ||--o{ AGENT_ASSIGNMENT : receives
    AGENT_PROFILE ||--o{ CALL_LOG : logs

    CONTACT ||--o{ AUDIT_LOG : "audited"
    USER_ACCOUNT ||--o{ AUDIT_LOG : performs
```

## 2.2 SQL DDL (Azure SQL Database)

```sql
-- =========================================================
-- Multi-tenant & Identity
-- =========================================================
CREATE TABLE Tenant (
    TenantId            UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    Name                NVARCHAR(200) NOT NULL,
    DataResidency        NVARCHAR(20) NOT NULL DEFAULT 'ZA', -- ZA / EU
    CreatedAtUtc        DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE UserAccount (
    UserId              UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    TenantId             UNIQUEIDENTIFIER NOT NULL REFERENCES Tenant(TenantId),
    AadB2CObjectId       NVARCHAR(100) NOT NULL UNIQUE, -- Azure AD B2C identity
    Email                NVARCHAR(256) NOT NULL,
    FullName             NVARCHAR(200) NOT NULL,
    IsActive             BIT NOT NULL DEFAULT 1,
    CreatedAtUtc         DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE Role (
    RoleId               INT IDENTITY PRIMARY KEY,
    Name                 NVARCHAR(50) NOT NULL UNIQUE -- Admin, Marketer, CallCentreManager, Agent, ReadOnly
);

CREATE TABLE UserRole (
    UserId               UNIQUEIDENTIFIER NOT NULL REFERENCES UserAccount(UserId),
    RoleId               INT NOT NULL REFERENCES Role(RoleId),
    PRIMARY KEY (UserId, RoleId)
);

-- =========================================================
-- CRM core (defined before Lead capture: Lead/ConsentRecord
-- reference Contact, so Contact must exist first)
-- =========================================================
CREATE TABLE Company (
    CompanyId            UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    TenantId             UNIQUEIDENTIFIER NOT NULL REFERENCES Tenant(TenantId),
    Name                 NVARCHAR(200) NOT NULL,
    Industry             NVARCHAR(100) NULL,
    Location             NVARCHAR(200) NULL
);

CREATE TABLE Contact (
    ContactId            UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    TenantId             UNIQUEIDENTIFIER NOT NULL REFERENCES Tenant(TenantId),
    CompanyId            UNIQUEIDENTIFIER NULL REFERENCES Company(CompanyId),
    FirstName            NVARCHAR(100) NOT NULL,
    LastName             NVARCHAR(100) NOT NULL,
    Email                NVARCHAR(256) NULL,
    Phone                NVARCHAR(30) NULL,
    DateOfBirth          DATE NULL,           -- used to derive AgeGroup
    Location             NVARCHAR(200) NULL,
    Industry             NVARCHAR(100) NULL,
    ProductInterest      NVARCHAR(100) NULL,
    FunnelStage          NVARCHAR(30) NOT NULL DEFAULT 'New', -- New, Nurturing, SalesReady, Customer, Lost
    CreatedAtUtc         DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAtUtc         DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    INDEX IX_Contact_Email (Email),
    INDEX IX_Contact_Phone (Phone)
);

CREATE TABLE PipelineStage (
    PipelineStageId      INT IDENTITY PRIMARY KEY,
    Name                 NVARCHAR(50) NOT NULL, -- New, Contacted, Qualified, Proposal, Won, Lost
    SortOrder            INT NOT NULL
);

CREATE TABLE PipelineEntry (
    PipelineEntryId      UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    ContactId            UNIQUEIDENTIFIER NOT NULL REFERENCES Contact(ContactId),
    PipelineStageId      INT NOT NULL REFERENCES PipelineStage(PipelineStageId),
    EnteredAtUtc         DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    ExitedAtUtc          DATETIME2 NULL,
    ChangedByUserId       UNIQUEIDENTIFIER NULL REFERENCES UserAccount(UserId)
);

CREATE TABLE Note (
    NoteId                UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    ContactId             UNIQUEIDENTIFIER NOT NULL REFERENCES Contact(ContactId),
    AuthorUserId          UNIQUEIDENTIFIER NOT NULL REFERENCES UserAccount(UserId),
    Body                  NVARCHAR(MAX) NOT NULL,
    CreatedAtUtc          DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

-- =========================================================
-- Lead capture
-- =========================================================
CREATE TABLE LeadSource (
    LeadSourceId         INT IDENTITY PRIMARY KEY,
    Channel              NVARCHAR(30) NOT NULL, -- Facebook, GoogleAds, Website, LinkedIn, WhatsApp (manual CSV import), Referral
    CampaignRef          NVARCHAR(200) NULL,     -- external campaign/ad/form id
    UtmSource            NVARCHAR(100) NULL,
    UtmMedium            NVARCHAR(100) NULL,
    UtmCampaign          NVARCHAR(100) NULL
);

CREATE TABLE LeadImportBatch ( -- one row per CSV upload (e.g. WhatsApp-sourced conversations, referral lists)
    LeadImportBatchId    UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    TenantId              UNIQUEIDENTIFIER NOT NULL REFERENCES Tenant(TenantId),
    LeadSourceId          INT NOT NULL REFERENCES LeadSource(LeadSourceId),
    UploadedByUserId       UNIQUEIDENTIFIER NOT NULL REFERENCES UserAccount(UserId),
    FileName               NVARCHAR(300) NOT NULL,
    RowCount               INT NOT NULL DEFAULT 0,
    SuccessCount            INT NOT NULL DEFAULT 0,
    ErrorCount              INT NOT NULL DEFAULT 0,
    ErrorDetailJson         NVARCHAR(MAX) NULL, -- per-row validation errors for the marketer to fix and re-upload
    UploadedAtUtc            DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE Lead (
    LeadId               UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    TenantId             UNIQUEIDENTIFIER NOT NULL REFERENCES Tenant(TenantId),
    LeadSourceId         INT NOT NULL REFERENCES LeadSource(LeadSourceId),
    LeadImportBatchId    UNIQUEIDENTIFIER NULL REFERENCES LeadImportBatch(LeadImportBatchId), -- set for CSV-imported leads (e.g. WhatsApp); null for webhook/form-captured leads
    FirstName            NVARCHAR(100) NULL,
    LastName             NVARCHAR(100) NULL,
    Email                NVARCHAR(256) NULL,
    EmailIsValid         BIT NULL,
    Phone                NVARCHAR(30) NULL,
    PhoneIsValid         BIT NULL,
    RawPayloadJson       NVARCHAR(MAX) NULL, -- original payload for audit/replay
    Status               NVARCHAR(20) NOT NULL DEFAULT 'New', -- New, Duplicate, Validated, Promoted, Rejected
    ContactId            UNIQUEIDENTIFIER NULL REFERENCES Contact(ContactId), -- set once promoted
    CreatedAtUtc         DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    INDEX IX_Lead_Email (Email),
    INDEX IX_Lead_Phone (Phone),
    INDEX IX_Lead_Tenant_Status (TenantId, Status)
);

CREATE TABLE DedupeMatch (
    DedupeMatchId        UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    LeadId               UNIQUEIDENTIFIER NOT NULL REFERENCES Lead(LeadId),
    MatchedContactId     UNIQUEIDENTIFIER NOT NULL REFERENCES Contact(ContactId),
    MatchScore           DECIMAL(5,4) NOT NULL, -- fuzzy match confidence 0-1
    MatchStrategy        NVARCHAR(30) NOT NULL, -- ExactEmail, ExactPhone, FuzzyName+Phone
    ResolvedAsMerge      BIT NOT NULL DEFAULT 0,
    CreatedAtUtc         DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE ConsentRecord (
    ConsentId            UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    LeadId               UNIQUEIDENTIFIER NULL REFERENCES Lead(LeadId),
    ContactId            UNIQUEIDENTIFIER NULL REFERENCES Contact(ContactId),
    ConsentType          NVARCHAR(30) NOT NULL, -- Marketing_Email, Marketing_SMS, Marketing_WhatsApp, DataProcessing
    ConsentGiven          BIT NOT NULL,
    Source                NVARCHAR(50) NOT NULL, -- form field, WhatsApp opt-in, verbal (call, logged by agent)
    LawfulBasis           NVARCHAR(50) NOT NULL, -- POPIA/GDPR: Consent, LegitimateInterest, Contract
    CapturedAtUtc         DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    WithdrawnAtUtc        DATETIME2 NULL
);

-- =========================================================
-- Segmentation
-- =========================================================
CREATE TABLE Segment (
    SegmentId             UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    TenantId              UNIQUEIDENTIFIER NOT NULL REFERENCES Tenant(TenantId),
    Name                  NVARCHAR(200) NOT NULL,
    IsDynamic             BIT NOT NULL DEFAULT 1,
    FilterJson            NVARCHAR(MAX) NOT NULL, -- serialized rule tree (industry=X AND funnelStage=Y ...)
    CreatedAtUtc          DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE SegmentMembership ( -- materialised cache of dynamic segment evaluation
    SegmentId              UNIQUEIDENTIFIER NOT NULL REFERENCES Segment(SegmentId),
    ContactId               UNIQUEIDENTIFIER NOT NULL REFERENCES Contact(ContactId),
    EvaluatedAtUtc          DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    PRIMARY KEY (SegmentId, ContactId)
);

-- =========================================================
-- Marketing automation
-- =========================================================
CREATE TABLE Campaign (
    CampaignId              UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    TenantId                UNIQUEIDENTIFIER NOT NULL REFERENCES Tenant(TenantId),
    Name                    NVARCHAR(200) NOT NULL,
    Channel                 NVARCHAR(30) NOT NULL, -- Email, SMS, WhatsApp, Multi
    Status                  NVARCHAR(20) NOT NULL DEFAULT 'Draft', -- Draft, Active, Paused, Completed
    Budget                  DECIMAL(12,2) NULL,
    StartDate               DATE NULL,
    EndDate                 DATE NULL,
    CreatedAtUtc            DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE CampaignSegment (
    CampaignId               UNIQUEIDENTIFIER NOT NULL REFERENCES Campaign(CampaignId),
    SegmentId                UNIQUEIDENTIFIER NOT NULL REFERENCES Segment(SegmentId),
    PRIMARY KEY (CampaignId, SegmentId)
);

CREATE TABLE Journey ( -- e.g. "Welcome Series", "Abandoned Enquiry"
    JourneyId                 UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    CampaignId                UNIQUEIDENTIFIER NOT NULL REFERENCES Campaign(CampaignId),
    Name                      NVARCHAR(200) NOT NULL,
    TriggerType                NVARCHAR(30) NOT NULL, -- NewLead, FunnelStageChange, Inactivity, DateBased, ManualEnrol
    TriggerConfigJson          NVARCHAR(MAX) NULL
);

CREATE TABLE MessageTemplate (
    TemplateId                    UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    TenantId                      UNIQUEIDENTIFIER NOT NULL REFERENCES Tenant(TenantId),
    Channel                       NVARCHAR(20) NOT NULL, -- Email, SMS, WhatsApp
    Name                          NVARCHAR(200) NOT NULL,
    Subject                       NVARCHAR(300) NULL,     -- email only
    BodyTemplate                  NVARCHAR(MAX) NOT NULL, -- supports {{firstName}} etc. merge fields
    WhatsAppTemplateName           NVARCHAR(200) NULL,     -- Meta-approved template name, if WhatsApp
    IsAiGenerated                  BIT NOT NULL DEFAULT 0
);

CREATE TABLE JourneyStep (
    JourneyStepId               UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    JourneyId                   UNIQUEIDENTIFIER NOT NULL REFERENCES Journey(JourneyId),
    StepOrder                   INT NOT NULL,
    ChannelType                 NVARCHAR(20) NOT NULL, -- Email, SMS, WhatsApp, WaitDelay, Condition
    DelayMinutes                INT NOT NULL DEFAULT 0,
    TemplateId                  UNIQUEIDENTIFIER NULL REFERENCES MessageTemplate(TemplateId),
    ConditionJson                NVARCHAR(MAX) NULL -- branch condition (e.g. skip if already engaged)
);

CREATE TABLE MessageExportBatch ( -- one row per CSV export of contacts queued for manual SMS/WhatsApp send
    MessageExportBatchId    UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    TenantId                 UNIQUEIDENTIFIER NOT NULL REFERENCES Tenant(TenantId),
    Channel                  NVARCHAR(20) NOT NULL, -- SMS, WhatsApp
    RequestedByUserId         UNIQUEIDENTIFIER NULL REFERENCES UserAccount(UserId), -- null when queued automatically by a journey step
    RowCount                  INT NOT NULL DEFAULT 0,
    ExportedAtUtc              DATETIME2 NULL, -- set when the CSV is downloaded
    StatusImportedAtUtc        DATETIME2 NULL, -- set when the send-status CSV is uploaded back
    CreatedAtUtc               DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE CommunicationLog (
    CommunicationId                UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    ContactId                      UNIQUEIDENTIFIER NOT NULL REFERENCES Contact(ContactId),
    JourneyStepId                  UNIQUEIDENTIFIER NULL REFERENCES JourneyStep(JourneyStepId),
    Channel                        NVARCHAR(20) NOT NULL, -- Email, SMS, WhatsApp
    Direction                      NVARCHAR(10) NOT NULL, -- Outbound, Inbound
    TemplateId                     UNIQUEIDENTIFIER NULL REFERENCES MessageTemplate(TemplateId),
    RenderedBody                    NVARCHAR(MAX) NULL, -- merge-field-resolved text; required for SMS/WhatsApp CSV export rows
    MessageExportBatchId            UNIQUEIDENTIFIER NULL REFERENCES MessageExportBatch(MessageExportBatchId), -- set for SMS/WhatsApp rows queued for manual send; null for automated Email sends
    Status                         NVARCHAR(20) NOT NULL, -- Sent, Delivered, Opened, Clicked, Bounced, Failed, Replied, PendingManualSend, Exported
    SentAtUtc                      DATETIME2 NULL,
    DeliveredAtUtc                 DATETIME2 NULL,
    OpenedAtUtc                    DATETIME2 NULL,
    ClickedAtUtc                   DATETIME2 NULL,
    ProviderMessageId               NVARCHAR(200) NULL, -- null for manually-sent SMS/WhatsApp (no provider API); populated for Email via SendGrid
    INDEX IX_CommLog_Contact (ContactId),
    INDEX IX_CommLog_ExportBatch (MessageExportBatchId)
);

-- =========================================================
-- AI lead scoring
-- =========================================================
CREATE TABLE LeadScore (
    LeadScoreId                     UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    LeadId                          UNIQUEIDENTIFIER NULL REFERENCES Lead(LeadId),
    ContactId                       UNIQUEIDENTIFIER NULL REFERENCES Contact(ContactId),
    ModelVersion                    NVARCHAR(30) NOT NULL,
    PurchaseLikelihood               DECIMAL(5,4) NOT NULL, -- 0-1
    ResponseProbability              DECIMAL(5,4) NOT NULL, -- 0-1
    BestContactWindowStart            TIME NULL,
    BestContactWindowEnd              TIME NULL,
    QualityScore                     INT NOT NULL, -- 0-100 composite
    ScoredAtUtc                      DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

-- =========================================================
-- Call centre
-- =========================================================
CREATE TABLE AgentProfile (
    AgentProfileId                    UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    UserId                             UNIQUEIDENTIFIER NOT NULL REFERENCES UserAccount(UserId),
    TeamName                           NVARCHAR(100) NULL,
    MaxDailyLeadCapacity                INT NOT NULL DEFAULT 50,
    IsAvailable                         BIT NOT NULL DEFAULT 1
);

CREATE TABLE AgentAssignment (
    AgentAssignmentId                   UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    ContactId                           UNIQUEIDENTIFIER NOT NULL REFERENCES Contact(ContactId),
    AgentProfileId                      UNIQUEIDENTIFIER NOT NULL REFERENCES AgentProfile(AgentProfileId),
    AssignmentStrategy                  NVARCHAR(30) NOT NULL, -- RoundRobin, SkillBased, ScoreWeighted
    AssignedAtUtc                       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UnassignedAtUtc                     DATETIME2 NULL
);

CREATE TABLE CallLog (
    CallLogId                            UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    ContactId                            UNIQUEIDENTIFIER NOT NULL REFERENCES Contact(ContactId),
    AgentProfileId                       UNIQUEIDENTIFIER NOT NULL REFERENCES AgentProfile(AgentProfileId),
    Direction                            NVARCHAR(10) NOT NULL, -- Outbound, Inbound
    Outcome                              NVARCHAR(30) NOT NULL, -- Connected, NoAnswer, VoiceMail, Busy, Converted, NotInterested, CallbackRequested
    DurationSeconds                      INT NULL,
    CallbackScheduledAtUtc                DATETIME2 NULL,
    RecordingUrl                          NVARCHAR(500) NULL,
    CreatedAtUtc                          DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

-- =========================================================
-- Audit
-- =========================================================
CREATE TABLE AuditLog (
    AuditLogId                             UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    TenantId                               UNIQUEIDENTIFIER NOT NULL REFERENCES Tenant(TenantId),
    UserId                                  UNIQUEIDENTIFIER NULL REFERENCES UserAccount(UserId),
    EntityType                              NVARCHAR(50) NOT NULL, -- Lead, Contact, Campaign, ConsentRecord, ...
    EntityId                                UNIQUEIDENTIFIER NOT NULL,
    Action                                  NVARCHAR(30) NOT NULL, -- Create, Update, Delete, Export, ConsentWithdrawn
    ChangeJson                              NVARCHAR(MAX) NULL,
    IpAddress                               NVARCHAR(50) NULL,
    CreatedAtUtc                            DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    INDEX IX_Audit_Entity (EntityType, EntityId)
);
```

## 2.3 Non-relational stores

| Store | Purpose | Retention |
|---|---|---|
| **Cosmos DB** (`events` container, partitioned by `contactId`) | High-volume engagement events: page views, email pixel opens, link clicks | 24 months, then archived to Data Lake |
| **Blob Storage** | Call recordings, exported reports, uploaded creative assets, and the CSV files behind `LeadImportBatch`/`MessageExportBatch` (lead-import CSVs, outreach-export CSVs, send-status CSVs) | Per POPIA/GDPR retention policy (see [11-compliance-security.md](./11-compliance-security.md)); CSV files containing PII are deleted from Blob Storage on a short retention window (see §11.4) once their batch is closed out |
| **Azure Synapse / Data Lake** | Historical analytics + ML training feature store | 5 years (aggregated), PII minimised |

## 2.4 Key Design Notes

- `Lead` vs `Contact`: a **Lead** is a raw, unqualified capture (may be duplicate,
  unvalidated, or spam). Once validated and deduplicated it is **promoted** to a
  canonical **Contact**, which is what CRM, pipeline, and automation operate on.
  This keeps noisy inbound data from polluting the CRM's system of record.
- `Industry`, `Location`, `ProductInterest` and `FunnelStage` are stored directly on
  `Contact`; age group is *derived* at query/segment-evaluation time from
  `Contact.DateOfBirth` rather than stored redundantly (avoids the value going
  stale as time passes). Together these are the segmentation axes called out in
  the requirements; `Segment.FilterJson` lets marketers combine them (and
  behavioural signals from `CommunicationLog` / Cosmos events) into dynamic,
  auto-refreshing audiences.
- `ConsentRecord` is deliberately separate from `Contact` so consent history is
  immutable and auditable (POPIA/GDPR require proof of consent, not just a boolean).
- Every write-path table that holds personal data is covered by `AuditLog` for
  full traceability of who changed/exported/deleted what and when.
- `LeadImportBatch` and `MessageExportBatch` exist because SMS and WhatsApp are
  handled through a manual CSV round-trip, not a live API (see
  [01-architecture.md](./01-architecture.md) §1.4): `LeadImportBatch` tracks
  who uploaded a CSV of new leads (e.g. compiled WhatsApp conversations) and
  with what success/error counts; `MessageExportBatch` groups the
  `CommunicationLog` rows a marketer downloaded for manual sending and records
  when the corresponding send-status CSV was uploaded back. Both give the same
  audit trail a live API integration would have provided automatically.
