# 02 — Flagstats System Design Document

**Baseline:** 17 December 2026  
**Approach:** Project-wide top-down design. This document first models Flagstats as one system; only after establishing global requirements, entities, interfaces and data flows does it decompose the platform into major subsystems.

## 1. System overview

Flagstats is a modular web application for managing flag-football identities and organised competition. The current system combines a Next.js application, server-side feature logic, Supabase authentication/PostgreSQL, database-enforced security and selected external services.

At a domain level, the main competition path is:

**Organisation → League → Tournament → Stage → Fixture → Result / Game Statistics → Standings, Leaderboards and Public Records**

Athletes and teams are reusable records. They are connected to competition through team membership, tournament registrations, tournament roster entries, fixture participation and stat lines. A login user is distinct from the athlete/team record they may administer or claim.

## 2. Project-wide requirements

### 2.1 Functional requirements

These are intentionally broad, capability-level requirements. Each groups relevant CRUD, settings, lifecycle and management behaviours. The matching data flows below use the same IDs.

| ID | Project-wide functional requirement |
|---|---|
| FR-01 | Users can register, authenticate, recover access and manage account/profile/security settings and account lifecycle. |
| FR-02 | Athlete records can be created, claimed, viewed and managed, including profile, visibility, private information and career context. |
| FR-03 | Teams can be created, viewed and managed, including identity, profile, administrators, members and lifecycle. |
| FR-04 | Organisations can be created and managed, including hierarchy, public identity and administrative scope. |
| FR-05 | Leagues and seasons can be created and managed, including organisation association, administrators and participation context. |
| FR-06 | Tournaments can be created and managed, including dates, eligibility, capacity, visibility, status, registration and participating teams. |
| FR-07 | Competition formats and stages can be configured, populated and used to generate or manage fixtures. |
| FR-08 | Fixtures/matches can be created, scheduled, updated, cancelled, voided, restored and administered. |
| FR-09 | Results can be submitted, reviewed, rejected, corrected, reversed and disputed. |
| FR-10 | Team participation and athlete rosters can be submitted, reviewed, accepted, withdrawn, locked and managed. |
| FR-11 | Athlete game statistics can be drafted, submitted, revised, reviewed, approved, rejected and excluded. |
| FR-12 | Standings, brackets, rankings, official statistics, leaderboards and analytics can be calculated and presented. |
| FR-13 | Public users can discover and view permitted athlete, team, league, tournament, fixture and statistics information. |
| FR-14 | Invitations can be created, delivered, previewed, accepted, revoked and expired for supported account/entity workflows. |
| FR-15 | Media assets can be uploaded/referenced, associated with entities, replaced and cleaned up. |
| FR-16 | Data can be extracted, imported/mapped, reconciled and exported through supported workflows. |
| FR-17 | Administrators can govern entities, roles, reference data, verification, audit and entity lifecycle operations. |

### 2.2 Non-functional requirements

| ID | Requirement | System-wide design response |
|---|---|---|
| NFR-01 | Security and least privilege | Supabase Auth, role scopes, RLS, server-side validation, restricted RPCs and server-only privileged client. |
| NFR-02 | Privacy | Separate athlete public profile data from private contact/record data; enforce field visibility and owner/admin access. |
| NFR-03 | Data integrity | Foreign keys, unique/check constraints, partial indexes, triggers and transactional database functions. |
| NFR-04 | Consistency | Derived standings and official stats use approved records; voided/cancelled/invalid records are excluded where applicable. |
| NFR-05 | Performance | Indexed queries, pagination, database views/RPCs and bounded list results. Numeric targets are not supplied. |
| NFR-06 | Reliability | Explicit error handling for database and external integrations; backup/recovery objectives need definition. |
| NFR-07 | Scalability | Domain-oriented modules and relational aggregation; no measured capacity targets are supplied. |
| NFR-08 | Maintainability | Feature modules, Zod schemas, typed database access and versioned SQL migrations. |
| NFR-09 | Usability/accessibility | Responsive public/admin interfaces, clear state transitions and validation feedback; formal conformance needs audit. |
| NFR-10 | Auditability | Generic admin audit log and review metadata for results/stat revisions. |
| NFR-11 | Interoperability | External source reference mapping and supported CSV/iCalendar exports. |
| NFR-12 | Observability | Server-side error logging exists; central metrics, tracing and alerting are not established by the archive. |

