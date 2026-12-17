# Flagstats Documentation Package

**Baseline:** 17 December 2026  
**Source:** Latest uploaded `flagstats(1).zip`

## Documents

1. `01_PRODUCT_REQUIREMENTS.md` — product scope, actors, broad functional requirements, non-functional requirements and user journeys.
2. `02_SYSTEM_DESIGN.md` — project-wide requirements, domain entities, interfaces, functional data flows and high-level subsystem design.
3. `03_TECHNICAL_DESIGN.md` — current application architecture, implementation patterns, database, security, integrations and technical observations.
4. `04_ENTITY_RELATIONSHIP_DIAGRAM.md` — conceptual, logical and physical ERD views in Mermaid.
5. `05_DOMAIN_AND_BUSINESS_RULES.md` — domain vocabulary and source-supported business rules.
6. `06_PROJECT_STATUS_AND_GAPS.md` — evidence-based implementation inventory, limitations, inconsistencies and validation backlog.

## How to interpret the documents

- **PRD:** what the product supports and why.
- **System Design:** how the whole product is organised, how capabilities interact and how their data flows.
- **TDD:** how the current codebase implements those capabilities.
- **ERD:** how the relational data is represented.
- **Supporting documents:** shared vocabulary, business rules and implementation gaps.

## Evidence labels

- **Verified:** directly supported by source code, SQL migrations, database types, tests, routes or configuration.
- **Inferred:** a reasonable interpretation of the implementation, but not explicitly declared as a product decision.
- **Needs validation:** the archive does not establish the answer.

## Archive facts and limitations

The latest archive contains `package.json`, Next.js configuration, TypeScript configuration, application source, Supabase configuration, 113 SQL migrations, 13 SQL database tests, Playpass extraction data and scripts. It does not include a lockfile, environment secrets, deployment provider configuration or an operational runbook. Dependency versions below are the declared ranges in `package.json`, not a lockfile-resolved installation.

The generated database types do not include `seasons`, `team_season_registrations` or `athlete_team_history`, although these tables are created by migrations. The type file must therefore be reconciled with the migration state before being treated as a complete schema contract.

## Maintenance and traceability

Use requirement IDs consistently:
- `FR-xx` — project-wide functional requirement.
- `NFR-xx` — project-wide non-functional requirement.
- `DF-xx` — representative data flow.
- `SYS-xx` — subsystem.
- `ENT-xx` — domain entity group.

When a feature changes, update the PRD if user-visible scope changes, the System Design if system responsibilities/flows/interfaces change, the TDD if implementation changes, and the ERD if database structure changes.
