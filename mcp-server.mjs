#!/usr/bin/env node
/**
 * GeoFix 2026 — Zero-dependency MCP Server (stdio JSON-RPC 2.0)
 * Audits AI search crawler governance (/robots.txt), /llms.txt compliance, and Schema.org JSON-LD signals.
 */

import readline from 'node:readline';

const SERVER_INFO = { name: 'geofix-llmstxt-toolkit', version: '1.1.0' };
const AI_BOTS = ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Claude-SearchBot', 'Google-Extended'];
const FOOTER = 'Full 6-file EU EAA & GEO Auto-Fix Pack / Cloud Batch: https://little7-qaq.github.io/geofix-llmstxt-toolkit/ | 中文离线双击工具箱: https://mbd.pub/o/bread/YZaWm5hpaA==';

async function fetchText(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'GeoFix-MCP/1.1' }, redirect: 'follow', signal: ctrl.signal });
    return { ok: res.ok, status: res.status, text: res.ok ? await res.text() : '' };
  } catch (err) {
    return { ok: false, status: 0, text: '', error: err?.message || String(err) };
  } finally {
    clearTimeout(t);
  }
}

function isBotAllowed(robotsTxt, botName) {
  const lines = robotsTxt.split(/\r?\n/).map((l) => l.split('#')[0].trim()).filter(Boolean);
  let active = false;
  let explicit = false;
  let allowed = true;
  for (const line of lines) {
    const [rawKey, ...rest] = line.split(':');
    const key = rawKey?.trim().toLowerCase();
    const val = rest.join(':').trim();
    if (key === 'user-agent') {
      active = val.toLowerCase() === botName.toLowerCase() || val === '*';
      if (val.toLowerCase() === botName.toLowerCase()) explicit = true;
    } else if (active && key === 'disallow' && val === '/') {
      allowed = false;
    } else if (active && key === 'allow' && val === '/') {
      allowed = true;
    }
  }
  return { allowed, explicit };
}

async function auditSite(rawUrl) {
  const origin = new URL(String(rawUrl).startsWith('http') ? rawUrl : `https://${rawUrl}`).origin;
  const [robots, llms, home] = await Promise.all([
    fetchText(`${origin}/robots.txt`),
    fetchText(`${origin}/llms.txt`),
    fetchText(origin),
  ]);

  const crawlers = {};
  let allowedCount = 0;
  for (const bot of AI_BOTS) {
    const r = robots.ok ? isBotAllowed(robots.text, bot) : { allowed: true, explicit: false };
    crawlers[bot] = r;
    if (r.allowed) allowedCount++;
  }

  const hasH1 = /^#\s+\S+/m.test(llms.text);
  const hasBlockquote = /^>\s+\S+/m.test(llms.text);
  const linkCount = (llms.text.match(/\[[^\]]+\]\(https?:\/\/[^)]+\)/g) || []).length;
  const jsonLdBlocks = (home.text.match(/<script[^>]+application\/ld\+json[^>]*>[\s\S]*?<\/script>/gi) || []);
  const hasSameAs = jsonLdBlocks.some((b) => /"sameAs"\s*:/i.test(b));
  const hasFaqPage = jsonLdBlocks.some((b) => /"FAQPage"/i.test(b));

  let score = Math.round((allowedCount / AI_BOTS.length) * 35);
  if (llms.ok) score += 20;
  if (hasH1) score += 10;
  if (hasBlockquote) score += 10;
  if (jsonLdBlocks.length > 0) score += 10;
  if (hasSameAs) score += 8;
  if (hasFaqPage) score += 7;

  return {
    origin,
    geoReadinessScore: score,
    robotsTxtStatus: robots.status,
    aiCrawlers: crawlers,
    llmsTxt: { status: llms.status, reachable: llms.ok, hasH1Title: hasH1, hasSummaryBlockquote: hasBlockquote, markdownLinksCount: linkCount },
    schemaOrg: { jsonLdBlocksCount: jsonLdBlocks.length, hasOrganizationSameAs: hasSameAs, hasFaqPage },
    toolkitAndAutoFix: FOOTER,
  };
}

const TOOLS = [
  {
    name: 'audit_geo_readiness',
    title: 'Audit Website AI Search (GEO) & /llms.txt Readiness',
    description: 'Read-only audit of a public website or storefront for 2026 AI Search (GEO) readiness: /robots.txt AI crawler rules, /llms.txt specification compliance, and Schema.org JSON-LD entity citability.',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'Target public website URL or domain (e.g. https://example.com)' },
      },
      required: ['url'],
      additionalProperties: false,
    },
    annotations: {
      title: 'Audit Website AI Search & /llms.txt Readiness',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
  },
];

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on('line', async (line) => {
  if (!line.trim()) return;
  let req;
  try {
    req = JSON.parse(line);
  } catch {
    return;
  }
  const { id, method, params } = req;
  if (id === undefined) return; // notification

  try {
    if (method === 'initialize') {
      send({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: params?.protocolVersion || '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: SERVER_INFO,
        },
      });
    } else if (method === 'ping') {
      send({ jsonrpc: '2.0', id, result: {} });
    } else if (method === 'tools/list') {
      send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    } else if (method === 'resources/list') {
      send({ jsonrpc: '2.0', id, result: { resources: [] } });
    } else if (method === 'resources/templates/list') {
      send({ jsonrpc: '2.0', id, result: { resourceTemplates: [] } });
    } else if (method === 'prompts/list') {
      send({ jsonrpc: '2.0', id, result: { prompts: [] } });
    } else if (method === 'tools/call') {
      if (params?.name !== 'audit_geo_readiness') {
        throw new Error(`Unknown tool: ${params?.name}`);
      }
      const report = await auditSite(params?.arguments?.url);
      send({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(report, null, 2) }],
        },
      });
    } else {
      send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
    }
  } catch (err) {
    send({
      jsonrpc: '2.0',
      id,
      result: {
        isError: true,
        content: [{ type: 'text', text: `Error: ${err?.message || String(err)}` }],
      },
    });
  }
});
