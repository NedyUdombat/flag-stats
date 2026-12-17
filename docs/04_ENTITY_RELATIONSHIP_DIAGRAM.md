# 04 — Flagstats Entity Relationship Diagram (ERD)

**Baseline:** 17 December 2026  
**Source:** Supabase migrations and generated TypeScript database types.

## 1. ERD conventions and confidence

- The **conceptual ERD** shows business concepts and relationships.
- The **logical ERD** shows the major data entities and their roles.
- The **physical ERD** uses actual table names and database relationships evidenced by migration definitions.
- Mermaid diagrams are editable source diagrams and can be rendered by compatible Markdown tools.
- Some relationships are enforced through composite foreign keys, RPC validation or application logic rather than a simple single-column FK.
- The generated database types are not fully aligned with migration history: `seasons`, `team_season_registrations` and `athlete_team_history` are missing from the generated type file.

## 2. Conceptual ERD

```mermaid
erDiagram
  USER ||--o| PROFILE : has
  USER ||--o{ USER_ROLE : receives
  ORGANIZATION ||--o{ ORGANIZATION : parent_of
  ORGANIZATION ||--o{ LEAGUE : governs
  LEAGUE ||--o{ SEASON : has
  LEAGUE ||--o{ TOURNAMENT : organizes
  SEASON ||--o{ TEAM_SEASON_REGISTRATION : includes
  TEAM ||--o{ TEAM_SEASON_REGISTRATION : participates
  ATHLETE ||--o{ TEAM_MEMBER : joins
  TEAM ||--o{ TEAM_MEMBER : has
  TOURNAMENT ||--o{ TOURNAMENT_REGISTRATION : accepts
  TEAM ||--o{ TOURNAMENT_REGISTRATION : enters
  TOURNAMENT ||--o{ TOURNAMENT_STAGE : contains
  TOURNAMENT_STAGE ||--o{ TOURNAMENT_STAGE_TEAM : assigns
  TEAM ||--o{ TOURNAMENT_STAGE_TEAM : seeded_as
  TOURNAMENT_REGISTRATION ||--o{ TOURNAMENT_ROSTER_ENTRY : has
  ATHLETE ||--o{ TOURNAMENT_ROSTER_ENTRY : selected
  TOURNAMENT_STAGE ||--o{ FIXTURE : schedules
  TOURNAMENT ||--o{ FIXTURE : contains
  TEAM ||--o{ FIXTURE : competes
  FIXTURE ||--o| RESULT : produces
  FIXTURE ||--o{ FIXTURE_DISPUTE : may_have
  FIXTURE ||--o| FIXTURE_STAT_SUBMISSION : has
  FIXTURE_STAT_SUBMISSION ||--o{ FIXTURE_STAT_ROSTER_SNAPSHOT : freezes
  FIXTURE_STAT_SUBMISSION ||--o{ ATHLETE_GAME_STAT : contains
  ATHLETE ||--o{ ATHLETE_GAME_STAT : records
  ATHLETE_GAME_STAT ||--o{ ATHLETE_GAME_STAT_REVISION : revises
  ATHLETE_GAME_STAT ||--o{ ATHLETE_GAME_STAT_EXCLUSION : may_be_excluded
  USER ||--o{ INVITATION : creates_or_receives
```

**Note:** This conceptual view is intentionally simplified. It includes the domain relationships that explain the platform, not every FK or every role/ownership edge.

## 3. Logical ERD by domain

### 3.1 Identity and access

```mermaid
erDiagram
  auth_users ||--o| profiles : profile_for
  auth_users ||--o{ user_roles : role_grants
  auth_users ||--o{ invitations : invited_or_created
  organizations ||--o{ user_roles : scope
  leagues ||--o{ user_roles : scope
  teams ||--o{ user_roles : scope
```

### 3.2 Athlete and team domain

```mermaid
erDiagram
  athletes ||--o| athlete_private : private_contact
  athletes ||--o{ athlete_private_records : private_records
  teams ||--o{ team_members : membership
  athletes ||--o{ team_members : membership
  athletes ||--o{ athlete_team_history : history
  teams ||--o{ athlete_team_history : history
```

### 3.3 Organisation, league and season

```mermaid
erDiagram
  organizations ||--o{ organizations : parent_child
  organizations ||--o{ leagues : owns
  leagues ||--o{ seasons : has
  seasons ||--o{ team_season_registrations : includes
  teams ||--o{ team_season_registrations : enters
```

### 3.4 Tournament, registration and competition

```mermaid
erDiagram
  leagues ||--o{ tournaments : organizes
  ref_formats ||--o{ tournaments : format
  ref_gender_categories ||--o{ tournaments : category
  ref_age_groups ||--o{ tournaments : age_group
  tournaments ||--o{ tournament_registrations : accepts
  teams ||--o{ tournament_registrations : enters
  tournaments ||--o{ tournament_join_codes : offers
  tournaments ||--o{ tournament_stages : contains
  ref_stage_types ||--o{ tournament_stages : type
  ref_structure_templates ||--o{ tournaments : template
  tournament_stages ||--o{ tournament_stage_teams : assigns
  teams ||--o{ tournament_stage_teams : seeded
  tournament_registrations ||--o{ tournament_roster_entries : roster
  athletes ||--o{ tournament_roster_entries : selected
```

### 3.5 Fixtures, results and disputes

```mermaid
erDiagram
  tournaments ||--o{ fixtures : contains
  tournament_stages ||--o{ fixtures : schedules
  teams ||--o{ fixtures : home_or_away
  fixtures ||--o| results : result
  fixtures ||--o{ fixture_disputes : disputed
  teams ||--o{ fixture_disputes : raises
```

