/**
 * Machine-readable discovery documents: x402, MCP, A2A Agent Card, OpenAPI, llms.txt, robots.txt & sitemap.xml.
 */

import {
  CANONICAL_URL,
  COMPARE_SLUGS,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import { buildPaymentRequiredBody } from "./x402.js";

export function buildX402Discovery(baseUrl = CANONICAL_URL) {
  const paidChallenge = buildPaymentRequiredBody({
    amountAtomic: PRICING.battlecardAtomic,
    resourceUrl: `${baseUrl}/api/battlecard`,
    description:
      "Live multi-competitor pricing, positioning diff, vulnerability wedges, SEO comparison matrix & sales battlecard ($0.02 Base USDC).",
  });

  return {
    x402Version: 2,
    service: SERVICE_NAME,
    serviceId: SERVICE_ID,
    version: SERVICE_VERSION,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    resources: [
      `${baseUrl}/api/battlecard`,
      `${baseUrl}/api/compare`,
      `${baseUrl}/api/kit-manifest`,
    ],
    accepts: paidChallenge.accepts,
    extensions: paidChallenge.extensions,
    mcp: `${baseUrl}/mcp`,
    agentCard: `${baseUrl}/.well-known/agent-card.json`,
    openapi: `${baseUrl}/openapi.json`,
    llms: `${baseUrl}/llms.txt`,
  };
}

export function buildMcpDiscovery(baseUrl = CANONICAL_URL) {
  return {
    $schema: "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
    name: SERVICE_ID,
    title: SERVICE_NAME,
    version: SERVICE_VERSION,
    description:
      "Zero-API-key multi-competitor pricing, positioning diff, vulnerability wedge & sales battlecard engine.",
    url: baseUrl,
    remotes: [
      {
        type: "streamable-http",
        url: `${baseUrl}/mcp`,
      },
    ],
  };
}

export function buildAgentCard(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_NAME,
    description:
      "Autonomous multi-competitor watch & sales battlecard agent. Probes up to 3 rival websites and /pricing routes concurrently, extracts pricing models, enterprise gates, trust badges & SHA-256 snapshot hashes, and outputs tactical wedges + sales battlecards.",
    url: `${baseUrl}/api/battlecard`,
    version: SERVICE_VERSION,
    provider: {
      organization: "Psyverse",
      url: "https://psyverse.fun",
    },
    documentationUrl: `${baseUrl}/llms.txt`,
    capabilities: {
      streaming: false,
      pushNotifications: false,
    },
    defaultInputModes: ["application/json", "text/plain"],
    defaultOutputModes: ["application/json"],
    skills: [
      {
        id: "competitor-watch-battlecard",
        name: "Competitor Watch & Sales Battlecard",
        description:
          "Compare up to 3 competitor domains live, extract pricing tiers, detect enterprise gating & trust gaps, and generate a Markdown battlecard + cold outreach hooks.",
        tags: ["competitor-watch", "battlecard", "pricing-diff", "saas-pmm", "sales-agent"],
        examples: ["linear.app,asana.com", "stripe.com,paddle.com,lemonsqueezy.com"],
      },
    ],
    payment: {
      protocol: "x402",
      priceUsd: PRICING.battlecardUsd,
      network: "eip155:8453",
      asset: "USDC",
      payTo: PAY_TO_ADDRESS,
    },
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  return {
    openapi: "3.1.0",
    info: {
      title: `${SERVICE_NAME} API`,
      version: SERVICE_VERSION,
      description:
        "Zero-API-key multi-competitor pricing, positioning diff, vulnerability wedge & sales battlecard API.",
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: { summary: "Health check", responses: { 200: { description: "Service healthy" } } },
      },
      "/api/compare": {
        get: {
          summary: "Free live multi-competitor preview (up to 3 rivals)",
          parameters: [
            { name: "rivals", in: "query", required: false, schema: { type: "string", example: "linear.app,asana.com" } },
            { name: "ours", in: "query", required: false, schema: { type: "string", example: "plane.so" } },
          ],
          responses: { 200: { description: "Live competitor matrix & wedges" } },
        },
      },
      "/api/battlecard": {
        get: {
          summary: "Paid x402 full multi-competitor battlecard & SEO matrix ($0.02 Base USDC)",
          parameters: [
            { name: "rivals", in: "query", required: true, schema: { type: "string", example: "linear.app,asana.com" } },
            { name: "ours", in: "query", required: false, schema: { type: "string", example: "plane.so" } },
          ],
          responses: {
            200: { description: "Settled full battlecard JSON + Markdown" },
            402: { description: "x402 Payment Required ($0.02 Base USDC)" },
          },
        },
        post: {
          summary: "Paid x402 full multi-competitor battlecard via POST ($0.02 Base USDC)",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["rivals"],
                  properties: {
                    rivals: { type: "string", example: "linear.app,asana.com" },
                    ours: { type: "string", example: "plane.so" },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Settled full battlecard JSON + Markdown" },
            402: { description: "x402 Payment Required ($0.02 Base USDC)" },
          },
        },
      },
      "/api/kit-manifest": {
        get: { summary: "Inspect $29 RivalWatch Multi-Competitor Battlecard Kit ZIP manifest", responses: { 200: { description: "Manifest JSON" } } },
      },
      "/api/verify-tx": {
        post: { summary: "Verify 5-chain USDC/USDT tx hash to issue kit download token", responses: { 200: { description: "Verified order token" } } },
      },
      "/mcp": {
        post: { summary: "Streamable HTTP MCP server (4 read-only annotated tools)", responses: { 200: { description: "JSON-RPC 2.0 MCP response" } } },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# ${SERVICE_NAME}
> Zero-API-key multi-competitor pricing, positioning diff & sales battlecard engine ($0.02 Base USDC via x402, or $29 self-hosted kit).

## Endpoints
- Free Live Preview: GET ${baseUrl}/api/compare?rivals=linear.app,asana.com
- Paid x402 Battlecard ($0.02 Base USDC): GET/POST ${baseUrl}/api/battlecard?rivals=linear.app,asana.com
- MCP Server (Streamable HTTP): POST ${baseUrl}/mcp
- A2A Agent Card: ${baseUrl}/.well-known/agent-card.json
- OpenAPI Spec: ${baseUrl}/openapi.json
- Shareable Report: ${baseUrl}/report?rivals=linear.app,asana.com
- Dynamic README Badge: ${baseUrl}/badge.svg?rivals=linear.app,asana.com
- $29 Battlecard Kit Checkout: ${baseUrl}/#checkout
`;
}

export function buildRobotsTxt(baseUrl = CANONICAL_URL) {
  return `User-agent: *
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: GPTBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: ClaudeBot
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`;
}

export function buildSitemapXml(baseUrl = CANONICAL_URL) {
  const urls = [
    `${baseUrl}/`,
    `${baseUrl}/report`,
    ...COMPARE_SLUGS.map((g) => `${baseUrl}/compare/${g.slug}`),
  ];
  const items = urls
    .map((loc) => `  <url><loc>${loc}</loc><changefreq>weekly</changefreq></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`;
}
