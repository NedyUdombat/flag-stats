# CFFL historical data extraction (Step A)

This is a **read-only** Playpass extractor for the first CFFL season. It retrieves the source data and saves the original API responses locally. It does not normalize data and does not connect to FlagStats or Supabase.

## Source

- Public schedule: https://playpass.com/CFFLAGOS/cffl-fixtures-RVxyw6P
- Schedule ID: `RVxyw6P`
- API contract: https://playpass.com/api/docs
- API version header: `2026-02-08`

The documented public read endpoints are:

- `GET /api/schedules/{id}` — schedule metadata.
- `GET /api/schedules/{id}/games` — paginated regular-season and playoff game collections.
- `GET /api/schedules/{id}/standings` — standings for supported round-robin schedules.

## Requirements

- Node.js 18 or newer.
- Network access to `playpass.com`.

No third-party npm packages are required.

## Run

From the repository root:

```bash
node scripts/cffl-migration/scrape-playpass.mjs
```

Optional arguments:

```bash
node scripts/cffl-migration/scrape-playpass.mjs \
  --schedule-id RVxyw6P \
  --output data/playpass/raw/season-1 \
  --per-page 100
```

Public published schedules should be readable without credentials. If Playpass returns an authorization error because the schedule is restricted, set `PLAYPASS_API_TOKEN` in the shell to a manager API token with read access. Do not put the token in source code, JSON output, or version control.

## Output

```text
data/playpass/raw/season-1/
  schedule.json
  fixtures.json
  playoffs.json
  standings.json                 # if the schedule supports standings
  extraction-metadata.json
  games-pages/
    page-001.json
    page-002.json                # only if pagination requires it
```

- `schedule.json` and each `games-pages/*.json` file preserve the full original API response.
- `fixtures.json` aggregates the original regular-season game objects.
- `playoffs.json` aggregates the original playoff game objects.
- Both are still raw source data, not FlagStats-normalized data.
- `standings.json` preserves the full original standings response.
- `extraction-metadata.json` records source URLs, API version, extraction timestamps, files and record counts.

## Safety and validation

- The script only makes GET requests.
- It never writes to Supabase or the FlagStats database.
- It does not infer missing scores, dates, team identities or statuses.
- It preserves both regular-season and playoff game objects separately.
- It downloads all pages indicated by Playpass pagination metadata.
- Review the raw JSON and compare the counts with the public Playpass page before proceeding to normalization (Step B).
