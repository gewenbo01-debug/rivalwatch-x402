/**
 * RivalWatch x402 Core Multi-Competitor Pricing, Positioning & Battlecard Engine.
 * SSRF-hardened, zero API keys, deterministic extraction + tactical wedge synthesis.
 */

import crypto from "node:crypto";
import { assertSafePublicUrl } from "./ssrf.js";

const REQUEST_TIMEOUT_MS = 4800;
const MAX_HTML_BYTES = 220 * 1024;

function stripHtmlText(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeEntities(str) {
  return String(str || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTagTexts(html, tag, limit = 6) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "gi");
  const out = [];
  let m;
  while ((m = re.exec(html)) !== null && out.length < limit) {
    const clean = decodeEntities(m[1].replace(/<[^>]+>/g, " "));
    if (clean && clean.length >= 3 && clean.length <= 220) {
      out.push(clean);
    }
  }
  return out;
}

function extractMeta(html, attrName, attrVal) {
  const escaped = attrVal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re1 = new RegExp(
    `<meta[^>]*${attrName}=["']${escaped}["'][^>]*content=["']([^"']*)["'][^>]*>`,
    "i"
  );
  const re2 = new RegExp(
    `<meta[^>]*content=["']([^"']*)["'][^>]*${attrName}=["']${escaped}["'][^>]*>`,
    "i"
  );
  const m = html.match(re1) || html.match(re2);
  return m ? decodeEntities(m[1]) : "";
}

async function safeFetchText(url, fetchFn, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchFn(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "RivalWatch-Bot/1.0 (+https://rivalwatch.psyverse.fun)",
        Accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8",
      },
    });
    const text = (await res.text()).slice(0, MAX_HTML_BYTES);
    return {
      ok: res.ok,
      status: res.status,
      url: res.url || url,
      headers: Object.fromEntries(res.headers.entries()),
      body: text,
    };
  } catch (err) {
    return { ok: false, status: 0, url, headers: {}, body: "", error: err.message };
  } finally {
    clearTimeout(timer);
  }
}

