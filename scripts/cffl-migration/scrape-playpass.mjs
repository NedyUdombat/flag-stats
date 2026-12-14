#!/usr/bin/env node
/**
 * Read-only Playpass extractor for the first CFFL season.
 *
 * This script only downloads and stores source data. It does not normalize data
 * and does not connect to or write to Supabase/FlagStats.
 *
 * Requirements: Node.js 18+ (uses the built-in fetch API).
 */

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const API_BASE = 'https://playpass.com/api';
const API_VERSION = '2026-02-08';
const DEFAULT_SCHEDULE_ID = 'RVxyw6P';
const DEFAULT_SOURCE_URL = 'https://playpass.com/CFFLAGOS/cffl-fixtures-RVxyw6P';
const DEFAULT_OUTPUT = 'data/playpass/raw/season-1';
const PER_PAGE = 100;
const MAX_PAGES = 100;
const REQUEST_TIMEOUT_MS = 30_000;
const MAX_RETRIES = 3;
// Counts visible on the public Playpass page when this extractor was prepared.
// These are comparison hints only; the API response remains authoritative.
const EXPECTED_PUBLIC_COUNTS = { regular_season_games: 28, playoff_games: 5 };

function parseArgs(argv) {
  const args = {
    scheduleId: DEFAULT_SCHEDULE_ID,
    output: DEFAULT_OUTPUT,
    sourceUrl: DEFAULT_SOURCE_URL,
    perPage: PER_PAGE,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === '--schedule-id' && next) args.scheduleId = next, i += 1;
    else if (arg === '--output' && next) args.output = next, i += 1;
    else if (arg === '--source-url' && next) args.sourceUrl = next, i += 1;
    else if (arg === '--per-page' && next) args.perPage = Number(next), i += 1;
    else if (arg === '--help' || arg === '-h') args.help = true;
    else throw new Error(`Unknown or incomplete argument: ${arg}`);
  }

  if (!/^[A-Za-z][A-Za-z0-9]+$/.test(args.scheduleId)) {
    throw new Error('Invalid Playpass schedule ID.');
  }
  if (!Number.isInteger(args.perPage) || args.perPage < 1 || args.perPage > 100) {
    throw new Error('--per-page must be an integer between 1 and 100.');
  }
  return args;
}

function printHelp() {
  console.log(`Playpass read-only extractor\n\nUsage:\n  node scripts/cffl-migration/scrape-playpass.mjs [options]\n\nOptions:\n  --schedule-id <id>  Playpass schedule ID (default: ${DEFAULT_SCHEDULE_ID})\n  --source-url <url>  Public Playpass page URL saved in metadata\n  --output <path>     Output directory (default: ${DEFAULT_OUTPUT})\n  --per-page <n>      Records per API page, 1-100 (default: ${PER_PAGE})\n  --help              Show this help\n\nThe extractor uses Playpass' public read endpoints. If the schedule is restricted,\nset PLAYPASS_API_TOKEN to a manager token with read access. Never commit that token.`);
}

function apiHeaders() {
  const headers = {
    Accept: 'application/json',
    'X-Playpass-Api-Version': API_VERSION,
    'Accept-Language': 'en',
  };
  if (process.env.PLAYPASS_API_TOKEN) {
    headers.Authorization = `Bearer ${process.env.PLAYPASS_API_TOKEN}`;
  }
  return headers;
}

async function getJson(url) {
  let lastError;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: apiHeaders(),
        signal: controller.signal,
      });
      const bodyText = await response.text();
      let body;
      try {
        body = bodyText ? JSON.parse(bodyText) : null;
      } catch {
        throw new Error(`Expected JSON from ${url}; received: ${bodyText.slice(0, 300)}`);
      }

      if (!response.ok) {
        const detail = body?.error_description || body?.error || body?.message || response.statusText;
        const error = new Error(`Playpass API returned HTTP ${response.status}: ${detail}`);
        error.status = response.status;
        error.requestId = body?.meta?.request_id;
        // Retrying auth, permission, missing-resource, or validation errors won't help.
        if ([400, 401, 403, 404, 422].includes(response.status)) throw error;
        throw error;
      }
      return { body, status: response.status, url };
    } catch (error) {
      lastError = error;
      const nonRetryable = [400, 401, 403, 404, 422].includes(error.status);
      if (nonRetryable || attempt === MAX_RETRIES) break;
      await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
    } finally {
      clearTimeout(timeout);
    }
  }
  throw lastError;
}

function dataOf(payload) {
  if (!payload || typeof payload !== 'object' || !payload.data) {
    throw new Error('Unexpected Playpass response: missing data object.');
  }
  return payload.data;
}

