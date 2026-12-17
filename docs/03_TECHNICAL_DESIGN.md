# 03 — Flagstats Technical Design Document (TDD)

**Baseline:** 17 December 2026  
**Source:** Latest uploaded project archive. This document describes the current implementation evidenced in the archive; it is not a proposed rewrite.

## 1. Technology stack

### 1.1 Declared runtime dependencies

| Area | Technology | Declared version |
|---|---|---|
| Framework | Next.js | `16.3.7` |
| UI runtime | React / React DOM | `19.2.8` |
| Language | TypeScript | `^5` |
| Backend platform | Supabase JS | `^2.117.2` |
| Supabase SSR | `@supabase/ssr` | `^0.12.7` |
| Data fetching/cache | TanStack React Query | `^5.104.0` |
| Validation | Zod | `^4.6.5` |
| Styling | Tailwind CSS | `^4` |
| UI primitives | Radix UI packages | declared ranges in package.json |
| Icons | lucide-react | `^1.69.0` |
| Dates | date-fns | `^4.4.0` |
| Notifications | Sonner | `^2.0.8` |
| Class utilities | clsx, tailwind-merge, class-variance-authority | declared ranges |
| Image/media | Cloudinary integration in source | SDK/API package not declared in package.json |
| Email | Resend integration in source | API integration; package not declared in package.json |

**Package manager:** `pnpm@11.25.0`.  
**Note:** No lockfile is included, so exact resolved versions cannot be verified.

### 1.2 Project scripts

- `dev`: `next dev`
- `build`: `next build`
- `start`: `next start`
- `lint`: `biome check`
- `test`: `vitest run`
- `format`: `biome format --write`
- `biomecheck`: `biome check --write .`
- `typecheck`: `tsc --noEmit`
- `db:push`: `pnpm supabase db push`
- `db:typegen`: generate Supabase TypeScript types into `src/types/database/types.ts`

## 2. Application architecture

The application follows a feature-oriented modular monolith structure.

### 2.1 Main layers

1. **App Router layer — `src/app/`**
   - Public routes, authentication routes, account routes and admin routes.
   - Server-rendered route pages/layouts.
   - Specific route handlers for athlete export and fixture calendar export.

2. **UI/container layer — `src/containers/` and `src/components/`**
   - Domain-oriented page compositions, forms, tables, navigation and reusable primitives.
   - `containers/` contains the bulk of the UI implementation.

3. **Feature layer — `src/features/`**
   - Domain schemas, actions, services, types, constants and workflow logic.
   - Major folders include account, athletes, teams, organisations, leagues, tournaments, fixtures, rosters, stats, verification, invitations, auth, users and admin-athlete.

4. **Shared infrastructure — `src/lib/`**
   - Supabase clients, permissions, email, Cloudinary, rate limiting, slug, display, age, countries and error helpers.

5. **Database layer — `supabase/`**
   - PostgreSQL schema/migrations, RLS, RPC functions, views, triggers and SQL tests.

6. **Data/import layer — `scripts/` and `data/`**
   - Playpass extraction and historical competition data.
   - External source references for stable mapping.

### 2.2 Architecture diagram

```mermaid
flowchart TB
  subgraph Client["Browser"]
    UI["Next.js pages and UI components"]
  end
  subgraph App["Next.js application"]
    ROUTES["App Router / route handlers"]
    ACTIONS["Feature Server Actions"]
    SERVICES["Feature services"]
    VALIDATION["Zod schemas"]
    INFRA["Shared libraries / permission helpers"]
  end
  subgraph Supabase["Supabase platform"]
    AUTH["Supabase Auth"]
    API["PostgREST / Supabase client"]
    DB["PostgreSQL"]
    RLS["RLS policies"]
    RPC["Database RPCs / triggers / views"]
  end
  subgraph External["External services"]
    EMAIL["Resend"]
    MEDIA["Cloudinary"]
    SOURCE["Playpass / external source data"]
  end
  UI --> ROUTES
  UI --> ACTIONS
  ACTIONS --> VALIDATION
  ACTIONS --> SERVICES
  SERVICES --> INFRA
  SERVICES --> API
  API --> RLS
  API --> DB
  SERVICES --> RPC
  RPC --> DB
  ROUTES --> AUTH
  SERVICES --> AUTH
  SERVICES --> EMAIL
  SERVICES --> MEDIA
  SOURCE -->|extraction scripts| DB
```

This is a logical view. It does not imply independently deployed services.

## 3. Routing and application surfaces

### Public/authenticated surface