## 3. Project-wide core entities

This is the domain inventory. A conceptual entity does not always correspond to one physical table; some concepts are represented by views, enums, JSON, a polymorphic mapping or application logic.

| Entity group | Main entities / concepts | Role in the system |
|---|---|---|
| Identity | Auth User, Profile, User Role, Role Scope | Login identity, application profile and scoped access. |
| Athlete | Athlete, Athlete Private, Athlete Private Record | Athlete identity, public profile and restricted personal/contact data. |
| Team | Team, Team Member, Athlete Team History | Team identity, active membership and historical athlete/team context. |
| Organisation | Organisation | Governing organisation/federation and parent-child hierarchy. |
| League | League, Season, Team Season Registration | League identity, league season and season-level team participation. |
| Tournament | Tournament, Tournament Registration, Tournament Join Code | Event/competition identity and team registration lifecycle. |
| Competition structure | Tournament Stage, Tournament Stage Team, Structure Template, Stage Type, Format, Tiebreaker | Competition phases, group/seed assignment and configuration. |
| Scheduling | Fixture, Venue/Pitch/Official details | Scheduled match and match context. Venue/pitch/official are fields on the fixture in the current schema, not independent tables. |
| Results | Result, Fixture Dispute | Submitted/reviewed score and challenge workflow. |
| Rosters | Tournament Roster Entry | Athlete participation for a team's tournament registration. |
| Statistics | Fixture Stat Submission, Fixture Stat Roster Snapshot, Athlete Game Stat, Athlete Game Stat Revision, Athlete Game Stat Exclusion | Stat submission, frozen roster, current stat line, review history and exclusions. |
| Derived competition data | Fixture Team Results, Tournament Standings, Tournament Bracket, Official Athlete Game Stats | Read models/views for public and admin presentation. |
| Invitations | Invitation | Hashed-token invitation and claim/join lifecycle. |
| Media | Image URL / Cloudinary asset | Entity-associated media; no general media asset table is confirmed. |
| External data | External Source Ref | Maps source system/entity/external ID to Flagstats UUID, with metadata. |
| Governance | Admin Audit Log, Rate Limit | Administrative history and request throttling. |
| Reference data | Ref Format, Ref Gender Category, Ref Age Group, Ref Stage Type, Ref Structure Template, Ref Tiebreaker | Controlled options used by tournament/competition rules. |

## 4. API and system interfaces

The supplied implementation is not organised as a standalone REST microservice estate. Its primary system boundaries are application actions/services, Supabase/PostgreSQL and a small set of external integrations.

| Interface | Purpose | Current implementation pattern |
|---|---|---|
| Browser / Next.js App Router | Public, account and admin user experience | Server-rendered pages/layouts and client components. |
| Server Actions | Mutations and form workflows | Feature-specific action modules validate inputs and invoke services. |
| Feature services | Domain reads, writes and orchestration | Server-only service modules under `src/features/*`. |
| Supabase Auth | User authentication/session | `@supabase/ssr` and Supabase JS. |
| Supabase PostgREST | Relational access | Typed Supabase client, session-bound access and RLS. |
| PostgreSQL RPC/functions | Transactional and privileged domain operations | Security-definer functions with explicit grants/search paths and permission helpers. |
| PostgreSQL views | Derived/read-model data | Standings, bracket, fixture team results and official athlete stats. |
| Route handlers | Specific HTTP export endpoints | Athlete export and fixture iCalendar route handlers. |
| Cloudinary | Image storage and cleanup | Server-side integration helpers. |
| Resend | Transactional email | Invitation email service/templates. |
| External scripts | Historical data extraction/migration | Playpass/CFFL data scripts and source ID reconciliation. |

### Interface/security boundary

1. The UI sends user input to a Server Action.
2. The action validates the payload with a Zod schema.
3. The action/service obtains the signed-in user/session and checks application permissions where appropriate.
4. The session-bound Supabase client performs normal access under RLS.
5. Sensitive or multi-step database operations use RPCs that enforce their own permission/state checks and transaction boundaries.
6. Privileged service-role operations are server-only and must not be exposed to the browser.

## 5. Project-wide functional data flows

