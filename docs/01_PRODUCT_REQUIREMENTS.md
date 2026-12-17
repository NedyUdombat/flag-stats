# 01 — Product Requirements Document (PRD)

**Product:** Flagstats  
**Baseline:** 17 December 2026  
**Document status:** Reverse-engineered product baseline from the supplied source archive.

## 1. Product overview

Flagstats is a web-based sports administration and athlete-record platform. The supplied codebase is centred on flag-football identities and competition operations: athlete and team records, organisations, leagues, tournaments, competition structures, fixtures, results, standings, individual game statistics, verification, public discovery, invitations and platform administration.

The product connects reusable athlete and team identities to organised competition. A league can organise tournaments; a tournament contains stages and fixtures; approved results contribute to standings; approved athlete stat revisions contribute to official statistics and leaderboards.

This description is **inferred** from the combined application routes, feature modules and database migrations. It should be confirmed as the intended product positioning.

## 2. Product goals

1. Maintain reusable and trustworthy athlete and team records.
2. Enable organisers to administer organisations, leagues, tournaments and competition operations.
3. Support participation workflows, including team registration and athlete rosters.
4. Manage fixtures, results and disputes with appropriate review and auditability.
5. Provide reliable standings, official statistics, rankings and public competition records.
6. Enable public discovery of athletes, teams, leagues, fixtures and competition information.
7. Provide scoped administration and invitation/claim workflows.

## 3. Actors and users

| Actor | Needs and responsibilities |
|---|---|
| Public visitor | Discover public athlete, team, league, fixture and tournament information. |
| Registered user | Authenticate, manage account information and accept invitations. |
| Athlete | Claim or manage an athlete identity, maintain profile details and view permitted career/statistical information. |
| Team administrator | Manage a team profile, administrators, members, tournament registration and rosters. |
| League administrator | Manage league information and administer league-scoped tournaments and review workflows. |
| Organisation administrator | Manage an organisation and administer associated league scope. |
| Platform administrator | Govern platform entities, roles, reference data, verification and lifecycle actions. |
| Data/import operator | Extract and reconcile records from external sources while preserving source identifiers. |

**Role naming note:** The migration history includes a rename from `team_coach` to `team_admin`. Application-facing labels and database role definitions should be treated as one area requiring terminology reconciliation.

## 4. Product scope

### 4.1 Capabilities evidenced in the archive

- Registration, login, password recovery/reset, account profile and account deletion.
- User profiles and scoped role assignments.
- Athlete creation, profile management, claim flows, private contact/record separation and visibility.
- Team creation, profile management, team administrators, membership and public team passports.
- Organisation and league creation/management, organisation hierarchy and league profiles.
- League seasons and season-based team/athlete history structures.
- Tournament creation/configuration, status, visibility, dates, logos, eligibility, capacity and registration.
- Tournament stage/structure configuration, group assignment, round-robin and knockout fixture generation.
- Team tournament registrations, join codes and roster submission/review/locking.
- Fixture scheduling, fixture lifecycle, result submission/review/correction/reversal and disputes.
- Individual athlete game-stat submission, drafts, revisions, verification and official-stat publishing.
- Standings, brackets, team result views and athlete leaderboards.
- Public directories, entity pages/passports, fixture detail and iCalendar export.
- Invitation creation, delivery, preview, acceptance, revocation/expiry and claim/join destinations.
- Cloudinary image URL handling/cleanup and Resend email delivery.
- External source ID mapping and Playpass extraction/migration scripts.
- Administrative audit logging, soft deletion/restoration and reference data administration.

### 4.2 Not established by the archive

- Billing, payments or subscriptions.
- A general-purpose public third-party REST API.
- A full venue/facility booking system.
- Native iOS/Android applications.
- A general notification inbox or push-notification platform.
- A self-service generic CSV importer for all entity types.
- Defined uptime, recovery-time, recovery-point or response-time service targets.
- Full analytics/BI beyond the standings, leaderboards, official stats and landing-page data evidenced in source.