The archive includes routes for:
- Home/landing page.
- Signup, login, forgot password, reset password and auth callback.
- Account page and entity creation flows.
- Athlete directory and athlete detail/passport.
- Team directory and team detail/passport.
- League directory and league detail/passport.
- Fixture directory, fixture detail and iCalendar feed.
- Invitation token preview/acceptance.

### Administration surface

The archive includes routes for:
- Admin dashboard/settings.
- Athlete list/create/detail/export.
- Team list/create/detail.
- League list/create/detail.
- Tournament list/create/detail and structure configuration.
- Fixture list/create/detail and fixture stats entry.
- Roster detail/review.
- Verification queue and fixture-stat review.

Protected route prefixes in `src/proxy.ts` include `/account` and `/admin`. Database authorization remains necessary even where routes are protected.

## 4. Feature module implementation

| Feature | Main source modules | Responsibility |
|---|---|---|
| Auth/account | `features/auth`, `features/account`, `features/users` | Signup/login, profile, account lifecycle and user data. |
| Athletes | `features/athletes`, `features/admin-athlete` | Athlete CRUD, claims, passports and admin workflows. |
| Teams | `features/teams` | Team profile, membership, admin, invitations and public passport. |
| Organisations | `features/organizations` | Organisation schema, service and actions. |
| Leagues | `features/leagues` | League profile, invitations, public passport and admin workflows. |
| Tournaments | `features/tournaments` | Tournament configuration, registration, structure and standings ranking helper. |
| Fixtures/results | `features/fixtures` | Fixture operations, public fixture reads and result actions. |
| Rosters | `features/rosters` | Roster submission, public roster and review actions. |
| Statistics | `features/stats` | Submission, draft/revision workflows, fixture game centre and public stats. |
| Verification | `features/verification` | Result/stat verification services and actions. |
| Invitations | `features/invitations` | Token lifecycle, destination, delivery and acceptance. |
| Shared entities | `features/entities` | Shared create-entity orchestration and social links. |

Typical mutation path:
1. UI submits to a Server Action.
2. Action parses input with a Zod schema.
3. Action/service obtains user context and checks permissions.
4. Service calls Supabase query or RPC.
5. Database constraints, RLS and RPC checks enforce data invariants.
6. Action returns a typed/safe result for UI feedback and refresh.

## 5. Supabase and database architecture

### 5.1 Database facts

- PostgreSQL is the relational system of record.
- Supabase Auth provides identity.
- Supabase RLS is enabled on sensitive and public-facing tables according to migration policies.
- Database functions handle scoped operations, transactions and sensitive state transitions.
- Views provide derived data for standings, brackets, fixture team results and official stats.
- Migration history contains 113 SQL migration files.
- SQL test suite contains 13 database test files.

### 5.2 Principal physical tables

**Identity/access**
- `profiles`
- `user_roles`
- `invitations`
- `rate_limits`

**People and teams**
- `athletes`
- `athlete_private`
- `athlete_private_records`
- `teams`
- `team_members`
- `athlete_team_history`

**Organisation and league**
- `organizations`
- `leagues`
- `seasons`
- `team_season_registrations`

**Tournament and competition**
- `tournaments`
- `tournament_registrations`
- `tournament_join_codes`
- `tournament_stages`
- `tournament_stage_teams`
- `tournament_roster_entries`
- reference tables: `ref_formats`, `ref_gender_categories`, `ref_age_groups`, `ref_stage_types`, `ref_structure_templates`, `ref_tiebreakers`

**Fixtures and results**
- `fixtures`
- `results`
- `fixture_disputes`

**Statistics**
- `fixture_stat_submissions`
- `fixture_stat_roster_snapshot`
- `athlete_game_stats`
- `athlete_game_stat_revisions`
- `athlete_game_stat_exclusions`

**Governance/integration**
- `admin_audit_log`
- `external_source_refs`

### 5.3 Derived database read models

The generated database types include views:
- `fixture_team_results`
- `official_athlete_game_stats`
- `tournament_bracket`
- `tournament_standings`

These should be treated as derived read models, not independent source-of-truth entities.

### 5.4 Database functions and responsibilities

The generated types/migrations show RPCs for:
- Creating organisations, leagues and tournaments.
- Managing roles and scope permissions.
- Managing team membership and invitations.
- Registering teams and managing join codes.
- Submitting/reviewing roster entries.
- Creating tournament structures and assigning stage teams.
- Generating round-robin and knockout fixtures.
- Managing fixtures and results.
- Submitting/reviewing statistics and promoting approved revisions.
- Public athlete/team/league/tournament passport and directory queries.
- Admin list/search/detail workflows.
- Rate limiting and audit operations.

Exact RPC names and argument contracts should be taken from `src/types/database/types.ts` and the corresponding migrations when implementing integrations.

## 6. Security architecture

### 6.1 Authentication