Each broad FR has one representative data flow. These flows deliberately group CRUD operations. Where a workflow has a distinct state machine or permission boundary, that path is shown separately.

### DF-01 — Identity and account management (FR-01)

```mermaid
flowchart TD
  A["User opens sign-up / login"] --> B["Next.js auth interface"]
  B --> C["Supabase Auth"]
  C --> D{"Authentication succeeds?"}
  D -->|No| E["Return auth/validation feedback"]
  D -->|Yes| F["Create or load application profile"]
  F --> G["Resolve role grants and scopes"]
  G --> H["Enter permitted account/workspace"]
  H --> I["Account profile/security action"]
  I --> J["Server Action + account service"]
  J --> K["Auth/profile database operation under policy"]
  K --> L["Updated account state"]
```

**Important controls:** Auth session, profile lifecycle, role-scope resolution, protected route checks and server-side permission enforcement.

### DF-02 — Athlete profile management (FR-02)

```mermaid
flowchart TD
  A["Athlete or authorised administrator"] --> B["Athlete profile interface"]
  B --> C["Validate requested operation and fields"]
  C --> D["Athlete Server Action"]
  D --> E["Athlete service / permission helper"]
  E --> F{"Operation"}
  F -->|Create / claim / update| G["Athletes and profile-user link"]
  F -->|Private details| H["Athlete private/contact records"]
  F -->|Read| I["Public passport or restricted query"]
  F -->|Release / delete| J["Lifecycle and audit operation"]
  G --> K["Public profile view subject to visibility"]
  H --> L["Owner/admin-only access"]
  I --> K
```

**Important controls:** Auth user and athlete are distinct entities; private data is separate; claim ownership and profile visibility determine access.

### DF-03 — Team management (FR-03)

```mermaid
flowchart TD
  A["Team administrator / scoped platform admin"] --> B["Team workspace"]
  B --> C["Validate profile or membership request"]
  C --> D["Team Server Action / service"]
  D --> E["Team-scope permission check"]
  E --> F["Teams record"]
  E --> G["Team administrator role grants"]
  E --> H["Team member records"]
  F --> I["Public team profile/passport"]
  G --> J["Team administration scope"]
  H --> K["Roster candidate and eligibility workflows"]
```

**Important controls:** Team identity is reusable; role grants and team membership are separate; membership affects roster eligibility.

### DF-04 — Organisation management (FR-04)

```mermaid
flowchart TD
  A["Platform / organisation administrator"] --> B["Organisation interface"]
  B --> C["Validate organisation identity and parent"]
  C --> D["Organisation action/service"]
  D --> E["Create-organisation RPC and scope checks"]
  E --> F["Organisations record"]
  F --> G["Parent/child organisation relationship"]
  F --> H["Organisation profile"]
  G --> I["Organisation-scoped league administration"]
```

**Evidence note:** Organisation schema/service/action and database permission helpers exist. The archive does not establish a full organisation admin route suite comparable to teams/leagues.

### DF-05 — League and season management (FR-05)

```mermaid
flowchart TD
  A["Organisation / league administrator"] --> B["League workspace"]
  B --> C["Validate league profile and season data"]
  C --> D["League action/service"]
  D --> E["League-scope permission check"]
  E --> F["Leagues record"]
  E --> G["Seasons record"]
  G --> H["Team season registrations / history"]
  F --> I["Public league directory/passport"]
  G --> J["Season participation context"]
```

**Important controls:** League belongs to an organisation; season belongs to a league; team season registration is distinct from tournament registration.

### DF-06 — Tournament management and registration (FR-06)

```mermaid
flowchart TD
  A["League / platform administrator"] --> B["Tournament workspace"]
  B --> C["Validate tournament configuration"]
  C --> D["Tournament action/service"]
  D --> E["Tournament record under league"]
  E --> F["Status, visibility, eligibility and capacity"]
  G["Team administrator"] --> H["Request registration / join code"]
  H --> I["Registration action / RPC"]
  I --> J["Tournament registration"]
  J --> K["Organiser review"]
  K --> L["Approved / rejected / withdrawn"]
```

**Important controls:** Tournament belongs to a league; team registration state controls participation; registration limits and tournament lifecycle are enforced.

### DF-07 — Competition structure and scheduling (FR-07)