function detectPricingSignals(combinedText, combinedHtml) {
  const priceMatches = [];
  const priceRegex = /(?:^|[\s(>])((?:\$|€|£)\s?\d{1,4}(?:,\d{3})*(?:\.\d{2})?(?:\s*\/\s*(?:mo|month|yr|year|user|seat))?)/gi;
  let m;
  while ((m = priceRegex.exec(combinedText)) !== null && priceMatches.length < 16) {
    const token = m[1].replace(/\s+/g, "");
    if (!priceMatches.includes(token)) priceMatches.push(token);
  }

  const lower = combinedText.toLowerCase();
  const hasFreeTier = /\bfree\s+(?:plan|tier|forever|starter|account)\b|\$0\b/i.test(lower);
  const hasFreeTrial = /\bfree\s+trial\b|\b14[- ]day\b|\b7[- ]day\b|\bno\s+credit\s+card\b/i.test(lower);
  const hasPerSeat = /\bper\s+(?:seat|user|member)\b|\/\s*(?:seat|user|member)\b/i.test(lower);
  const hasUsageBased = /\busage[- ]based\b|\bpay[- ]as[- ]you[- ]go\b|\bper\s+(?:request|call|1k|1m|gb)\b/i.test(lower);
  const hasAnnualDiscount = /\bannual(?:ly)?\b.*\bsave\b|\bbilled\s+annually\b|\b2\s+months?\s+free\b/i.test(lower);
  const hasEnterpriseGate =
    /\b(?:contact\s+sales|talk\s+to\s+sales|book\s+a?\s*demo|request\s+pricing|custom\s+pricing)\b/i.test(lower);
  const openSource = /github\.com\/[^\s"']+/i.test(combinedHtml) && /\bopen[- ]source\b|\bmit\s+license\b|\bself[- ]host/i.test(lower);

  let pricingModel = "unknown";
  if (priceMatches.length === 0 && hasEnterpriseGate) {
    pricingModel = "opaque_sales_led";
  } else if (hasPerSeat) {
    pricingModel = "public_per_seat";
  } else if (hasUsageBased) {
    pricingModel = "usage_based";
  } else if (priceMatches.length > 0) {
    pricingModel = "public_tiered";
  } else if (openSource) {
    pricingModel = "open_source_or_free";
  }

  return {
    pricingModel,
    samplePrices: priceMatches.slice(0, 8),
    hasFreeTier,
    hasFreeTrial,
    hasPerSeat,
    hasUsageBased,
    hasAnnualDiscount,
    hasEnterpriseGate,
    openSource,
  };
}

function detectTrustAndStack(html, text, headers) {
  const lowerText = text.toLowerCase();
  const lowerHtml = html.toLowerCase();
  const trustSignals = [];
  if (/\bsoc\s*2\b/i.test(lowerText)) trustSignals.push("SOC 2");
  if (/\biso\s*27001\b/i.test(lowerText)) trustSignals.push("ISO 27001");
  if (/\bhipaa\b/i.test(lowerText)) trustSignals.push("HIPAA");
  if (/\bgdpr\b/i.test(lowerText)) trustSignals.push("GDPR");
  if (/\bsaml\b|\bsso\b|\bsingle sign-on\b/i.test(lowerText)) trustSignals.push("SAML/SSO");
  if (/\baudit\s+logs?\b/i.test(lowerText)) trustSignals.push("Audit Logs");
  if (/\bsla\b|\b99\.9\d*%\b/i.test(lowerText)) trustSignals.push("Uptime SLA");

  const billingStack = [];
  if (lowerHtml.includes("js.stripe.com") || lowerHtml.includes("checkout.stripe.com")) billingStack.push("Stripe");
  if (lowerHtml.includes("paddle.com") || lowerHtml.includes("cdn.paddle.com")) billingStack.push("Paddle");
  if (lowerHtml.includes("lemonsqueezy.com")) billingStack.push("LemonSqueezy");
  if (lowerHtml.includes("polar.sh")) billingStack.push("Polar");
  if (lowerHtml.includes("x402") || lowerHtml.includes("base")) {
    if (/\bx402\b/i.test(lowerText)) billingStack.push("x402");
  }

  const infraSignals = [];
  if (headers["x-vercel-id"]) infraSignals.push("Vercel");
  if (headers["cf-ray"]) infraSignals.push("Cloudflare");
  if (headers["x-amz-cf-id"]) infraSignals.push("AWS CloudFront");
  if (lowerHtml.includes("/_next/")) infraSignals.push("Next.js");

  const jsonLdCount = (html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>/gi) || []).length;
  const hasApiDocs = /href=["'][^"']*(?:\/docs|\/api|developers\.)/i.test(html);
  const hasPricingLink = /href=["'][^"']*\/pricing/i.test(html);

  return {
    trustSignals,
    billingStack,
    infraSignals,
    jsonLdCount,
    hasApiDocs,
    hasPricingLink,
  };
}

export function parseRivalList(rawRivals) {
  if (Array.isArray(rawRivals)) {
    return rawRivals.map((s) => String(s || "").trim()).filter(Boolean).slice(0, 3);
  }
  return String(rawRivals || "")
    .split(/[,\n;|]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);
}

export async function probeSingleCompetitor(rawTarget, { fetchFn = fetch, resolveDns = true } = {}) {
  const parsed = await assertSafePublicUrl(rawTarget, { resolveDns });
  const origin = parsed.origin;
  const domain = parsed.hostname.toLowerCase().replace(/^www\./, "");

  const [homeRes, pricingRes, llmsRes] = await Promise.all([
    safeFetchText(origin + "/", fetchFn),
    safeFetchText(origin + "/pricing", fetchFn),
    safeFetchText(origin + "/llms.txt", fetchFn),
  ]);

  const homeHtml = homeRes.body || "";
  const pricingHtml = pricingRes.ok ? pricingRes.body || "" : "";
  const homeText = stripHtmlText(homeHtml);
  const pricingText = stripHtmlText(pricingHtml);
  const combinedHtml = `${homeHtml}\n${pricingHtml}`;
  const combinedText = `${homeText} ${pricingText}`.trim();

  const title = (extractTagTexts(homeHtml, "title", 1)[0] || domain).slice(0, 140);
  const h1 = (extractTagTexts(homeHtml, "h1", 1)[0] || "").slice(0, 180);
  const h2s = extractTagTexts(homeHtml, "h2", 4);
  const metaDescription = (
    extractMeta(homeHtml, "name", "description") ||
    extractMeta(homeHtml, "property", "og:description")
  ).slice(0, 260);
  const canonical =
    (homeHtml.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i) || [])[1] || "";

  const pricing = detectPricingSignals(combinedText, combinedHtml);
  const stack = detectTrustAndStack(combinedHtml, combinedText, homeRes.headers || {});
  const hasLlmsTxt = llmsRes.ok && (llmsRes.body || "").trim().length > 20;

  const fingerprintInput = JSON.stringify({
    title,
    h1,
    h2s: h2s.slice(0, 3),
    samplePrices: pricing.samplePrices,
    pricingModel: pricing.pricingModel,
    hasEnterpriseGate: pricing.hasEnterpriseGate,
    trustSignals: stack.trustSignals,
  });
  const snapshotHash = crypto.createHash("sha256").update(fingerprintInput).digest("hex").slice(0, 16);

  const vulnerabilities = [];
  if (pricing.pricingModel === "opaque_sales_led" || (pricing.hasEnterpriseGate && pricing.samplePrices.length === 0)) {
    vulnerabilities.push("Opaque pricing ('Contact Sales' gate with zero public prices) — easy wedge for transparent self-serve tiers.");
  }
  if (pricing.hasPerSeat) {
    vulnerabilities.push("Per-seat pricing tax — vulnerable to flat-rate or usage-based challenger positioning.");
  }
  if (!pricing.hasFreeTier && !pricing.hasFreeTrial) {
    vulnerabilities.push("No visible free tier or frictionless trial — high activation barrier for indie/team buyers.");
  }
  if (stack.trustSignals.length === 0) {
    vulnerabilities.push("No public SOC 2 / ISO / GDPR / SSO compliance badges on homepage or /pricing.");
  }
  if (!hasLlmsTxt) {
    vulnerabilities.push("Missing /llms.txt — lower citation readiness in AI search & agent discovery.");
  }

  return {
    domain,
    origin,
    reachable: homeRes.ok || homeRes.status > 0,
    httpStatus: homeRes.status,
    pricingPageStatus: pricingRes.status,
    title,
    h1,
    h2s,
    metaDescription,
    canonical,
    hasLlmsTxt,
    snapshotHash,
    ...pricing,
    ...stack,
    vulnerabilities,
  };
}

export async function compareCompetitors(
  { rivals, ours = "" },
  { fetchFn = fetch, resolveDns = true } = {}
) {
  const rivalInputs = parseRivalList(rivals);
  if (rivalInputs.length === 0) {
    throw new Error("Provide 1 to 3 competitor domains via 'rivals' (e.g. linear.app,asana.com)");
  }

  const rivalPromises = rivalInputs.map((r) => probeSingleCompetitor(r, { fetchFn, resolveDns }));
  const oursPromise = ours && String(ours).trim() ? probeSingleCompetitor(ours, { fetchFn, resolveDns }) : Promise.resolve(null);

  const [rivalProfiles, ourProfile] = await Promise.all([Promise.all(rivalPromises), oursPromise]);

  const wedges = [];
  for (const r of rivalProfiles) {
    if (r.pricingModel === "opaque_sales_led") {
      wedges.push({
        rival: r.domain,
        angle: "Transparent Self-Serve Pricing Wedge",
        claim: `${r.domain} hides pricing behind 'Contact Sales' / demo gates; lead with instant public pricing & zero-call signup.`,
      });
    }
    if (r.hasPerSeat) {
      wedges.push({
        rival: r.domain,
        angle: "Zero Seat-Tax Wedge",
        claim: `${r.domain} scales cost per seat; pitch flat workspace pricing or pay-per-use savings for growing teams.`,
      });
    }
    if (r.trustSignals.length === 0) {
      wedges.push({
        rival: r.domain,
        angle: "Trust & Compliance Wedge",
        claim: `${r.domain} exposes zero public SOC 2 / GDPR / SSO signals; highlight verifiable security & data posture.`,
      });
    }
    if (!r.hasFreeTier && !r.hasFreeTrial) {
      wedges.push({
        rival: r.domain,
        angle: "Instant Sandbox / Free-Tier Wedge",
        claim: `${r.domain} lacks a clear self-serve free tier; win evaluators with a 60-second instant demo.`,
      });
    }
    if (!r.hasLlmsTxt) {
      wedges.push({
        rival: r.domain,
        angle: "AI-Native Discovery Wedge",
        claim: `${r.domain} lacks /llms.txt; capture AI-assisted buyer queries with structured comparison pages.`,
      });
    }
  }

  const ourLabel = ourProfile ? ourProfile.domain : "Your Product";
  const rivalNames = rivalProfiles.map((r) => r.domain).join(" vs ");
  const coldHooks = rivalProfiles.slice(0, 2).map((r) => {
    const primaryGap = r.vulnerabilities[0] || "pricing friction";
    return `Noticed you're evaluating ${r.domain} (${r.pricingModel.replace(/_/g, " ")}). Most teams switch to ${ourLabel} because ${primaryGap.charAt(0).toLowerCase() + primaryGap.slice(1)}`;
  });

  const matrixHeader = `| Dimension | ${rivalProfiles.map((r) => r.domain).join(" | ")} |`;
  const matrixSep = `| --- | ${rivalProfiles.map(() => "---").join(" | ")} |`;
  const row = (label, fn) => `| ${label} | ${rivalProfiles.map(fn).join(" | ")} |`;

  const battlecardMarkdown = [
    `# Sales Battlecard: ${ourLabel} vs ${rivalNames}`,
    `Generated: ${new Date().toISOString()}`,
    "",
    "## Live Competitor Matrix",
    matrixHeader,
    matrixSep,
    row("Headline (H1)", (r) => (r.h1 || r.title || "—").replace(/\|/g, "/").slice(0, 60)),
    row("Pricing Model", (r) => r.pricingModel),
    row("Sample Prices", (r) => (r.samplePrices.length ? r.samplePrices.slice(0, 4).join(", ") : "Hidden / Demo Gate")),
    row("Free Tier / Trial", (r) => (r.hasFreeTier ? "Free Tier" : r.hasFreeTrial ? "Free Trial" : "None Detected")),
    row("Trust Signals", (r) => (r.trustSignals.length ? r.trustSignals.join(", ") : "None Public")),
    row("AI /llms.txt", (r) => (r.hasLlmsTxt ? "Present" : "Missing")),
    row("Snapshot Hash", (r) => `\`${r.snapshotHash}\``),
    "",
    "## Actionable Win Wedges",
    ...(wedges.length
      ? wedges.slice(0, 6).map((w, i) => `${i + 1}. **${w.rival} — ${w.angle}**: ${w.claim}`)
      : ["1. All compared rivals expose transparent pricing and trust badges; differentiate on workflow speed or niche focus."]),
    "",
    "## Ready-to-Send Outbound Hooks",
    ...coldHooks.map((h, i) => `- Hook ${i + 1}: ${h}`),
  ].join("\n");

  const seoTableOutline = {
    h1: `${ourLabel} vs ${rivalProfiles[0].domain}: Pricing, Features & Hidden Fees Compared (2026)`,
    columns: ["Feature / Cost Dimension", ourLabel, ...rivalProfiles.map((r) => r.domain)],
    rows: [
      ["Pricing Transparency", ourProfile ? ourProfile.pricingModel : "Public Flat/Usage", ...rivalProfiles.map((r) => r.pricingModel)],
      ["Visible Entry Price", ourProfile && ourProfile.samplePrices[0] ? ourProfile.samplePrices[0] : "Transparent", ...rivalProfiles.map((r) => r.samplePrices[0] || "Contact Sales")],
      ["Self-Serve Free Tier", ourProfile ? String(ourProfile.hasFreeTier) : "Yes", ...rivalProfiles.map((r) => (r.hasFreeTier ? "Yes" : "No"))],
      ["Trust & Compliance", ourProfile && ourProfile.trustSignals.length ? ourProfile.trustSignals.join(", ") : "SOC 2 / GDPR", ...rivalProfiles.map((r) => r.trustSignals.join(", ") || "None Detected")],
    ],
  };

  return {
    auditedAt: new Date().toISOString(),
    rivalsCompared: rivalProfiles.length,
    ours: ourProfile,
    rivals: rivalProfiles,
    wedges: wedges.slice(0, 8),
    coldHooks,
    seoTableOutline,
    battlecardMarkdown,
  };
}