- Supabase Auth manages credentials and sessions.
- SSR integration is provided by `@supabase/ssr`.
- Application profile records are associated with auth users.
- Signup/claim flows and account deletion have database support.

### 6.2 Authorisation

The role model supports platform and scoped roles. Permission helpers are grouped under `src/lib/permissions/`, including admin, athlete, league, organisation, team, tournament, results, verification, navigation and scope helpers.

Database helpers and policies provide checks such as:
- platform administrator check,
- organisation management,
- league management,
- team management,
- tournament management,
- fixture/result review scope.

**Important:** UI visibility is not an authorisation boundary. Server Actions, services and database policies/RPCs must independently enforce the intended scope.

### 6.3 RLS and RPC security

The migration history includes repeated hardening changes: privilege revocations, explicit grants, public-read policies/RPCs, invitation hardening and stats review security fixes. This indicates that permissions have evolved and need careful regression testing.

Security-definer functions should be reviewed for:
- fixed `search_path`,
- explicit `EXECUTE` grants/revokes,
- correct `auth.uid()` actor derivation,
- entity scope checks,
- safe handling of caller-provided IDs,
- transaction boundaries and audit effects.

### 6.4 Private athlete data

`athlete_private` and `athlete_private_records` are separate from the public athlete table. Access policies and public RPCs should be reviewed whenever public profile fields or athlete passport payloads change.

## 7. Competition engine

The competition system is a database-backed workflow rather than only a frontend fixture generator.

- Tournaments carry format, gender category, age group, season label, date range, status, team/roster limits and points configuration.
- Reference tables provide available formats, gender categories, age groups and stage types.
- Tournaments have ordered stages.
- Stage-team records assign teams, seed and optional group label.
- Structure templates include league table, knockout and groups-then-knockout concepts; template active/provisioned state must be checked.
- Fixture generation is implemented through database functions/helpers for round-robin and knockout paths.
- Standings and bracket data are exposed through database views.
- `src/features/tournaments/standings/rank.ts` provides application-side ranking logic.

**Consistency risk:** SQL standings ordering and TypeScript ranking logic must be tested against the same tiebreaker cases to prevent divergent rankings.

## 8. Results and statistics workflow

### Results

The result workflow includes submission and review states, corrections/reversal, disputes and audit metadata. Approved results feed standings/brackets. A fixture can be voided/cancelled through separate fixture lifecycle operations.

### Statistics

The stats workflow includes:
- fixture stat submission parent,
- roster snapshot,
- athlete game stat record,
- revision history,
- review actions,
- exclusions,
- approved revision promotion,
- official-stat read model and scoped leaderboard/public reads.

The database migration history includes several successive stats permission and workflow hardening migrations. The current behavior should be tested against the latest migration sequence, not inferred from an early migration alone.

## 9. External integrations and exports

### Email

Resend integration is present through email helpers/templates and invitation workflows. Email delivery is an external side effect and should be treated as potentially failing independently of database state.

### Media

Cloudinary helpers are present for server-side media operations and URL handling. Entity records primarily store image URLs; a generic media asset table is not confirmed.

### External data

`external_source_refs` maps `(source_system, entity_type, external_id)` to a Flagstats `entity_id`, with uniqueness preventing duplicate source mapping and duplicate mapping of one Flagstats entity within the same source/entity type. The mapping is service-role-only. `entity_id` is polymorphic and has no database FK to every possible entity table.

The archive contains Playpass raw extraction data and scripts. The current import process appears operator/script oriented, not a generic end-user import feature.

### Exports

- Admin athlete export route.
- Fixture calendar iCalendar route.
- Other exports are not established by the archive.

## 10. Testing and quality

- Vitest is declared in `package.json`.
- 13 SQL database test files are present under `supabase/tests/database/`.
- `package.json` exposes lint, format, typecheck, test and build scripts.
- No CI workflow is included in the archive.
- No coverage thresholds or automated deployment gates are evidenced.

## 11. Technical risks and recommendations

1. Reconcile generated database types with all migrations; three legacy/season tables are absent from the generated type file.
2. Review role naming and migration history for stale `team_coach` references.
3. Maintain parity between SQL standings calculations and TypeScript ranking logic.
4. Review security-definer RPC grants and policies after each migration.
5. Define a reliable process for email side effects, retry/idempotency and invitation state.
6. Document external import idempotency, source mapping conflict resolution and operator permissions.
7. Add production observability, backups and recovery documentation.
8. Add explicit API/interface contracts if third parties will integrate with Flagstats.
9. Add CI checks for typecheck, lint, unit tests, database tests and migration validation.
10. Add schema documentation and an ERD generation/review process to each schema-changing release.