```mermaid
flowchart TD
  A["Tournament administrator"] --> B["Structure configuration interface"]
  B --> C["Choose template and configure stages"]
  C --> D["Validate eligible teams, groups, seeds and rules"]
  D --> E["Structure action / database RPC"]
  E --> F["Tournament stages"]
  E --> G["Stage-team assignments"]
  F --> H["Fixture generation"]
  G --> H
  H --> I["Fixtures with stage, round and match order"]
  I --> J["Schedule, standings and bracket read models"]
```

**Important controls:** Structure template and stage type reference data; stages belong to tournaments; stage-team assignment is scoped to the same tournament; knockout tie rules apply.

### DF-08 — Fixture and match management (FR-08)

```mermaid
flowchart TD
  A["Tournament administrator"] --> B["Fixture management interface"]
  B --> C["Validate schedule and match details"]
  C --> D["Fixture action/service"]
  D --> E["Fixture RPC / database checks"]
  E --> F["Confirm tournament, stage and team eligibility"]
  F --> G["Fixtures record"]
  G --> H["Public schedule / fixture detail"]
  G --> I["Calendar export"]
  G --> J["Fixture lifecycle and audit context"]
```

**Important controls:** Teams must be eligible for the tournament; stage must belong to tournament; fixture lifecycle state affects public views and derived standings.

### DF-09 — Result submission, review and dispute (FR-09)

```mermaid
flowchart TD
  A["Team representative / authorised administrator"] --> B["Submit score"]
  B --> C["Result action"]
  C --> D["Database function and scope checks"]
  D --> E["Pending result"]
  E --> F["Scoped reviewer queue"]
  F --> G{"Decision"}
  G -->|Approve| H["Approved result"]
  G -->|Reject| I["Rejected result with reason"]
  H --> J["Standings / bracket data"]
  I --> K["Correction or resubmission"]
  L["Participating team"] --> M["Create fixture dispute"]
  M --> N["Dispute review / resolution"]
  N --> O["Resolved dispute and authorised correction"]
```

**Important controls:** One result per fixture; result state is explicit; only approved results contribute to standings; review actions are scoped and audited.

### DF-10 — Team participation and roster management (FR-10)

```mermaid
flowchart TD
  A["Team administrator"] --> B["Approved tournament registration"]
  B --> C["Roster workspace"]
  C --> D["Select active team members"]
  D --> E["Submit roster entry"]
  E --> F["Database eligibility and uniqueness checks"]
  F --> G["Pending roster entry"]
  G --> H["Tournament reviewer"]
  H --> I{"Review"}
  I -->|Accept| J["Accepted roster entry"]
  I -->|Reject| K["Rejected entry"]
  J --> L["Roster lock/unlock state"]
  L --> M["Fixture roster snapshot"]
```

**Important controls:** Team membership, age/gender criteria, parental consent where applicable, jersey uniqueness, roster capacity, registration approval and lock state.

### DF-11 — Statistics submission and verification (FR-11)

```mermaid
flowchart TD
  A["Authorised stats submitter"] --> B["Begin fixture statistics"]
  B --> C["Capture accepted roster snapshot"]
  C --> D["Enter and save draft stat lines"]
  D --> E["Submit stat revisions"]
  E --> F["Stats review queue"]
  F --> G{"Reviewer decision"}
  G -->|Approve| H["Approved revision promoted to official stat"]
  G -->|Reject| I["Rejected revision with reason"]
  H --> J["Official athlete stat read model"]
  I --> K["Edit and resubmit revision"]
  H --> L["Leaderboard / public athlete statistics"]
```

**Important controls:** Submission and stat-line revision are distinct; approved revision promotion is database-backed; exclusions can remove lines from official aggregation.

### DF-12 — Standings, rankings and analytics (FR-12)

```mermaid
flowchart TD
  A["Approved result / approved stat revision"] --> B["PostgreSQL source records"]
  B --> C["Views and aggregation functions"]
  C --> D["Fixture team results"]
  C --> E["Tournament standings"]
  C --> F["Tournament bracket"]
  C --> G["Official athlete game stats"]
  D --> H["Admin and public tournament views"]
  E --> H
  F --> H
  G --> I["Athlete profile / leaderboard"]
```

