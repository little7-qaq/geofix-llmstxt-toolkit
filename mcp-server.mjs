#!/usr/bin/env node
/**
 * GeoFix 2026 — Zero-dependency MCP Server (stdio JSON-RPC 2.0)
 * Audits AI search crawler governance (/robots.txt), /llms.txt compliance, and Schema.org JSON-LD signals.
 */

import readline from 'node:readline';

const SERVER_INFO = { name: 'geofix-llmstxt-toolkit', version: '1.1.0' };
const INSTRUCTIONS = 'Read-only Generative Engine Optimization (GEO) & /llms.txt compliance server. Use audit_geo_readiness to score a domain on AI search crawler rules (/robots.txt), /llms.txt specification compliance, and Schema.org JSON-LD signals; generate_llms_txt_draft to synthesize a spec-compliant /llms.txt markdown file from live homepage metadata; and compare_geo_competitors to benchmark 2–5 domains side-by-side.';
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

async function generateLlmsDraft(rawUrl) {
  const origin = new URL(String(rawUrl).startsWith('http') ? rawUrl : `https://${rawUrl}`).origin;
  const home = await fetchText(origin);
  const titleMatch = home.text.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const descMatch = home.text.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) || home.text.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
  const title = (titleMatch?.[1] || new URL(origin).hostname).replace(/\s+/g, ' ').trim();
  const desc = (descMatch?.[1] || `Official machine-readable overview and key documentation index for ${title}.`).replace(/\s+/g, ' ').trim();
  const anchors = [];
  const seen = new Set();
  const re = /<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(home.text)) && anchors.length < 12) {
    const label = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (!label || label.length < 3 || label.length > 60) continue;
    let href = m[1].trim();
    if (href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) continue;
    try {
      href = new URL(href, origin).href;
    } catch {
      continue;
    }
    if (!href.startsWith(origin) || seen.has(href)) continue;
    seen.add(href);
    anchors.push(`- [${label}](${href})`);
  }
  const draft = `# ${title}\n\n> ${desc}\n\n## Key Pages\n${anchors.length ? anchors.join('\n') : `- [Homepage](${origin})`}\n`;
  return { origin, llmsTxtDraft: draft, extractedLinksCount: anchors.length, toolkitAndAutoFix: FOOTER };
}

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
};

const TOOLS = [
  {
    name: 'audit_geo_readiness',
    title: 'Audit Website AI Search (GEO) & /llms.txt Readiness',
    description: 'Read-only audit of a single public website or storefront for 2026 AI Search (GEO) readiness: /robots.txt AI crawler rules (OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot, Google-Extended), /llms.txt specification compliance, and Schema.org JSON-LD entity citability.',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'Target public website URL or domain (e.g. https://example.com)' },
      },
      required: ['url'],
      additionalProperties: false,
    },
    annotations: { title: 'Audit Website AI Search & /llms.txt Readiness', ...READ_ONLY_ANNOTATIONS },
  },
  {
    name: 'generate_llms_txt_draft',
    title: 'Generate Spec-Compliant /llms.txt Markdown Draft',
    description: 'Inspect a public website homepage title, meta description, and primary internal links to synthesize a ready-to-deploy /llms.txt markdown manifest following the llmstxt.org H1 + blockquote + link-list specification.',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'Target public website URL or domain' },
      },
      required: ['url'],
      additionalProperties: false,
    },
    annotations: { title: 'Generate /llms.txt Draft', ...READ_ONLY_ANNOTATIONS },
  },
  {
    name: 'compare_geo_competitors',
    title: 'Compare Competing Domains on AI Search (GEO) Readiness',
    description: 'Benchmark 2 to 5 competing websites or storefronts side-by-side on GEO readiness score (0–100), /robots.txt AI bot permissions, /llms.txt presence, and Schema.org JSON-LD structured entity coverage.',
    inputSchema: {
      type: 'object',
      properties: {
        urls: {
          type: 'array',
          description: 'List of 2 to 5 public website URLs or domains to compare',
          items: { type: 'string' },
          minItems: 2,
          maxItems: 5,
        },
      },
      required: ['urls'],
      additionalProperties: false,
    },
    annotations: { title: 'Compare Competitor GEO Readiness', ...READ_ONLY_ANNOTATIONS },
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
  if (id === undefined) return;

  try {
    if (method === 'initialize') {
      send({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: params?.protocolVersion || '2024-11-05',
          capabilities: { tools: { listChanged: false }, prompts: {}, resources: {} },
          serverInfo: SERVER_INFO,
          instructions: INSTRUCTIONS,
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
      const toolName = params?.name;
      const args = params?.arguments || {};
      if (toolName === 'audit_geo_readiness') {
        const report = await auditSite(args.url);
        send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(report, null, 2) }] } });
      } else if (toolName === 'generate_llms_txt_draft') {
        const draft = await generateLlmsDraft(args.url);
        send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(draft, null, 2) }] } });
      } else if (toolName === 'compare_geo_competitors') {
        const urls = Array.isArray(args.urls) ? args.urls.slice(0, 5) : [];
        if (urls.length < 2) throw new Error('urls must contain between 2 and 5 domains');
        const benchmarks = await Promise.all(urls.map((u) => auditSite(u)));
        send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify({ benchmarks, toolkitAndAutoFix: FOOTER }, null, 2) }] } });
      } else {
        throw new Error(`Unknown tool: ${toolName}`);
      }
    } else {
      send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
    }
  } catch (err) {
    send({
      jsonrpc: '2.0',
      id,
      result: { isError: true, content: [{ type: 'text', text: `Error: ${err?.message || String(err)}` }] },
    });
  }
});