## 5. Functional requirements

The requirements below are deliberately broad. Each groups the normal create, read, update, delete, settings and lifecycle actions for an entity/capability. Separate requirements should only be introduced when a distinct business rule, permission boundary or workflow needs to be tested independently.

| ID | Functional requirement | Primary actors | Scope |
|---|---|---|---|
| FR-01 | Users can register, authenticate and manage their accounts. | All users, platform admins | Signup/login, password recovery/reset, sessions, account profile/security and account lifecycle. |
| FR-02 | Athletes can create, claim, view and manage athlete profiles. | Athletes, scoped admins | Athlete identity, profile fields, visibility, private information, claim and release/delete workflows. |
| FR-03 | Teams can be created and managed. | Team admins, scoped admins | Team profile, logo, administrators, membership, lifecycle and public identity. |
| FR-04 | Organisations can be created and managed. | Organisation/platform admins | Organisation identity, hierarchy, public profile and administrative scope. |
| FR-05 | Leagues and seasons can be created and managed. | League/organisation/platform admins | League profile, ownership, verification, administrators, seasons and participation context. |
| FR-06 | Tournaments can be created and managed. | Tournament/league/platform admins | Tournament identity, dates, format, eligibility, limits, visibility, status and registration. |
| FR-07 | Competition structures can be configured and scheduled. | Tournament admins | Stages, groups, seeds, structure templates, fixture generation and progression. |
| FR-08 | Fixtures and matches can be managed. | Tournament admins | Fixture creation, scheduling, details, lifecycle, void/cancel/restore and public schedule. |
| FR-09 | Results can be submitted, reviewed and administered. | Team representatives, reviewers | Score submission, approval/rejection, correction, reversal, disputes and audit. |
| FR-10 | Team participation and athlete rosters can be managed. | Team admins, organisers | Tournament registration, join codes, roster entries, eligibility, review and locking. |
| FR-11 | Athlete game statistics can be submitted and verified. | Submitters, reviewers | Fixture stat submissions, roster snapshots, drafts, revisions, approval/rejection and exclusions. |
| FR-12 | Standings, rankings, statistics and analytics can be viewed. | Admins, athletes, public visitors | Calculated standings, brackets, official statistics, leaderboards and summary data. |
| FR-13 | Public users can discover and view permitted platform records. | Public visitors, users | Athlete/team/league directories and pages, fixture calendar/detail, tournament and stats views. |
| FR-14 | Invitations and claims can be managed. | Scoped admins, invitees | Create/send, preview, accept, revoke, expire and route invitations for supported entities. |
| FR-15 | Media assets can be associated with platform entities. | Entity managers, admins | Image upload/reference, replacement, URL handling and cleanup of managed Cloudinary assets. |
| FR-16 | Data can be imported, mapped and exported. | Platform/data operators, users | External extraction, source ID mapping, reconciliation and supported exports. |
| FR-17 | Administrators can govern platform records and operations. | Platform/scoped admins | Role management, verification, audit, reference data, soft deletion/restoration and scoped administration. |

## 6. Non-functional requirements

The archive demonstrates some controls but does not specify numeric SLOs. These are system-level quality requirements, with targets to be agreed separately.