**Important controls:** Read models are derived from source-of-truth records; tiebreaker order and competition rules must be consistent between SQL and application ranking logic.

### DF-13 — Public discovery and entity pages (FR-13)

```mermaid
flowchart TD
  A["Public visitor"] --> B["Directory / public entity page"]
  B --> C["Public page loader / query service"]
  C --> D["Public RPC or RLS-protected view"]
  D --> E["Apply visibility and publication rules"]
  E --> F["Athlete / team / league / fixture / tournament data"]
  F --> G["Render public profile, schedule, result or stats"]
```

**Important controls:** Public queries must not leak private athlete fields or unpublished records; public page access is not equivalent to unrestricted table access.

### DF-14 — Invitations and onboarding (FR-14)

```mermaid
flowchart TD
  A["Scoped administrator"] --> B["Create invitation"]
  B --> C["Validate destination, entity and role scope"]
  C --> D["Generate random token"]
  D --> E["Store token hash and expiry"]
  E --> F["Send email through Resend"]
  G["Invitee opens link"] --> H["Preview invitation"]
  H --> I["Authenticate / sign up"]
  I --> J["Accept invitation RPC"]
  J --> K["Apply claim, membership or scoped role"]
  K --> L["Mark invitation accepted"]
```

**Important controls:** Tokens are hashed in storage; invitations expire/revoke; acceptance validates destination and email/role conflicts.

### DF-15 — Media and asset management (FR-15)

```mermaid
flowchart TD
  A["User selects entity image"] --> B["Image upload component"]
  B --> C["Upload / obtain Cloudinary asset URL"]
  C --> D["Server-side validation and URL handling"]
  D --> E["Update entity image field"]
  E --> F["Persist image URL in entity record"]
  G["Replace or delete image"] --> H["Update entity reference"]
  H --> I["Cloudinary cleanup where managed"]
```

**Evidence note:** The archive contains Cloudinary server helpers and entity image URL fields. It does not establish a general relational media asset library.

### DF-16 — Import, mapping and export (FR-16)

```mermaid
flowchart TD
  A["External source / source file"] --> B["Extraction script"]
  B --> C["Normalize and validate source records"]
  C --> D["Resolve external source reference"]
  D --> E{"Existing mapping?"}
  E -->|Yes| F["Reconcile/update mapped Flagstats entity"]
  E -->|No| G["Create or identify Flagstats entity"]
  G --> H["Persist external_source_refs mapping"]
  F --> I["Verified Flagstats records"]
  H --> I
  I --> J["Supported export endpoint / calendar feed"]
```

**Important controls:** External IDs are unique by source system/entity type; mappings are service-role-only; the mapping table's `entity_id` is polymorphic and not enforced by a foreign key.

### DF-17 — Platform administration and governance (FR-17)

```mermaid
flowchart TD
  A["Platform / scoped administrator"] --> B["Admin workspace"]
  B --> C["Load permitted entities and review queues"]
  C --> D["Perform management / verification action"]
  D --> E["Server Action and permission helper"]
  E --> F["Database RPC / RLS / constraint checks"]
  F --> G["Entity state or role updated"]
  G --> H["Admin audit log / review metadata"]
  H --> I["Updated admin and public read models"]
```

**Important controls:** Platform-wide and entity-scoped roles differ; soft deletion and restoration are explicit lifecycle operations; audit logs support accountability.

## 6. High-level subsystem design

The subsystem boundaries below are logical responsibilities. The current codebase is a modular monolith, not a set of independently deployed services.

### SYS-01 — Identity and Access Management

**Purpose:** Establish user identity, authentication, application profiles and permission scopes.

**Main capabilities:** Signup/login, password reset, account lifecycle, profile management, role assignment, route protection and permission evaluation.

**Core entities:** Auth User, Profile, User Role, Invitation.

**Interfaces/dependencies:** Supabase Auth, Next.js auth routes/actions, `src/proxy.ts`, permission helpers, RLS and database RPCs.

**Interactions:** All other subsystems rely on the current user identity and scoped authorisation.

### SYS-02 — Athlete Management

**Purpose:** Maintain portable athlete identities and the public/private athlete record.

**Main capabilities:** Create and claim athlete records, edit profile, positions and personal details, privacy settings, passport views, private contact/record access and lifecycle operations.

