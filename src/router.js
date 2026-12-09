/**
 * Unified HTTP Router for RivalWatch x402 (Vercel Serverless + Node HTTP).
 * Supports GET, HEAD, POST, OPTIONS cleanly. Paid endpoint accepts both GET and POST (402-first).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CANONICAL_URL, COMPARE_SLUGS, PRICING, SERVICE_ID, SERVICE_VERSION } from "./config.js";
import {
  buildAgentCard,
  buildLlmsTxt,
  buildMcpDiscovery,
  buildOpenApiSpec,
  buildRobotsTxt,
  buildSitemapXml,
  buildX402Discovery,
} from "./discovery.js";
import { handleMcpRequest } from "./mcp.js";
import { renderBadgeSvg, renderGuidePage, renderHomePage, renderReportPage } from "./pages.js";
import { compareCompetitors, parseRivalList } from "./rivalEngine.js";
import { assertSafePublicUrl } from "./ssrf.js";
import { buildZipBuffer, getKitManifest, verifyOnChainStablecoinOrder, verifyOrderToken } from "./txVerifier.js";
import { buildPaymentRequiredBody, encodeBase64Json, verifyAndSettleX402 } from "./x402.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ICON_PATH = path.resolve(__dirname, "../public/icon.svg");
const OG_IMAGE_PATH = path.resolve(__dirname, "../public/og.png");

function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, PAYMENT-SIGNATURE, X-PAYMENT, Authorization, Mcp-Session-Id",
    "Access-Control-Expose-Headers": "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT-RESPONSE",
    ...extra,
  };
}

function sendJson(res, status, data, extraHeaders = {}, isHead = false) {
  res.writeHead(status, corsHeaders({ "Content-Type": "application/json; charset=utf-8", ...extraHeaders }));
  res.end(isHead ? undefined : JSON.stringify(data, null, 2));
}

function sendText(res, status, text, contentType = "text/plain; charset=utf-8", isHead = false) {
  res.writeHead(status, corsHeaders({ "Content-Type": contentType }));
  res.end(isHead ? undefined : text);
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function getBaseUrl(req) {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  if (!host) return CANONICAL_URL;
  const proto =
    req.headers["x-forwarded-proto"] ||
    (String(host).startsWith("127.0.0.1") || String(host).startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function routeRequest(req, res, deps = {}) {
  const rawMethod = String(req.method || "GET").toUpperCase();
  if (rawMethod === "OPTIONS") {
    res.writeHead(204, corsHeaders());
    return res.end();
  }
  const isHead = rawMethod === "HEAD";
  const method = isHead ? "GET" : rawMethod;

  const fetchFn = deps.fetchFn || fetch;
  const resolveDns = deps.resolveDns !== false;
  const baseUrl = getBaseUrl(req);
  const urlObj = new URL(req.url || "/", baseUrl);
  const pathname = urlObj.pathname;
  const query = Object.fromEntries(urlObj.searchParams.entries());

  if (pathname === "/icon.svg" && method === "GET") {
    return sendText(res, 200, fs.readFileSync(ICON_PATH, "utf8"), "image/svg+xml; charset=utf-8", isHead);
  }

  if (pathname === "/og.png" && method === "GET" && fs.existsSync(OG_IMAGE_PATH)) {
    res.writeHead(200, corsHeaders({ "Content-Type": "image/png" }));
    return res.end(isHead ? undefined : fs.readFileSync(OG_IMAGE_PATH));
  }

  if (pathname === "/api/health" && method === "GET") {
    return sendJson(res, 200, { ok: true, service: SERVICE_ID, version: SERVICE_VERSION }, {}, isHead);
  }

  if ((pathname === "/.well-known/x402.json" || pathname === "/.well-known/x402" || pathname === "/api/x402/catalog") && method === "GET") {
    return sendJson(res, 200, buildX402Discovery(baseUrl), {}, isHead);
  }

  if (pathname === "/.well-known/mcp.json" && method === "GET") {
    return sendJson(res, 200, buildMcpDiscovery(baseUrl), {}, isHead);
  }

  if ((pathname === "/.well-known/agent-card.json" || pathname === "/.well-known/agent.json") && method === "GET") {
    return sendJson(res, 200, buildAgentCard(baseUrl), {}, isHead);
  }

  if (pathname === "/openapi.json" && method === "GET") {
    return sendJson(res, 200, buildOpenApiSpec(baseUrl), {}, isHead);
  }

  if (pathname === "/llms.txt" && method === "GET") {
    return sendText(res, 200, buildLlmsTxt(baseUrl), "text/plain; charset=utf-8", isHead);
  }

  if (pathname === "/robots.txt" && method === "GET") {
    return sendText(res, 200, buildRobotsTxt(baseUrl), "text/plain; charset=utf-8", isHead);
  }

  if (pathname === "/sitemap.xml" && method === "GET") {
    return sendText(res, 200, buildSitemapXml(baseUrl), "application/xml; charset=utf-8", isHead);
  }

  if (pathname === "/api/kit-manifest" && method === "GET") {
    return sendJson(res, 200, getKitManifest(), {}, isHead);
  }

  if (pathname === "/api/compare" && method === "GET") {
    const rivals = query.rivals || query.url || "linear.app,asana.com";
    const ours = query.ours || "";
    try {
      const result = await compareCompetitors({ rivals, ours }, { fetchFn, resolveDns });
      return sendJson(
        res,
        200,
        {
          auditedAt: result.auditedAt,
          rivalsCompared: result.rivalsCompared,
          rivals: result.rivals,
          wedges: result.wedges,
          upgradeForFullBattlecard: `${baseUrl}/api/battlecard?rivals=${encodeURIComponent(rivals)}`,
        },
        {},
        isHead
      );
    } catch (err) {
      return sendJson(res, 400, { error: "bad_request", message: err.message }, {}, isHead);
    }
  }

  if (pathname === "/api/battlecard" && (method === "GET" || method === "POST")) {
    let bodyObj = {};
    if (method === "POST") {
      try {
        bodyObj = await readJsonBody(req);
      } catch {
        bodyObj = {};
      }
    }
    const rivalsRaw = bodyObj.rivals || bodyObj.url || query.rivals || query.url || "";
    const oursRaw = bodyObj.ours || query.ours || "";

    const resourceUrl = `${baseUrl}/api/battlecard`;
    const description =
      "Full multi-competitor pricing matrix, vulnerability wedges, SEO comparison outline & Markdown sales battlecard ($0.02 Base USDC).";
    const challenge = buildPaymentRequiredBody({
      amountAtomic: PRICING.battlecardAtomic,
      resourceUrl,
      description,
    });

    const settle = await verifyAndSettleX402({
      headers: req.headers,
      amountAtomic: PRICING.battlecardAtomic,
      resourceUrl,
      description,
      fetchFn,
      preVerifyFn: async () => {
        const list = parseRivalList(rivalsRaw);
        if (list.length === 0) {
          return {
            ok: false,
            reason: "missing_rivals",
            detail: "Provide 1 to 3 competitor domains via ?rivals=linear.app,asana.com or JSON { rivals }.",
            statusCode: 400,
          };
        }
        try {
          for (const target of list) await assertSafePublicUrl(target, { resolveDns });
          if (oursRaw && String(oursRaw).trim()) await assertSafePublicUrl(oursRaw, { resolveDns });
          return { ok: true };
        } catch (err) {
          return { ok: false, reason: "unsafe_or_invalid_target", detail: err.message, statusCode: 400 };
        }
      },
    });

    if (!settle.ok) {
      if (settle.statusCode === 400) {
        return sendJson(res, 400, { error: settle.reason, message: settle.detail }, {}, isHead);
      }
      const b64 = encodeBase64Json(challenge);
      return sendJson(
        res,
        402,
        { ...challenge, paymentError: settle.reason },
        { "PAYMENT-REQUIRED": b64 },
        isHead
      );
    }

    try {
      const result = await compareCompetitors({ rivals: rivalsRaw, ours: oursRaw }, { fetchFn, resolveDns });
      const receiptB64 = encodeBase64Json(settle.settlement || { ok: true, txHash: settle.txHash });
      return sendJson(
        res,
        200,
        {
          paid: true,
          payer: settle.payer,
          txHash: settle.txHash,
          ...result,
        },
        {
          "PAYMENT-RESPONSE": receiptB64,
          "X-PAYMENT-RESPONSE": receiptB64,
        },
        isHead
      );
    } catch (err) {
      return sendJson(res, 400, { error: "battlecard_failed", message: err.message }, {}, isHead);
    }
  }

  if (pathname === "/api/verify-tx" && method === "POST") {
    let bodyObj;
    try {
      bodyObj = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { verified: false, error: "Invalid JSON body" });
    }
    const result = await verifyOnChainStablecoinOrder({
      txHash: bodyObj.txHash,
      chain: bodyObj.chain || "base",
      minAmountUsd: PRICING.kitUsd,
      fetchFn,
    });
    return sendJson(res, result.verified ? 200 : 400, result);
  }

  if (pathname === "/api/download-kit" && method === "GET") {
    const check = verifyOrderToken(query.token || "");
    if (!check.valid) {
      return sendJson(res, 403, { error: "invalid_order_token", reason: check.reason }, {}, isHead);
    }
    const zip = buildZipBuffer();
    res.writeHead(
      200,
      corsHeaders({
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="rivalwatch-battlecard-kit-v1.0.zip"',
        "Content-Length": String(zip.length),
      })
    );
    return res.end(isHead ? undefined : zip);
  }

  if (pathname === "/mcp" && method === "POST") {
    let bodyObj;
    try {
      bodyObj = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    }
    const mcpRes = await handleMcpRequest(bodyObj, { fetchFn, resolveDns });
    return sendJson(res, 200, mcpRes);
  }

  if (pathname === "/badge.svg" && method === "GET") {
    const rivalsRaw = query.rivals || "linear.app,asana.com";
    let wedgesCount = 4;
    let label = parseRivalList(rivalsRaw).join(" vs ") || "rivals";
    if (!isHead) {
      try {
        const resData = await compareCompetitors({ rivals: rivalsRaw }, { fetchFn, resolveDns });
        wedgesCount = resData.wedges.length;
        label = resData.rivals.map((r) => r.domain).join(" vs ");
      } catch {
        // Fallback label if target unreachable
      }
    }
    return sendText(res, 200, renderBadgeSvg({ rivalsLabel: label, wedgesCount }), "image/svg+xml; charset=utf-8", isHead);
  }

  if ((pathname === "/report" || pathname.startsWith("/report/")) && method === "GET") {
    const rivalsRaw = query.rivals || "linear.app,asana.com";
    const oursRaw = query.ours || "";
    try {
      const result = await compareCompetitors({ rivals: rivalsRaw, ours: oursRaw }, { fetchFn, resolveDns });
      return sendText(res, 200, renderReportPage(result), "text/html; charset=utf-8", isHead);
    } catch (err) {
      return sendJson(res, 400, { error: "report_error", message: err.message }, {}, isHead);
    }
  }

  if (pathname.startsWith("/compare/") && method === "GET") {
    const slug = pathname.replace("/compare/", "").replace(/\/$/, "");
    const guide = COMPARE_SLUGS.find((g) => g.slug === slug);
    if (!guide) return sendJson(res, 404, { error: "guide_not_found" }, {}, isHead);
    return sendText(res, 200, renderGuidePage(guide), "text/html; charset=utf-8", isHead);
  }

  if (pathname === "/" && method === "GET") {
    const manifest = getKitManifest();
    return sendText(res, 200, renderHomePage({ manifest }), "text/html; charset=utf-8", isHead);
  }

  return sendJson(res, 404, { error: "not_found", path: pathname }, {}, isHead);
}
