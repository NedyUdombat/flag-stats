# 05 — Flagstats Domain Model and Business Rules

**Baseline:** 17 December 2026  
**Purpose:** Shared vocabulary and source-supported rules used by the PRD, System Design, TDD and ERD.

## 1. Domain vocabulary

| Term | Meaning in this codebase |
|---|---|
| User | Authenticated account identity managed by Supabase Auth. |
| Profile | Application profile associated with an auth user. |
| Athlete | Reusable sports-person identity; may be claimed/linked to a user profile. |
| Team | Reusable team identity, independent of any single tournament. |
| Team Member | Athlete's membership relationship with a team. |
| Organisation | Governing organisation/federation; may have parent-child hierarchy. |
| League | Competition organiser associated with an organisation. |
| Season | League-level season record. A separate `tournaments.season` text label also exists. |
| Tournament | A competition/event belonging to a league. |
| Tournament Registration | Team's request/status for entering a tournament. |
| Tournament Stage | A phase of a tournament, such as round robin, group or knockout. |
| Stage Team | Team assigned to a stage, optionally with seed/group label. |
| Roster Entry | Athlete selected by a team for a tournament registration. |
| Fixture | Scheduled or played match between teams within a tournament/stage. |
| Result | Score/outcome submitted for a fixture and subject to review. |
| Fixture Dispute | A participating team's challenge related to a fixture/result. |
| Stats Submission | Workflow parent for a fixture's statistics submission. |
| Roster Snapshot | Frozen roster context used when fixture statistics are entered. |
| Athlete Game Stat | Athlete's statistical line for a fixture. |
| Stat Revision | A version of a stat line submitted for review. |
| Stat Exclusion | A review decision excluding a stat line from official aggregation. |
| Standings | Derived team ranking within a tournament/stage. |
| Official Statistics | Approved athlete statistics exposed through official read models. |
| Invitation | Time-limited token-based workflow to claim/join an entity or account relationship. |
| External Source Ref | Mapping from an external system identifier to a Flagstats entity UUID. |

## 2. Organisation and competition hierarchy

The current relational structure supports:

- An organisation may have a parent organisation.
- A league belongs to an organisation.
- A league can have season records.
- A tournament belongs to a league.
- A tournament has one or more stages.
- A team can register for a tournament.
- Tournament stage teams assign registered/eligible teams into stages/groups.
- Fixtures belong to a tournament and may be associated with a stage.

**Potential modelling overlap:** The system has both a `seasons` table linked to leagues and a free-text `season` column on `tournaments`. This may be intentional (season entity plus display label), transitional, or legacy. Product semantics need confirmation.

## 3. Athlete and team identity rules

- Athlete identity is separate from the login user profile.
- Athlete records can exist before being claimed by a user.
- Athlete private/contact information is separated from public athlete profile fields.
- Team identity is separate from team membership and tournament registration.
- Team membership is a relationship between team and athlete.
- Team administrators are represented through scoped role grants, not by treating every member as an administrator.
- Athlete team history is represented separately from current team membership.

## 4. Tournament registration and roster rules

The migration history and database functions establish the following patterns:

- Tournament registration links one team to one tournament.
- Registration has a lifecycle including pending, approved, rejected and withdrawn.
- A tournament may define maximum team and roster limits.
- Roster entries belong to a specific tournament registration and preserve tournament/team scope through a composite foreign key.
- An athlete must be a current eligible member of the team to be submitted to that team's roster.
- Jersey number is constrained to the supported range and must be unique among active roster entries within a registration.
- An athlete cannot have duplicate active roster entries within one registration.
- An athlete cannot be accepted on multiple teams in the same tournament (enforced by a partial unique index on accepted entries).
- Roster editing is allowed when the registration is approved and tournament/roster lock conditions permit it.
- Eligibility flags include missing athlete details, gender mismatch, age limit and missing parental consent for under-18 athletes.
- Roster entries have pending/accepted/rejected/withdrawn states and review metadata.

## 5. Competition structure and scheduling rules

- Reference data defines formats, gender categories, age groups and stage types.
- Stage types include round robin, group stage and knockout in the initial reference data.
- Tournament structures use ordered stages.
- Stage-team assignments include seed and optional group label.
- Structure templates include league-table, knockout and groups-then-knockout concepts; template availability/provisioning must be checked before assuming every template can be generated.
- Fixture generation supports round-robin and knockout helper paths.
- Knockout fixtures cannot end in a tie; a winner must be determined for progression.
- Fixture records carry schedule and operational details including venue/pitch/official information as columns rather than separate venue entities.
- A stage must belong to the tournament whose fixture is being created.

## 6. Results and standings rules

- Result records are associated with fixtures.
- Result submission and review are separate workflow states.
- Review decisions are scoped to authorised reviewers.
- Approved results are the inputs for standings/bracket read models.
- Voided/cancelled fixtures should not contribute to official standings.
- Tournament point configuration includes win/draw/loss points with constraints that win points are not below draw points and draw points are not below loss points.
- Tiebreaker reference data and application-side ranking logic are used to order teams.

**Validation requirement:** The SQL `tournament_standings` view and `src/features/tournaments/standings/rank.ts` must be compared against the same tie scenarios. The documentation does not assume perfect parity without test evidence.

## 7. Statistics rules

- Statistics are associated with a fixture.
- A fixture stats submission provides a workflow parent.
- Accepted roster entries are snapshotted for the stats workflow.
- Stat lines can be saved as drafts and resubmitted through revisions.
- Revisions are reviewed and may be approved or rejected.
- Approved revisions are promoted into the official stat line/read model.
- Exclusions are represented separately and affect official aggregation.
- Public official athlete stats are intended to expose verified/approved data only.
- Reviewer permissions are scoped and hardened through later migrations.

## 8. Invitations and claims

- Invitation tokens are generated and stored as hashes rather than storing the raw token.
- Invitations have destination/entity/role context and expiry/revocation/acceptance lifecycle.
- Invitation acceptance is performed through a database operation that checks eligibility/conflicts and applies the relevant claim/membership/role.
- Email delivery uses Resend integration.
- A failed email send must not be treated as proof that the invitee received the invitation; operational retry/state handling should be confirmed.

## 9. Permissions and scope

The application supports role scopes associated with:
- Platform.
- Organisation.
- League.
- Team.

The permission helper modules and database functions include checks for platform administration and entity management/review. A user may hold multiple role grants in different scopes.

**Terminology cleanup:** The migration history contains role renaming from `team_coach` to `team_admin`. Use the current enum/schema and latest migrations to determine canonical names.

## 10. External source mapping

`external_source_refs` stores:
- `source_system`
- `entity_type`
- `external_id`
- `entity_id`
- `metadata`
- timestamps

Uniqueness rules prevent the same external record being mapped twice within the same source/entity type and prevent repeated mapping of the same Flagstats entity within that source/entity type. The table is restricted to service-role access. Since `entity_id` is polymorphic, referential integrity to the target table must be validated by the import/service process.

## 11. Known modelling decisions to confirm

1. Relationship between league seasons and the tournament's text `season` field.
2. Whether a team can participate in more than one league season at once.
3. Whether historical athlete-team history is derived from membership events or maintained independently.
4. Whether athlete transfer rules vary by tournament or season.
5. Whether results are submitted by one or both teams and what conflict resolution policy applies.
6. Which stats categories are configurable and which are fixed in schema.
7. Whether fixture-level roster snapshots are immutable after submission begins.
8. Whether external import mappings are one-to-one by source/entity type in all supported migration cases.