**Core entities:** Athlete, Athlete Private, Athlete Private Record, Profile, Athlete Team History.

**Interfaces/dependencies:** Athlete Server Actions/services, profile/claim flow, public passport RPCs, invitation subsystem, team membership and stats read models.

### SYS-03 — Team Management

**Purpose:** Maintain team identity, administration and membership.

**Main capabilities:** Team creation/editing, team profile/passport, administrator management, invitations, membership lifecycle and public roster information.

**Core entities:** Team, Team Member, User Role, Invitation, Athlete.

**Interfaces/dependencies:** Team actions/services, membership RPCs, invitation subsystem, athlete records, tournament registration and roster subsystems.

### SYS-04 — Organisation Management

**Purpose:** Represent governing bodies and organisational hierarchy.

**Main capabilities:** Organisation creation, profile data, parent organisation association and organisation-scoped permissions.

**Core entities:** Organisation, User Role, League.

**Interfaces/dependencies:** Organisation actions/service and database create-organisation/permission functions.

**Boundary note:** The archive establishes schema/service/actions but does not show a full organisation admin interface equivalent to the league/team workspaces.

### SYS-05 — League and Season Management

**Purpose:** Represent leagues, their organisational ownership and season-level context.

**Main capabilities:** League creation/editing, profile/passport, administrators, verification, invitations and season records.

**Core entities:** League, Organisation, Season, Team Season Registration, User Role.

**Interfaces/dependencies:** League actions/services, organisation scope, public league passport RPCs, season and participation tables.

### SYS-06 — Tournament Management

**Purpose:** Configure a tournament as an organised competition under a league.

**Main capabilities:** Tournament lifecycle, dates, format, eligibility, capacity, visibility, registration, join codes, team approval and tournament roster oversight.

**Core entities:** Tournament, League, Tournament Registration, Tournament Join Code, reference data.

**Interfaces/dependencies:** Tournament actions/services, registration RPCs, league permission scope, team management and competition structure.

### SYS-07 — Competition Structure and Scheduling

**Purpose:** Turn tournament configuration and approved teams into stages, groups and fixtures.

**Main capabilities:** Structure template selection, stage configuration, team seeding/group assignment, round-robin and knockout fixture generation, stage progression and schedule management.

**Core entities:** Tournament, Tournament Stage, Tournament Stage Team, Fixture, Ref Structure Template, Ref Stage Type, Ref Tiebreaker.

**Interfaces/dependencies:** Tournament structure schemas/constants, structure RPCs, fixture services and standings/bracket views.

### SYS-08 — Fixture and Match Management

**Purpose:** Manage scheduled matches and their operational details.

**Main capabilities:** Fixture CRUD, schedule and venue/pitch/official details, status lifecycle, void/cancel/restore, public fixture detail and calendar export.

**Core entities:** Fixture, Tournament, Tournament Stage, Team, Result, Fixture Dispute.

**Interfaces/dependencies:** Fixture actions/service, fixture RPCs, public fixture service, iCalendar route handler, results and statistics.

### SYS-09 — Result Management and Verification

**Purpose:** Capture and govern match outcomes.

**Main capabilities:** Result submission, review, approval/rejection, correction/reversal, disputes and audit history.

**Core entities:** Fixture, Result, Fixture Dispute, Admin Audit Log.

**Interfaces/dependencies:** Result actions, database review functions, scoped reviewer permissions, standings/bracket read models.

### SYS-10 — Roster and Participation Management

**Purpose:** Control which teams and athletes are eligible to participate in tournaments and fixtures.

**Main capabilities:** Tournament registration, team join codes, roster submission/review, eligibility checks, jersey/position data and roster lock/unlock.

**Core entities:** Tournament Registration, Tournament Roster Entry, Team, Team Member, Athlete, Tournament.

**Interfaces/dependencies:** Tournament registration actions, roster actions/services, roster RPCs and fixture stat snapshot flow.

### SYS-11 — Standings, Statistics and Analytics

**Purpose:** Convert approved competition outcomes and approved athlete stat lines into official derived records.

**Main capabilities:** Standings, tiebreak ranking, brackets, fixture team results, stat submissions/revisions, verification, official player statistics and leaderboards.