async function saveJson(directory, filename, value) {
  const destination = path.join(directory, filename);
  await writeFile(destination, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  return destination;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) return printHelp();

  console.log({process: process})

  const outputDirectory = path.resolve(args.output);
  const pagesDirectory = path.join(outputDirectory, 'games-pages');
  await mkdir(pagesDirectory, { recursive: true });

  // const metadata = {
  //   source: 'Playpass public API',
  //   source_page_url: args.sourceUrl,
  //   schedule_id: args.scheduleId,
  //   api_base: API_BASE,
  //   api_version: API_VERSION,
  //   extracted_at: new Date().toISOString(),
  //   extraction_mode: 'read-only',
  //   files: [],
  //   counts: {},
  //   warnings: [],
  //   errors: [],
  // };

  // console.log(`Extracting Playpass schedule ${args.scheduleId}...`);

  // // 1. Schedule metadata (name, format, dates, teams/contestants, attached playoff metadata).
  // const scheduleUrl = `${API_BASE}/schedules/${encodeURIComponent(args.scheduleId)}`;
  // const scheduleResponse = await getJson(scheduleUrl);
  // const scheduleData = dataOf(scheduleResponse.body);
  // await saveJson(outputDirectory, 'schedule.json', scheduleResponse.body);
  // metadata.files.push('schedule.json');
  // metadata.schedule = scheduleData.schedule || null;
  // metadata.schedule_ref = scheduleData.schedule_ref || null;

  // 2. Games. Playpass returns regular schedule games and playoff games in the same response.
  // Both collections have independent pagination metadata, so continue until both are complete.
  // const regularGames = [];
  // const playoffGames = [];
  // let page = 1;
  // let totalRegularPages = 1;
  // let totalPlayoffPages = 1;

  // while (page <= Math.max(totalRegularPages, totalPlayoffPages)) {
  //   if (page > MAX_PAGES) throw new Error(`Stopped after ${MAX_PAGES} pages to avoid an unexpected pagination loop.`);
  //   const query = new URLSearchParams({
  //     status: 'all',
  //     style: 'list',
  //     page: String(page),
  //     per_page: String(args.perPage),
  //   });
  //   const gamesUrl = `${API_BASE}/schedules/${encodeURIComponent(args.scheduleId)}/games?${query}`;
  //   const gamesResponse = await getJson(gamesUrl);
  //   const gamesData = dataOf(gamesResponse.body);

  //   const pageFile = `games-pages/page-${String(page).padStart(3, '0')}.json`;
  //   await saveJson(outputDirectory, pageFile, gamesResponse.body);
  //   metadata.files.push(pageFile);

  //   const regularPage = Array.isArray(gamesData.schedule_games) ? gamesData.schedule_games : [];
  //   const playoffPage = Array.isArray(gamesData.playoff_games) ? gamesData.playoff_games : [];
  //   regularGames.push(...regularPage);
  //   playoffGames.push(...playoffPage);

  //   const regularPagination = gamesResponse.body?.meta?.schedule_games;
  //   const playoffPagination = gamesResponse.body?.meta?.playoff_games;
  //   if (Number.isInteger(regularPagination?.total_pages)) totalRegularPages = Math.max(1, regularPagination.total_pages);
  //   if (Number.isInteger(playoffPagination?.total_pages)) totalPlayoffPages = Math.max(1, playoffPagination.total_pages);

  //   console.log(`  Page ${page}: ${regularPage.length} regular-season games, ${playoffPage.length} playoff games`);
  //   page += 1;
  // }

  // const gamesExtractedAt = new Date().toISOString();
  // await saveJson(outputDirectory, 'fixtures.json', {
  //   source_schedule_id: args.scheduleId,
  //   source_url: args.sourceUrl,
  //   extracted_at: gamesExtractedAt,
  //   games: regularGames,
  // });
  // await saveJson(outputDirectory, 'playoffs.json', {
  //   source_schedule_id: args.scheduleId,
  //   source_url: `${args.sourceUrl}?v=playoffs`,
  //   extracted_at: gamesExtractedAt,
  //   games: playoffGames,
  // });
  // metadata.files.push('fixtures.json', 'playoffs.json');
  // metadata.counts.regular_season_games = regularGames.length;
  // metadata.counts.playoff_games = playoffGames.length;

  // 3. Standings (not every Playpass schedule format supports standings).
  // const standingsUrl = `${API_BASE}/schedules/${encodeURIComponent(args.scheduleId)}/standings`;
  // try {
  //   const standingsResponse = await getJson(standingsUrl);
  //   await saveJson(outputDirectory, 'standings.json', standingsResponse.body);
  //   metadata.files.push('standings.json');
  //   const groups = dataOf(standingsResponse.body).groups;
  //   metadata.counts.standings_groups = Array.isArray(groups) ? groups.length : 0;
  //   metadata.counts.standings_teams = Array.isArray(groups)
  //     ? groups.reduce((total, group) => total + (Array.isArray(group.contestants) ? group.contestants.length : 0), 0)
  //     : 0;
  // } catch (error) {
  //   if ([404, 422].includes(error.status)) {
  //     metadata.warnings.push(`Standings endpoint was not available: ${error.message}`);
  //   } else {
  //     throw error;
  //   }
  // }

  // metadata.completed_at = new Date().toISOString();
  // metadata.counts.pages_downloaded = page - 1;
  // metadata.counts.total_games = regularGames.length + playoffGames.length;
  // metadata.expected_public_counts = EXPECTED_PUBLIC_COUNTS;
  // for (const [key, expected] of Object.entries(EXPECTED_PUBLIC_COUNTS)) {
  //   if (metadata.counts[key] !== expected) {
  //     metadata.warnings.push(`Extracted ${metadata.counts[key]} ${key.replaceAll('_', ' ')}; public page snapshot showed ${expected}. Review pagination and page changes.`);
  //   }
  // }
  // metadata.files.push('extraction-metadata.json');
  // await saveJson(outputDirectory, 'extraction-metadata.json', metadata);

  // console.log('\nExtraction complete.');
  // console.log(`Output: ${outputDirectory}`);
  // console.log(`Regular-season games: ${regularGames.length}`);
  // console.log(`Playoff games: ${playoffGames.length}`);
  // console.log(`Files written: ${metadata.files.length}`);
  // if (metadata.warnings.length) {
  //   console.warn('\nWarnings:');
  //   for (const warning of metadata.warnings) console.warn(`- ${warning}`);
  // }
  // console.log('\nNo FlagStats or Supabase records were changed.');
}

main().catch((error) => {
  console.error(`\nExtraction failed: ${error.message}`);
  if (error.requestId) console.error(`Playpass request ID: ${error.requestId}`);
  console.error('No FlagStats or Supabase records were changed.');
  process.exitCode = 1;
});
