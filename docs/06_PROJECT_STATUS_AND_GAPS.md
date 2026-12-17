# 06 — Flagstats Project Status and Gaps

**Baseline:** 17 December 2026  
**Method:** Inventory of routes, feature modules, SQL migrations, database tests, types and scripts in the supplied archive. This is not a runtime test report.

## 1. Archive inventory

- Next.js App Router application.
- `package.json` and `pnpm-workspace.yaml`.
- TypeScript configuration and `next.config.ts`.
- 113 SQL migration files.
- 13 SQL database test files.
- Playpass raw data for multiple seasons and extraction metadata.
- External source reference migrations.
- Feature modules and public/admin route surfaces.

The archive does not include a lockfile, environment variables, deployment provider settings or a root operational README.

## 2. Capability inventory

| Capability | Evidence in archive | Status interpretation |
|---|---|---|
| Authentication/account | Auth routes/actions/services, account route, Supabase auth integration and account-related migrations | Implemented foundation; production configuration not verified. |
| Athlete management | Public directory/detail, admin list/create/detail/export, profile/passport services, claim/privacy migrations | Broadly implemented. |
| Team management | Public directory/detail, admin list/create/detail, membership/invitation services and migrations | Broadly implemented. |
| Organisation management | Schema, service, action and database functions | Backend foundation evidenced; full admin UI not evidenced. |
| League management | Public directory/detail, admin list/create/detail, invitation/profile services | Broadly implemented. |
| Season management | Season and team-season tables in migrations | Database foundation evidenced; current UI/service coverage needs validation. |
| Tournament management | Admin list/create/detail, structure route, tournament services/actions and migrations | Broadly implemented. |
| Competition structure | Structure schemas/constants, SQL helpers/functions, standings/bracket views | Implemented foundation; template coverage and progression rules need tests. |
| Fixture management | Public/admin fixture list/detail/create, actions/services, calendar export | Broadly implemented. |
| Results | Result actions and database review functions, result migrations | Workflow foundation evidenced; runtime permissions should be tested. |
| Rosters | Admin roster route, actions/services, roster migrations and SQL tests | Broadly implemented. |
| Statistics | Fixture stats entry, review route, submission/public services and multiple migrations | Advanced workflow foundation evidenced. |
| Verification | Verification queue and stats review routes/services/actions | Implemented foundation. |
| Invitations | Invite token route, actions/service, templates and migrations | Implemented foundation. |
| Media | Cloudinary helpers and entity image URL fields | Integration foundation; no general asset library table. |
| Import/export | Playpass scripts/data, external source refs, athlete export and calendar export | Operator/script-oriented import foundation and selected exports. |
| Administration | Admin dashboard and entity/verification/settings routes, audit log and role helpers | Broad admin foundation. |
| Analytics | Standings, bracket, official stats views, leaderboard/public queries, landing data service | Domain analytics/read models evidenced; no separate BI platform. |

## 3. Important source observations

### 3.1 Generated database type drift

The migrations create:
- `seasons`
- `team_season_registrations`
- `athlete_team_history`

These are absent from `src/types/database/types.ts`. This suggests the generated type file is stale or intentionally excludes some legacy tables. Regenerate types from the target database and reconcile the result before further schema-dependent work.

### 3.2 Migration history and current state

There are 113 migrations, including later permission grants and hardening changes through December 2026. Do not infer current permissions from early migrations alone. The final effective state depends on the complete migration order.

### 3.3 Role naming

The migration history explicitly renames `team_coach` to `team_admin`. Search application code, seed data and external integrations for stale role terminology.

### 3.4 Organisation interface coverage

Organisation creation/schema/service/database support exists. The archive does not show a complete organisation administration route set comparable to the team and league modules. Confirm whether the UI is intentionally limited, unfinished or handled elsewhere.

### 3.5 Season model overlap

The schema contains a `seasons` table and a separate text `season` field on tournaments. Clarify the authoritative season relationship and whether both are needed.

### 3.6 Statistics complexity

Statistics include submissions, roster snapshots, revisions, verification and exclusions. This is a distinct subsystem, not merely a set of numeric columns on fixtures. Keep the lifecycle and approval model explicit in future changes.

### 3.7 External source reference model

`external_source_refs` is service-role-only and uses a polymorphic `entity_id`. Import code must validate the referenced entity type and existence. The unique constraints provide idempotency support but do not themselves implement reconciliation policy.

## 4. Validation backlog

### Priority 0 — correctness/security

1. Regenerate database types and reconcile missing season/history tables.
2. Apply all migrations to a clean database and run the full SQL test suite.
3. Verify `anon`, `authenticated` and `service_role` grants for every public/admin-facing table and RPC.
4. Review all `SECURITY DEFINER` functions for fixed search path, grants and scope checks.
5. Confirm private athlete fields cannot leak through public RPCs, views or generated types.
6. Test result/stat approval and correction flows, including reviewer scope and audit outcomes.

### Priority 1 — domain consistency

7. Decide the canonical season model.
8. Standardise role naming and role-scope terminology.
9. Verify competition template availability and structure progression.
10. Test SQL standings and TypeScript ranking parity with ties, forfeits, voids and incomplete fixtures.
11. Confirm roster transfer/duplicate athlete rules across teams and tournaments.
12. Define import conflict and rollback/retry policy.

### Priority 2 — operational readiness

13. Document environment variables and secret rotation.
14. Document deployment/build/runtime process.
15. Define backup, restore, RPO and RTO.
16. Add structured logging, metrics, tracing and alerting.
17. Define email retry/failure handling and invitation delivery state.
18. Add CI checks for lint, typecheck, unit tests, SQL tests and migration validation.
19. Define performance targets and load-test representative public/admin queries.
20. Audit accessibility and responsive behaviour on critical workflows.

## 5. What this documentation does not claim

- It does not claim the project was built or deployed successfully from the ZIP.
- It does not verify live Supabase policies or production data.
- It does not infer secrets or environment configuration.
- It does not claim all route modules are complete or all screens are production-ready.
- It does not treat future-looking domain concepts as implemented unless source evidence exists.
- It does not treat a migration file alone as proof that the migration has been applied to the current production database.