**Core entities:** Result, Fixture, Tournament Stage, Athlete Game Stat, Fixture Stat Submission, Fixture Stat Roster Snapshot, Athlete Game Stat Revision, Athlete Game Stat Exclusion.

**Interfaces/dependencies:** Stats actions/services, verification services/actions, SQL views/functions, ranking helper and public stats service.

**Boundary note:** Analytics currently means competition/statistical read models and summary data visible in source. A separate warehouse/BI platform is not evidenced.

### SYS-12 — Import and Export

**Purpose:** Bring historical/external competition data into Flagstats and expose supported exports.

**Main capabilities:** Playpass extraction scripts, external ID mapping, reconciliation support, athlete CSV export and fixture iCalendar export.

**Core entities:** External Source Ref, source-domain entities, audit/log metadata.

**Interfaces/dependencies:** `scripts/`, `data/playpass/`, `external_source_refs`, admin export route and calendar route.

### SYS-13 — Media and Asset Management

**Purpose:** Manage image URLs and external media assets associated with entities.

**Main capabilities:** Image upload/reference, URL transformation, replacement and cleanup of managed Cloudinary assets.

**Core entities:** Entity image URL fields; Cloudinary asset identifiers/URLs. No general `media_assets` table is confirmed.

**Interfaces/dependencies:** Cloudinary server/url helpers and entity create/update actions.

### SYS-14 — Invitation and Onboarding

**Purpose:** Invite users to claim or join an entity and complete a controlled onboarding flow.

**Main capabilities:** Invitation creation, destination routing, token generation/hash, email delivery, preview, acceptance, revocation and expiry.

**Core entities:** Invitation, Auth User/Profile, Athlete, Team, League, Organisation and scoped User Role.

**Interfaces/dependencies:** Invitation actions/service/token/destination modules, Resend templates, Supabase Auth and acceptance RPCs.

### SYS-15 — Administration and Governance

**Purpose:** Provide platform-wide and scoped operational control.

**Main capabilities:** Admin lists/detail pages, entity creation, verification queues, reference data management, role scope, audit, soft deletion/restoration and exports.

**Core entities:** User Role, Admin Audit Log, all governed entities, reference tables.

**Interfaces/dependencies:** `/admin` routes, admin feature actions/services, permission helpers and database admin RPCs.

## 7. Subsystem interaction summary

- Identity and Access Management is a cross-cutting dependency for all protected operations.
- Organisation Management scopes League Management.
- League Management scopes Tournament Management.
- Tournament Management owns registrations and delegates structure/scheduling to Competition and Scheduling.
- Team and Athlete Management supply the identities and membership data used by registrations and rosters.
- Roster Management supplies eligible athlete participation snapshots to the Statistics subsystem.
- Fixture and Result Management supply approved match outcomes to Standings and Analytics.
- Statistics Verification supplies approved stat revisions to official-stat read models.
- Import/Export and Media are supporting capabilities consumed by entity subsystems.
- Administration and Governance provides scoped control and review across the platform.

## 8. System-wide security and data considerations

1. Treat the browser as untrusted; validate all mutation payloads server-side.
2. Use the session-bound Supabase client for user-context operations.
3. Keep service-role credentials and Cloudinary/Resend secrets server-side.
4. Use RLS as a database boundary, not merely UI visibility.
5. Use security-definer RPCs carefully: fixed search path, explicit grants/revokes, actor/scope checks and transaction-safe state changes.
6. Keep private athlete information separate from public profile records.
7. Treat result and stat review states as authoritative workflow states.
8. Use database constraints for duplicate registrations, jersey numbers, roster participation and other invariants.
9. Keep external source IDs in a restricted mapping table; its polymorphic entity reference requires application-level integrity checks.
10. Reconcile generated TypeScript types with migrations before relying on them for schema completeness.

## 9. System design validation questions

- Confirm whether seasons are active product concepts or historical/legacy.
- Confirm organisation hierarchy and whether organisation admin UI is planned.
- Confirm canonical entity names and role labels.
- Confirm whether schedule generation is deterministic and how byes/odd team counts are represented.
- Confirm source-of-truth rules for results and statistics after corrections/reversals.
- Confirm whether standings are always view-calculated or ever snapshotted.
- Confirm external source import workflow, operator permissions and idempotency expectations.
- Confirm service-level, backup, monitoring and recovery requirements.
