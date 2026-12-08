---
name: geofix-llmstxt-audit
description: Audit any website or e-commerce storefront for 2026 Generative Engine Optimization (GEO), AI search crawler permissions (OAI-SearchBot, PerplexityBot, Claude-SearchBot), /llms.txt specification compliance, and Schema.org structured entity signals.
---

# GeoFix /llms.txt & AI Search Readiness Skill

Use this skill when the user asks to check whether a website, SaaS landing page, or Shopify/WordPress storefront is visible to AI search engines (ChatGPT Search, Perplexity, Claude) or compliant with the `/llms.txt` standard.

## Quick Run (Zero Dependencies, Node.js 18+)

Run the bundled CLI script against the target URL:

```bash
node geofix-check.mjs https://example.com
```

## Audit Checklist

1. **AI Search Crawler Governance (`/robots.txt`)**:
   - Confirm `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, and `Claude-SearchBot` are not blocked by wildcard or explicit `Disallow: /` rules.
2. **`/llms.txt` Standard Index**:
   - Verify `https://<domain>/llms.txt` returns `HTTP 200` with `text/plain` or `text/markdown`, starting with `# Brand/Site Name`, a `> concise summary`, and canonical Markdown links.
3. **Structured Entity Citability (`Schema.org` JSON-LD)**:
   - Check for `Organization` with `sameAs` official profile links and `FAQPage` Q&A blocks for direct answer extraction.
