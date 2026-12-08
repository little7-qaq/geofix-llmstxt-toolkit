#!/usr/bin/env node
/**
 * geofix-check.mjs — Zero-dependency 2026 GEO readiness checker
 * Usage: node geofix-check.mjs https://example.com
 */

const rawUrl = process.argv[2];
if (!rawUrl) {
  console.error('Usage: node geofix-check.mjs <https://domain.com>');
  process.exit(1);
}

const origin = new URL(rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`).origin;
const AI_BOTS = ['OAI-SearchBot', 'PerplexityBot', 'Claude-SearchBot'];

async function fetchText(url) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'GeoFix-Checker/1.0' } });
    return { ok: res.ok, status: res.status, text: res.ok ? await res.text() : '' };
  } catch (err) {
    return { ok: false, status: 0, text: '', error: err.message };
  }
}

function isBotAllowed(robotsTxt, botName) {
  const lines = robotsTxt.split(/\r?\n/).map((l) => l.split('#')[0].trim()).filter(Boolean);
  let active = false;
  let sawAgentRule = false;
  let allowed = true;
  for (const line of lines) {
    const [rawKey, ...rest] = line.split(':');
    const key = rawKey?.trim().toLowerCase();
    const val = rest.join(':').trim();
    if (key === 'user-agent') {
      active = val.toLowerCase() === botName.toLowerCase() || val === '*';
      if (val.toLowerCase() === botName.toLowerCase()) sawAgentRule = true;
    } else if (active && key === 'disallow' && val === '/') {
      allowed = false;
    } else if (active && key === 'allow' && val === '/') {
      allowed = true;
    }
  }
  return { allowed, explicit: sawAgentRule };
}

const [robots, llms] = await Promise.all([
  fetchText(`${origin}/robots.txt`),
  fetchText(`${origin}/llms.txt`),
]);

let score = 0;
console.log(`\nGeoFix 2026 GEO Readiness Report — ${origin}\n${'='.repeat(52)}`);

console.log(`\n[1] AI Search Crawler Governance (/robots.txt — HTTP ${robots.status})`);
for (const bot of AI_BOTS) {
  const { allowed, explicit } = robots.ok ? isBotAllowed(robots.text, bot) : { allowed: false, explicit: false };
  if (allowed) score += 15;
  console.log(`  - ${bot.padEnd(18)}: ${allowed ? 'ALLOWED' : 'BLOCKED'}${explicit ? ' (explicit)' : ''}`);
}

const hasH1 = /^#\s+\S+/m.test(llms.text);
const hasBlockquote = /^>\s+\S+/m.test(llms.text);
const linkCount = (llms.text.match(/\[[^\]]+\]\(https?:\/\/[^)]+\)/g) || []).length;

if (llms.ok) score += 25;
if (hasH1) score += 15;
if (hasBlockquote) score += 15;

console.log(`\n[2] /llms.txt Spec Check (HTTP ${llms.status})`);
console.log(`  - File reachable    : ${llms.ok ? 'PASS' : 'FAIL'}`);
console.log(`  - H1 title (# ...)  : ${hasH1 ? 'PASS' : 'FAIL'}`);
console.log(`  - Summary (> ...)   : ${hasBlockquote ? 'PASS' : 'FAIL'}`);
console.log(`  - Markdown links    : ${linkCount}`);
console.log(`\nGEO Readiness Score : ${score}/100`);
console.log(`Auto-Fix Pack & Full EU EAA Audit: https://little7-qaq.github.io/geofix-llmstxt-toolkit/ | 中文离线工具箱: https://mbd.pub/o/bread/YZaWm5hpaA==\n`);
