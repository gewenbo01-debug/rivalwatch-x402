/**
 * Streamable HTTP + stdio MCP Server for RivalWatch x402 (4 read-only annotated tools).
 */

import { SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import { compareCompetitors, probeSingleCompetitor } from "./rivalEngine.js";

const READONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
};

export const MCP_TOOLS = [
  {
    name: "compare_competitors",
    description:
      "Compare up to 3 competitor domains concurrently (plus optional own domain): extracts H1 positioning, pricing tiers, enterprise demo gates, trust badges, and snapshot hashes.",
    annotations: READONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["rivals"],
      properties: {
        rivals: {
          type: "string",
          description: "Comma-separated competitor domains (1 to 3, e.g. linear.app,asana.com)",
        },
        ours: {
          type: "string",
          description: "Optional own product domain for side-by-side contrast",
        },
      },
    },
  },
  {
    name: "extract_pricing_tiers",
    description:
      "Probe a single SaaS competitor homepage and /pricing route to extract visible currency tiers, per-seat vs usage model, free tier/trial, and enterprise sales gating.",
    annotations: READONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["domain"],
      properties: {
        domain: { type: "string", description: "Target competitor domain (e.g. stripe.com)" },
      },
    },
  },
  {
    name: "generate_sales_battlecard",
    description:
      "Build a complete Markdown sales battlecard, vulnerability wedges, outbound hooks, and 'Us vs Them' SEO comparison outline for 1 to 3 rivals.",
    annotations: READONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["rivals"],
      properties: {
        rivals: { type: "string", description: "Comma-separated competitor domains (e.g. vercel.com,railway.app)" },
        ours: { type: "string", description: "Optional own domain (e.g. fly.io)" },
      },
    },
  },
  {
    name: "snapshot_rival_fingerprint",
    description:
      "Generate a deterministic SHA-256 snapshot hash of a competitor's H1, headlines, pricing tiers, and trust badges for automated weekly diff tracking.",
    annotations: READONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["domain"],
      properties: {
        domain: { type: "string", description: "Target competitor domain (e.g. supabase.com)" },
      },
    },
  },
];

export async function handleMcpRequest(body, deps = {}) {
  if (!body || typeof body !== "object") {
    return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid JSON-RPC request" } };
  }

  const { id = null, method, params = {} } = body;
  const fetchFn = deps.fetchFn || fetch;
  const resolveDns = deps.resolveDns !== false;

  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2025-03-26",
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: SERVICE_NAME, title: SERVICE_ID, version: SERVICE_VERSION },
      },
    };
  }

  if (method === "notifications/initialized" || method === "ping") {
    return { jsonrpc: "2.0", id, result: {} };
  }

  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } };
  }

  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments || {};

    try {
      let payload;
      if (toolName === "compare_competitors" || toolName === "generate_sales_battlecard") {
        const res = await compareCompetitors(
          { rivals: args.rivals || args.domain, ours: args.ours || "" },
          { fetchFn, resolveDns }
        );
        payload =
          toolName === "compare_competitors"
            ? {
                auditedAt: res.auditedAt,
                rivalsCompared: res.rivalsCompared,
                rivals: res.rivals,
                wedges: res.wedges,
              }
            : res;
      } else if (toolName === "extract_pricing_tiers") {
        const p = await probeSingleCompetitor(args.domain || args.url, { fetchFn, resolveDns });
        payload = {
          domain: p.domain,
          pricingModel: p.pricingModel,
          samplePrices: p.samplePrices,
          hasFreeTier: p.hasFreeTier,
          hasFreeTrial: p.hasFreeTrial,
          hasPerSeat: p.hasPerSeat,
          hasUsageBased: p.hasUsageBased,
          hasEnterpriseGate: p.hasEnterpriseGate,
          pricingPageStatus: p.pricingPageStatus,
          vulnerabilities: p.vulnerabilities,
        };
      } else if (toolName === "snapshot_rival_fingerprint") {
        const p = await probeSingleCompetitor(args.domain || args.url, { fetchFn, resolveDns });
        payload = {
          domain: p.domain,
          snapshotHash: p.snapshotHash,
          title: p.title,
          h1: p.h1,
          pricingModel: p.pricingModel,
          samplePrices: p.samplePrices,
          trustSignals: p.trustSignals,
        };
      } else {
        return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown MCP tool: ${toolName}` } };
      }

      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
          structuredContent: payload,
        },
      };
    } catch (err) {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          isError: true,
          content: [{ type: "text", text: `Error: ${err.message}` }],
        },
      };
    }
  }

  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
}