| ID | Non-functional requirement | Product expectation |
|---|---|---|
| NFR-01 | Security | Enforce authentication, scoped authorisation, least privilege, server-side validation and protected secrets. |
| NFR-02 | Privacy | Separate public profile information from private athlete contact/records; enforce visibility and owner/admin access. |
| NFR-03 | Data integrity | Preserve relational integrity, uniqueness, valid state transitions and transaction boundaries. |
| NFR-04 | Data consistency | Standings and official statistics must be derived from approved and eligible source records. |
| NFR-05 | Performance | Provide responsive public and admin reads through pagination, indexes and bounded query results. |
| NFR-06 | Reliability | Handle database, email and media failures explicitly; define operational recovery targets. |
| NFR-07 | Scalability | Support growth in users, entities, fixtures, registrations and stat lines without unbounded list queries. |
| NFR-08 | Maintainability | Keep domain features modular, types/schema validation aligned and migrations reviewable. |
| NFR-09 | Usability/accessibility | Provide clear workflows, validation feedback, responsive layouts and accessible interactions. |
| NFR-10 | Auditability | Record sensitive administrative and verification actions with actor, entity, action and relevant metadata. |
| NFR-11 | Interoperability | Preserve external identifiers and support documented data/calendar export formats. |
| NFR-12 | Observability | Provide actionable logs and error reporting; add metrics/tracing/alerts where operationally required. |

## 7. Core user journeys

### 7.1 Athlete profile creation and claim

1. An authorised administrator creates an athlete record, or creates an invitation for a claim workflow.
2. The invitation service generates a token, stores a hash and sends an email through Resend.
3. The invitee previews the invitation and authenticates/signs up as required.
4. The acceptance flow links the authenticated profile to the athlete record.
5. The athlete manages permitted profile fields and visibility/contact settings.
6. Public pages expose only fields permitted by the privacy and visibility rules.

### 7.2 Team registration and roster

1. A league/tournament administrator creates a tournament and configures its eligibility and capacity.
2. A team requests registration or uses a join-code flow where available.
3. The organiser reviews and approves/rejects the registration.
4. A team administrator submits eligible team members to the tournament roster.
5. Database rules validate membership, age/gender eligibility, jersey number, duplicate participation and capacity.
6. Organisers review entries; accepted roster entries may be locked/unlocked under tournament rules.
7. Accepted entries are snapshotted when fixture statistics are started.

### 7.3 Fixture result and standings

1. An organiser creates or generates a fixture between eligible tournament teams.
2. A permitted team representative or administrator submits the score.
3. A scoped reviewer approves/rejects or handles a correction/dispute.
4. Approved results feed standings/bracket calculations.
5. Cancelled/voided fixtures are excluded from the relevant derived views.
6. Public tournament pages show permitted schedule, results and standings.

### 7.4 Official game statistics

1. An authorised submitter begins a fixture-stat submission.
2. Accepted roster entries are captured as a fixture roster snapshot.
3. Stat lines are entered and saved as drafts or submitted for review.
4. Revisions are approved/rejected by a permitted reviewer.
5. Approved revisions are promoted into the official-stat model.
6. Public official-stat and leaderboard queries expose eligible approved records.

## 8. Acceptance principles

- Athlete and team identities are reusable and not synonymous with a single competition registration.
- Organisation, league, tournament and competition participation have explicit relationships and scopes.
- A team must have an eligible tournament registration before it can be assigned to tournament fixtures.
- A roster entry must satisfy the configured eligibility and participation rules.
- A knockout fixture cannot end in a tie.
- Only approved results feed official standings.
- Only approved, non-excluded stat revisions feed official athlete statistics.
- Sensitive athlete data is not made public merely because a public athlete profile exists.
- Scoped administrators can only perform actions within their permitted scope.
- Important administrative and verification changes remain auditable.

## 9. Product decisions to confirm

1. Is the intended primary hierarchy Organisation → League → Tournament, with Season as a league-level concept, or is tournament season currently the primary competition container?
2. Should `seasons` and `team_season_registrations` be first-class active product concepts or legacy structures?
3. What are the canonical names/scopes for team administrator, league administrator, organisation administrator and platform administrator?
4. Which competition templates are production-supported versus reference/future templates?
5. What is the intended privacy policy for athlete contact details and private records?
6. Are athlete transfers between teams during a season supported?
7. Which external sources and import/export formats are officially supported?
8. What additional analytics are planned beyond standings, brackets, official stats and leaderboards?
9. What are the required availability, performance, accessibility and recovery targets?
