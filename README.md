# GeoFix /llms.txt & AI Search Readiness Toolkit

[![Glama MCP](https://glama.ai/mcp/servers/little7-qaq/geofix-llmstxt-toolkit/badges/score.svg)](https://glama.ai/mcp/servers/little7-qaq/geofix-llmstxt-toolkit)
[![Live Showcase](https://img.shields.io/badge/Live_Samples-GitHub_Pages-0ea5e9)](https://little7-qaq.github.io/geofix-llmstxt-toolkit/)

> **Live Showcase & Sample Audit Report**: https://little7-qaq.github.io/geofix-llmstxt-toolkit/ · **Glama MCP Listing**: https://glama.ai/mcp/servers/little7-qaq/geofix-llmstxt-toolkit · **Run Free on Apify MCP**: https://apify.com/geofix-labs/ecommerce-geo-eaa-autofix-mcp · **中文离线自检包**: https://mbd.pub/o/bread/YZaWm5hpaA==

> Zero-dependency CLI & validator for **2026 Generative Engine Optimization (GEO)** — verifying AI search crawler governance, `/llms.txt` specification compliance, and `Schema.org` structured signals.
> 零依赖的 **2026 生成式引擎优化（GEO）** 命令行检测工具，用于验证 AI 搜索爬虫权限、`/llms.txt` 规范与 `Schema.org` 结构化数据就绪度。

## Quick Start / 快速开始

Requires Node.js 18+ (no `npm install` needed):

```bash
# CLI direct check
node geofix-check.mjs https://example.com

# Local stdio MCP server (Claude Desktop / Cursor / Glama / Smithery)
node mcp-server.mjs
```

### Inspect on Glama

Explore our server listing on **[Glama (`glama.ai/mcp/servers/little7-qaq/geofix-llmstxt-toolkit`)](https://glama.ai/mcp/servers/little7-qaq/geofix-llmstxt-toolkit)** before installing to:
- Browse the server's exposed MCP tools (`check_geo_readiness`) and check its quality & security score.
- Test the server online in your browser using **[MCP Inspector](https://glama.ai/mcp/inspector)**.

## 2026 GEO Readiness Checks / 核心检测维度

1. **AI Search Crawler Governance (`/robots.txt`) / AI 搜索爬虫治理**
   - Checks explicit and wildcard rules for `OAI-SearchBot`, `PerplexityBot`, and `Claude-SearchBot`.
   - 核验 `robots.txt` 中对 `OAI-SearchBot`、`PerplexityBot` 与 `Claude-SearchBot` 的抓取策略，避免误屏蔽 AI 搜索索引。

2. **`/llms.txt` Specification / `/llms.txt` 规范校验**
   - Validates endpoint availability (`HTTP 200`), top-level `# H1` title, concise `> blockquote` summary, and canonical Markdown reference links.
   - 检测 `/llms.txt` 可达性、`# H1` 标题、`> blockquote` 摘要说明与规范 Markdown 链接索引。

3. **Structured Entity Signals (`Schema.org`) / 结构化实体信号**
   - Recommended companion checks for JSON-LD `FAQPage` question-answer pairs and `Organization` `sameAs` authoritative links.
   - 建议配合页面 JSON-LD 中的 `FAQPage` 问答结构与 `Organization` `sameAs` 权威实体链接，提升大模型引用准确率。

## Checklist / GEO 上线检查清单

- [ ] Allow `OAI-SearchBot`, `PerplexityBot`, and `Claude-SearchBot` in `/robots.txt`
- [ ] Publish `/llms.txt` with `# Title`, `> Summary`, and curated documentation links
- [ ] Embed `Schema.org` `Organization` (`sameAs`) and `FAQPage` JSON-LD markup

## License

MIT


---

## Live Tools & Cloud Actors (GeoFix Labs)

- **Apify Store (Cloud & MCP) — E-Commerce GEO & EU EAA Auto-Fix**: https://apify.com/geofix-labs/ecommerce-geo-eaa-autofix-mcp
- **Apify Store (Cloud & MCP) — Apple App Store Reviews & Pain-Point Analyzer**: https://apify.com/geofix-labs/app-store-reviews-pain-analyzer
- **Apify Store (Cloud & MCP) — Shopify Store Intelligence & Pricing Scraper**: https://apify.com/geofix-labs/shopify-store-intelligence-scraper
- **Desktop Offline Edition (中文零基础双击版 + Shopify/WP 教程)**: https://mbd.pub/o/bread/YZaWm5hpaA==
- **Claude Code & WorkBuddy 2026 中文实战避坑指南 (CLAUDE.md / MCP / Skill 开源模板)**: https://little7-qaq.github.io/claude-code-workbuddy-2026-guide/ ([GitHub](https://github.com/little7-qaq/claude-code-workbuddy-2026-guide))
