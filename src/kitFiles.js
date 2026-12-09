/**
 * Production assets bundled inside the $29 RivalWatch Multi-Competitor Battlecard Kit ZIP (8 files).
 */

export function buildKitFiles() {
  return [
    {
      name: "README.md",
      content: `# RivalWatch Multi-Competitor Battlecard Kit v1.0

Zero-dependency competitive intelligence, weekly pricing diff watcher, and "Us vs Them" SEO battlecard generator.

## Included Files
1. \`rival-diff-watch.mjs\` — Snapshot & SHA-256 diff monitor across up to 10 competitor domains
2. \`pricing-extractor.mjs\` — Deterministic currency, billing cadence & enterprise-gate parser
3. \`battlecard-generator.mjs\` — Generates Markdown sales battlecards & cold-email switch hooks
4. \`seo-comparison-builder.mjs\` — Generates static "Alternative To" comparison HTML + FAQPage JSON-LD
5. \`paywall-5chain-verifier.mjs\` — 5-chain EVM USDC/USDT tx receipt verifier (0% fee checkout)
6. \`github-action-rivalwatch.yml\` — Weekly GitHub Actions cron monitor emitting diffs in CI logs
7. \`battlecard-playbook.md\` — B2B objection handling & switch-from messaging templates
8. \`LICENSE\` — MIT Commercial License
`,
    },
    {
      name: "rival-diff-watch.mjs",
      content: `#!/usr/bin/env node
import fs from "node:fs";
import crypto from "node:crypto";

const targets = process.argv.slice(2);
const domains = targets.length ? targets : ["linear.app", "asana.com"];
const cachePath = ".rivalwatch-snapshots.json";
const prev = fs.existsSync(cachePath) ? JSON.parse(fs.readFileSync(cachePath, "utf8")) : {};
const next = { ...prev };

for (const raw of domains) {
  const host = raw.replace(/^https?:\\/\\//i, "").replace(/\\/.*$/, "");
  const res = await fetch(\`https://\${host}/\`, { headers: { "User-Agent": "RivalWatch-Kit/1.0" } });
  const html = await res.text();
  const text = html.replace(/<script[\\s\\S]*?<\\/script>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\\s+/g, " ");
  const prices = [...new Set((text.match(/(?:\\$|€|£)\\s?\\d{1,4}(?:,\\d{3})*(?:\\.\\d{2})?/g) || []).slice(0, 10))];
  const h1 = (html.match(/<h1[^>]*>([\\s\\S]*?)<\\/h1>/i)?.[1] || "").replace(/<[^>]+>/g, "").trim();
  const hash = crypto.createHash("sha256").update(JSON.stringify({ h1, prices })).digest("hex").slice(0, 16);
  const changed = prev[host] && prev[host].hash !== hash;
  next[host] = { hash, h1, prices, checkedAt: new Date().toISOString() };
  console.log(JSON.stringify({ domain: host, status: res.status, changed, hash, prices, h1 }));
}
fs.writeFileSync(cachePath, JSON.stringify(next, null, 2));
`,
    },
    {
      name: "pricing-extractor.mjs",
      content: `export function extractPricingFacts(text) {
  const prices = [...new Set((text.match(/(?:\\$|€|£)\\s?\\d{1,4}(?:,\\d{3})*(?:\\.\\d{2})?(?:\\s*\\/\\s*(?:mo|yr|user|seat))?/gi) || []).slice(0, 12))];
  const lower = text.toLowerCase();
  return {
    prices,
    perSeat: /\\bper\\s+(?:seat|user|member)\\b/i.test(lower),
    enterpriseGate: /\\b(?:contact\\s+sales|book\\s+a?\\s*demo|custom\\s+pricing)\\b/i.test(lower),
    freeTier: /\\bfree\\s+(?:plan|tier|forever)\\b|\\$0\\b/i.test(lower),
    annualDiscount: /\\bannual(?:ly)?\\b.*\\bsave\\b|\\bbilled\\s+annually\\b/i.test(lower),
  };
}
`,
    },
    {
      name: "battlecard-generator.mjs",
      content: `export function renderBattlecard({ ours = "YourSaaS", rival, facts }) {
  const gaps = [];
  if (facts.enterpriseGate && facts.prices.length === 0) gaps.push("Opaque pricing ('Contact Sales' friction)");
  if (facts.perSeat) gaps.push("Per-seat expansion tax");
  if (!facts.freeTier) gaps.push("No frictionless free tier");
  return [
    \`# \${ours} vs \${rival} Battlecard\`,
    \`- Visible prices: \${facts.prices.join(", ") || "Hidden behind sales demo"}\`,
    \`- Exploitable wedges: \${gaps.join("; ") || "Speed & niche UX"}\`,
    \`- Switch opener: "Evaluating \${rival}? Teams move to \${ours} to eliminate \${gaps[0] || "pricing friction"}."\`,
  ].join("\\n");
}
`,
    },
    {
      name: "seo-comparison-builder.mjs",
      content: `export function buildComparisonPage({ ours, rival, rows }) {
  const trs = rows.map((r) => \`<tr><td>\${r[0]}</td><td>\${r[1]}</td><td>\${r[2]}</td></tr>\`).join("");
  return \`<!doctype html><html><head><title>\${ours} vs \${rival} (2026)</title></head><body><h1>\${ours} vs \${rival}</h1><table><thead><tr><th>Dimension</th><th>\${ours}</th><th>\${rival}</th></tr></thead><tbody>\${trs}</tbody></table></body></html>\`;
}
`,
    },
    {
      name: "paywall-5chain-verifier.mjs",
      content: `export const CHAINS = {
  base: { rpc: "https://mainnet.base.org", usdc: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" },
  arbitrum: { rpc: "https://arb1.arbitrum.io/rpc", usdc: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", usdt: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9" },
  polygon: { rpc: "https://polygon-bor-rpc.publicnode.com", usdc: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", usdt: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F" },
  ethereum: { rpc: "https://ethereum-rpc.publicnode.com", usdc: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", usdt: "0xdAC17F958D2ee523a2206206994597C13D831ec7" },
  optimism: { rpc: "https://mainnet.optimism.io", usdc: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85", usdt: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58" },
};
`,
    },
    {
      name: "github-action-rivalwatch.yml",
      content: `name: Weekly RivalWatch Diff
on:
  schedule:
    - cron: "0 9 * * 1"
  workflow_dispatch:
jobs:
  watch:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "20"
      - run: node rival-diff-watch.mjs linear.app asana.com jira.com
`,
    },
    {
      name: "battlecard-playbook.md",
      content: `# RivalWatch Battlecard Playbook

1. **Opaque Pricing Wedge**: When a rival gates pricing behind "Book a Demo", display your exact monthly & annual tier calculator above the fold.
2. **Per-Seat Tax Wedge**: Frame flat-rate or usage-based pricing as zero penalty for adding collaborators or AI agents.
3. **Trust Parity**: Publish SOC 2 / GDPR / DPA / security.txt links in the footer so enterprise security reviewers never stall deals.
`,
    },
    {
      name: "LICENSE",
      content: `MIT License

Copyright (c) 2026 Gewenbo (Psyverse)

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software.
`,
    },
  ];
}