### 3.6 Statistics and verification

```mermaid
erDiagram
  fixtures ||--o| fixture_stat_submissions : submission
  fixture_stat_submissions ||--o{ fixture_stat_roster_snapshot : snapshot
  fixture_stat_submissions ||--o{ athlete_game_stats : includes
  athletes ||--o{ athlete_game_stats : has
  teams ||--o{ athlete_game_stats : represented_for
  athlete_game_stats ||--o{ athlete_game_stat_revisions : revisions
  athlete_game_stats ||--o{ athlete_game_stat_exclusions : exclusions
```

## 4. Physical ERD — confirmed table inventory

### Identity and access

| Table | Purpose |
|---|---|
| `profiles` | Application profile associated with auth user. |
| `user_roles` | Role grants with optional organisation/league/team scope. |
| `invitations` | Invitation token hash, destination, entity and lifecycle. |
| `rate_limits` | Database-backed rate limit state. |

### Athlete and team

| Table | Purpose |
|---|---|
| `athletes` | Athlete identity/profile. |
| `athlete_private` | Restricted athlete contact/private fields. |
| `athlete_private_records` | Additional restricted athlete records. |
| `teams` | Team identity/profile. |
| `team_members` | Team-athlete membership. |
| `athlete_team_history` | Season/period athlete-team history. |

### Organisation and league

| Table | Purpose |
|---|---|
| `organizations` | Organisation/federation and hierarchy. |
| `leagues` | League profile and organisation association. |
| `seasons` | League season. |
| `team_season_registrations` | Team participation in a season. |

### Tournament and competition

| Table | Purpose |
|---|---|
| `tournaments` | Tournament/event configuration and lifecycle. |
| `tournament_registrations` | Team registration and review state. |
| `tournament_join_codes` | Code-based registration entry point. |
| `tournament_stages` | Ordered stages within tournament. |
| `tournament_stage_teams` | Team assignment/seed/group in a stage. |
| `tournament_roster_entries` | Athlete roster entry for a team registration. |
| `ref_formats` | Competition formats and players per side. |
| `ref_gender_categories` | Tournament gender eligibility categories. |
| `ref_age_groups` | Age eligibility definitions. |
| `ref_stage_types` | Stage types such as round robin/group/knockout. |
| `ref_structure_templates` | Competition structure templates. |
| `ref_tiebreakers` | Configurable standings tiebreaker definitions. |

### Fixtures, results and statistics

| Table | Purpose |
|---|---|
| `fixtures` | Scheduled/played fixture and match details. |
| `results` | Submitted/reviewed result for a fixture. |
| `fixture_disputes` | Team dispute about a fixture/result. |
| `fixture_stat_submissions` | Statistics submission parent/workflow. |
| `fixture_stat_roster_snapshot` | Roster snapshot associated with stats submission. |
| `athlete_game_stats` | Athlete statistical line for a fixture. |
| `athlete_game_stat_revisions` | Revision history and review state for stat line. |
| `athlete_game_stat_exclusions` | Exclusion decisions for stat lines. |

### Governance and integration

| Table | Purpose |
|---|---|
| `admin_audit_log` | Administrative action history. |
| `external_source_refs` | External source identifier mapping with metadata. |

## 5. Physical relationship notes

The following relationships are explicit in migration definitions or supported by database schema constraints/functions:

- `organizations` has a self-referencing parent relationship.
- `leagues.organization_id` references `organizations.id`.
- `tournaments.league_id` references `leagues.id`.
- `tournaments.format` references `ref_formats.key`; tournament gender/age references their respective reference tables.
- `tournament_registrations` references `tournaments.id` and `teams.id`.
- `tournament_roster_entries` uses a composite FK `(registration_id, tournament_id, team_id)` to the matching unique key on `tournament_registrations`; it also references `athletes.id`.
- `tournament_stages` belongs to `tournaments`; `tournament_stage_teams` references stage/tournament scope and team identity.
- `fixtures` reference tournament/stage and participating team records; exact composite constraints should be confirmed against the latest migration SQL before changing schema.
- `results` are linked to fixtures; one-result-per-fixture is a domain/database invariant.
- Statistics submission and revision records are associated with fixtures, athletes and parent stat records.
- `external_source_refs.entity_id` is deliberately polymorphic and has no FK to every entity table.
- `admin_audit_log.entity_id` is also polymorphic and does not use a single entity FK.

**Important:** For migration-sensitive work, use the SQL migration definitions as the physical source of truth. Do not rely solely on the generated TypeScript types.

## 6. Derived views and read models

These are not base tables but are important parts of the data model:

| View | Purpose |
|---|---|
| `fixture_team_results` | Team-oriented fixture/result data. |
| `tournament_standings` | Derived tournament standings. |
| `tournament_bracket` | Derived bracket/progression data. |
| `official_athlete_game_stats` | Approved/official athlete stat output. |

## 7. ERD/schema caveats

1. Generated types are missing `seasons`, `team_season_registrations` and `athlete_team_history` despite migration-created tables.
2. `external_source_refs.entity_id` is polymorphic; application/service logic must ensure the target entity exists and is of the declared `entity_type`.
3. `admin_audit_log.entity_id` is polymorphic for the same reason.
4. Some relationships are enforced through composite constraints or RPC logic and are not obvious from a simple crow's-foot diagram.
5. `venue`, `pitch` and `official` are fixture attributes in the current model, not separate venue-management entities.
6. A generic media asset table is not present in the confirmed table inventory; entity records use image URL fields and Cloudinary helpers.
7. Regenerate Supabase types after migrations are applied and verify the generated schema against the migration sequence.
