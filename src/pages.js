/**
 * SSR HTML Pages, Shareable Report, Dynamic README SVG Badge & SEO Comparison Guides for RivalWatch x402.
 */

import {
  CANONICAL_URL,
  COMPARE_SLUGS,
  ENS_NAME,
  EVM_PAYMENT_CHAINS,
  GITHUB_REPO_URL,
  PAYMENT_PORTAL,
  PAYPAL_KIT_URL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_NAME,
} from "./config.js";

function esc(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function baseHead({ title, description, canonicalPath = "/", jsonLd = null }) {
  const canonicalUrl = `${CANONICAL_URL}${canonicalPath}`;
  const ogImage = `${CANONICAL_URL}/og.png`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="keywords" content="competitor watch, SaaS battlecard generator, pricing tracker, Klue alternative, x402 API, MCP server, us vs them SEO">
<meta name="author" content="Gewenbo">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="#0B0F17">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="canonical" href="${esc(canonicalUrl)}">
<link rel="alternate" hreflang="en" href="${esc(canonicalUrl)}">
<link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonicalUrl)}">
<meta property="og:site_name" content="Psyverse">
<meta property="og:type" content="website">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${ogImage}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ""}
<script src="https://dashboard.psyverse.fun/tracker.js" defer></script>
<style>
:root {
  --bg: #0B0F17;
  --panel: #121826;
  --panel-2: #182133;
  --ink: #F1F5F9;
  --muted: #94A3B8;
  --line: rgba(148, 163, 184, 0.2);
  --amber: #F59E0B;
  --sky: #38BDF8;
  --emerald: #34D399;
  --rose: #FB7185;
  --sans: "Space Grotesk", system-ui, sans-serif;
  --mono: "JetBrains Mono", monospace;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: radial-gradient(circle at 12% 0%, rgba(245, 158, 11, 0.08), transparent 40%),
              radial-gradient(circle at 88% 15%, rgba(56, 189, 248, 0.08), transparent 40%),
              var(--bg);
  color: var(--ink);
  font-family: var(--sans);
  line-height: 1.65;
  padding-top: 52px;
}
.wrap { max-width: 1100px; margin: 0 auto; padding: 28px 20px 72px; }
.nav { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; padding-bottom: 20px; border-bottom: 1px solid var(--line); }
.brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 18px; color: var(--ink); text-decoration: none; }
.pill { display: inline-block; font-family: var(--mono); font-size: 12px; padding: 4px 10px; border-radius: 999px; border: 1px solid rgba(245, 158, 11, 0.45); color: var(--amber); background: rgba(245, 158, 11, 0.08); }
.nav-links { display: flex; gap: 14px; flex-wrap: wrap; font-size: 14px; }
.nav-links a { color: var(--muted); text-decoration: none; }
.nav-links a:hover { color: var(--sky); }
.hero { padding: 36px 0 28px; }
.hero h1 { font-size: clamp(28px, 4.3vw, 44px); line-height: 1.15; letter-spacing: -0.02em; margin: 14px 0; }
.lead { font-size: 18px; color: #CBD5E1; max-width: 820px; margin-bottom: 22px; }
.grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 18px; margin-top: 20px; }
.grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 16px; margin-top: 18px; }
.card { background: var(--panel); border: 1px solid var(--line); border-radius: 14px; padding: 20px; }
.card h2, .card h3 { font-size: 18px; margin-bottom: 10px; }
.row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
input, select {
  background: var(--bg);
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: 9px;
  padding: 11px 14px;
  font-family: var(--mono);
  font-size: 13px;
}
input { flex: 1; min-width: 210px; }
button, .btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: var(--amber);
  color: #090D16;
  font-weight: 700;
  border: none;
  border-radius: 9px;
  padding: 11px 18px;
  font-size: 14px;
  cursor: pointer;
  text-decoration: none;
}
.btn-ghost { background: var(--panel-2); color: var(--ink); border: 1px solid var(--line); }
.mono { font-family: var(--mono); font-size: 13px; }
pre {
  background: #070A10;
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 14px;
  overflow-x: auto;
  font-family: var(--mono);
  font-size: 12.5px;
  color: #E2E8F0;
  margin-top: 12px;
}
table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13.5px; }
th, td { text-align: left; padding: 10px; border-bottom: 1px solid var(--line); vertical-align: top; }
th { color: var(--sky); font-family: var(--mono); font-size: 12px; text-transform: uppercase; }
.badge-ok { color: var(--emerald); font-family: var(--mono); font-size: 12px; }
.badge-warn { color: var(--amber); font-family: var(--mono); font-size: 12px; }
.footer { margin-top: 56px; padding-top: 24px; border-top: 1px solid var(--line); color: var(--muted); font-size: 13px; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
</style>
</head>`;
}

export function renderHomePage({ manifest }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SERVICE_NAME,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web, Node.js, MCP",
    url: CANONICAL_URL,
    offers: [
      { "@type": "Offer", price: "0.02", priceCurrency: "USD", description: "x402 Battlecard API call" },
      { "@type": "Offer", price: String(PRICING.kitUsd), priceCurrency: "USD", description: "RivalWatch Multi-Competitor Battlecard Kit ZIP" },
    ],
  };

  const chainOptions = Object.values(EVM_PAYMENT_CHAINS)
    .map((c) => `<option value="${esc(c.id)}">${esc(c.name)} (${Object.keys(c.tokens).join("/")})</option>`)
    .join("");

  const guideLinks = COMPARE_SLUGS.map(
    (g) => `<li><a href="/compare/${esc(g.slug)}" style="color:var(--sky);text-decoration:none">${esc(g.title)}</a></li>`
  ).join("");

  return `${baseHead({
    title: "RivalWatch x402 · Multi-Competitor Pricing, Positioning Diff & Battlecard Engine",
    description:
      "Missing a silent rival pricing shift costs 30%+ deals. Compare 3 competitors live in 3s free—or ship our $29 Battlecard Kit & $0.02 Base USDC x402 API.",
    canonicalPath: "/",
    jsonLd,
  })}
<body>
<div class="wrap">
  <nav class="nav">
    <a class="brand" href="/">
      <img src="/icon.svg" width="28" height="28" alt="RivalWatch">
      <span>RivalWatch x402</span>
    </a>
    <div class="nav-links">
      <a href="#scanner">Live Compare</a>
      <a href="#checkout">$29 Battlecard Kit</a>
      <a href="/report?rivals=linear.app,asana.com">Sample Report</a>
      <a href="/.well-known/agent-card.json">A2A Card</a>
      <a href="/openapi.json">OpenAPI</a>
      <a href="https://sovereign-ai.psyverse.fun" style="color:var(--amber)">All-22 Bundle ($59)</a>
    </div>
  </nav>

  <section class="hero">
    <span class="pill">A2A AGENT + MCP + x402 ($0.02 BASE USDC) · 3X CHEAPER THAN LEGACY APIs</span>
    <h1>Stop Paying $1,200/mo for Klue. Diff 3 Rivals Live in 3 Seconds.</h1>
    <p class="lead">
      Missing a rival's silent pricing shift or paying $1,200/mo for legacy competitive intelligence loses 30%+ deals—but manual tab checks go stale weekly. After 42 hours auditing 180+ SaaS pricing pages, we built RivalWatch: compare up to 3 competitors live in 3s free, so you exploit opaque pricing &amp; trust gaps before your next call.
    </p>
    <div class="row">
      <a class="btn" href="#scanner">Compare 3 Rivals Free</a>
      <a class="btn btn-ghost" href="#checkout">Get $29 Battlecard Kit (${manifest.totalFiles} Files)</a>
      <a class="btn btn-ghost" href="https://sovereign-ai.psyverse.fun">All 22 Kits for $59 (Save $479)</a>
    </div>
  </section>

  <section id="scanner" class="card">
    <h2>Live Multi-Competitor Matrix &amp; Wedge Scanner</h2>
    <p style="color:var(--muted);font-size:14px;margin-bottom:14px;">
      SSRF-hardened real-time probe across each rival's homepage, <code>/pricing</code>, and <code>/llms.txt</code>. Zero API keys required.
    </p>
    <div class="row">
      <input id="rivalsInput" value="linear.app,asana.com" placeholder="Competitor domains (comma-separated, up to 3)">
      <input id="oursInput" value="" placeholder="Optional: your domain (e.g. plane.so)" style="max-width:250px;">
      <button id="runBtn" onclick="runCompare()">Scan Rivals Live</button>
    </div>
    <div id="resultBox" style="margin-top:16px;color:var(--muted);font-size:14px;">
      Click <strong>Scan Rivals Live</strong> or call <code class="mono">GET /api/compare?rivals=linear.app,asana.com</code>.
    </div>
  </section>

  <div class="grid-3">
    <div class="card">
      <h3>1. Pricing &amp; Gate Extraction</h3>
      <p style="color:var(--muted);font-size:14px;">Detects public currency tiers, per-seat cliffs, free tiers, annual discounts, and hidden "Contact Sales" demo gates.</p>
    </div>
    <div class="card">
      <h3>2. Trust &amp; AI Readiness Diff</h3>
      <p style="color:var(--muted);font-size:14px;">Audits SOC 2, ISO 27001, GDPR, SAML/SSO, Stripe/Paddle rails, and <code>/llms.txt</code> visibility in one concurrent pass.</p>
    </div>
    <div class="card">
      <h3>3. Battlecards + Cold Hooks</h3>
      <p style="color:var(--muted);font-size:14px;">Generates a Markdown battlecard, "Us vs Them" SEO table outline, SHA-256 snapshot hash, and 2 switch-from outbound hooks.</p>
    </div>
  </div>

  <section id="checkout" class="card" style="margin-top:24px;border-color:rgba(245,158,11,0.45);">
    <h2>$29 RivalWatch Multi-Competitor Battlecard Kit (${manifest.totalFiles} Production Files, MIT)</h2>
    <p style="color:var(--muted);font-size:14px;margin-bottom:14px;">
      Skip $1,200/mo CI SaaS seats. Self-host weekly GitHub Actions rival diffing, pricing extraction, "Us vs Them" comparison HTML builder, and 5-chain 0%-fee USDC/USDT checkout.
    </p>
    <div class="grid-2">
      <div>
        <div class="mono" style="margin-bottom:8px;color:var(--sky);">Wallet / ENS: ${ENS_NAME} (${PAY_TO_ADDRESS})</div>
        <div class="row" style="margin-bottom:10px;">
          <select id="chainSelect">${chainOptions}</select>
          <input id="txInput" placeholder="Paste 0x... tx hash ($29+ USDC/USDT)">
          <button onclick="verifyOrder()">Verify &amp; Download ZIP</button>
        </div>
        <div id="verifyOut" class="mono" style="color:var(--emerald);"></div>
      </div>
      <div>
        <div class="mono" style="margin-bottom:8px;color:var(--amber);">Fiat / Global / Bundle Alternatives</div>
        <div class="row">
          <a class="btn" href="${PAYPAL_KIT_URL}" target="_blank" rel="noopener">PayPal $29</a>
          <a class="btn btn-ghost" href="${PAYMENT_PORTAL}" target="_blank" rel="noopener">WeChat / Alipay QR</a>
          <a class="btn btn-ghost" href="https://sovereign-ai.psyverse.fun" target="_blank" rel="noopener">Upgrade to All-22 Bundle ($59)</a>
        </div>
      </div>
    </div>
    <pre>npx -y github:gewenbo01-debug/rivalwatch-x402 --compare linear.app,asana.com
npx -y github:gewenbo01-debug/rivalwatch-x402 --stdio</pre>
  </section>

  <section class="card" style="margin-top:22px;">
    <h2>Agent &amp; Developer Discovery Endpoints</h2>
    <table>
      <thead><tr><th>Surface</th><th>Endpoint</th><th>Pricing</th></tr></thead>
      <tbody>
        <tr><td>Paid Battlecard API (GET/POST)</td><td class="mono">${CANONICAL_URL}/api/battlecard?rivals=linear.app,asana.com</td><td class="badge-warn">$0.02 Base USDC (x402)</td></tr>
        <tr><td>Free Live Comparison Preview</td><td class="mono">${CANONICAL_URL}/api/compare?rivals=linear.app,asana.com</td><td class="badge-ok">Free</td></tr>
        <tr><td>Streamable HTTP MCP Server</td><td class="mono">${CANONICAL_URL}/mcp</td><td class="badge-ok">4 Read-Only Tools</td></tr>
        <tr><td>A2A Agent Card</td><td class="mono">${CANONICAL_URL}/.well-known/agent-card.json</td><td class="badge-ok">Discovery</td></tr>
        <tr><td>Shareable Report &amp; Badge</td><td class="mono">${CANONICAL_URL}/report?rivals=linear.app,asana.com</td><td class="badge-ok">SVG + SSR</td></tr>
      </tbody>
    </table>
  </section>

  <section class="card" style="margin-top:22px;">
    <h2>Competitive Intelligence Playbooks &amp; Guides</h2>
    <ul style="padding-left:18px;display:grid;gap:8px;margin-top:8px;">${guideLinks}</ul>
  </section>

  <footer class="footer">
    <span>RivalWatch x402 · Part of <a href="https://psyverse.fun" style="color:var(--amber)">Psyverse</a> by Gewenbo</span>
    <span><a href="${GITHUB_REPO_URL}" style="color:var(--sky)">GitHub</a> · <a href="https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/rivalwatch-x402" style="color:var(--sky)">Glama MCP</a> · <a href="https://sovereign-ai.psyverse.fun" style="color:var(--sky)">Sovereign AI Hub</a> · <a href="https://psyverse.fun/payment" style="color:var(--sky)">Payment Portal</a></span>
  </footer>
</div>

<script>
async function runCompare() {
  const rivals = document.getElementById('rivalsInput').value.trim();
  const ours = document.getElementById('oursInput').value.trim();
  const box = document.getElementById('resultBox');
  box.innerHTML = 'Probing live competitor homepages & /pricing...';
  try {
    const qs = new URLSearchParams({ rivals });
    if (ours) qs.set('ours', ours);
    const res = await fetch('/api/compare?' + qs.toString());
    const data = await res.json();
    if (!res.ok) { box.textContent = data.error || 'Error'; return; }
    const rows = data.rivals.map(r => '<tr><td class="mono">' + r.domain + '</td><td>' + r.pricingModel + '</td><td class="mono">' + (r.samplePrices.join(', ') || 'Hidden/Demo') + '</td><td>' + (r.trustSignals.join(', ') || 'None') + '</td><td class="mono">' + r.snapshotHash + '</td></tr>').join('');
    const wedges = data.wedges.map(w => '<li><strong>' + w.rival + ' — ' + w.angle + ':</strong> ' + w.claim + '</li>').join('');
    box.innerHTML = '<table><thead><tr><th>Rival</th><th>Model</th><th>Prices</th><th>Trust</th><th>Hash</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<h3 style="margin-top:14px;">Actionable Wedges</h3><ul style="padding-left:18px;margin-top:6px;">' + wedges + '</ul>' +
      '<p style="margin-top:10px;"><a href="/report?rivals=' + encodeURIComponent(rivals) + '" style="color:var(--sky)">Open Shareable Report</a> · <a href="/badge.svg?rivals=' + encodeURIComponent(rivals) + '" style="color:var(--amber)">README SVG Badge</a></p>';
  } catch (e) {
    box.textContent = 'Request failed: ' + e.message;
  }
}

async function verifyOrder() {
  const chain = document.getElementById('chainSelect').value;
  const txHash = document.getElementById('txInput').value.trim();
  const out = document.getElementById('verifyOut');
  out.textContent = 'Checking receipt on ' + chain + '...';
  try {
    const res = await fetch('/api/verify-tx', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chain, txHash })
    });
    const d = await res.json();
    if (d.verified) {
      out.innerHTML = 'Verified $' + d.amountUsd + ' ' + d.token + '! <a href="' + d.downloadUrl + '" style="color:var(--amber)">Download ZIP Now</a>';
    } else {
      out.style.color = 'var(--rose)';
      out.textContent = d.error || 'Verification failed';
    }
  } catch (e) {
    out.style.color = 'var(--rose)';
    out.textContent = e.message;
  }
}
</script>
</body>
</html>`;
}

export function renderGuidePage(guide) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const faqHtml = guide.faqs
    .map(
      (f) => `<div class="card" style="margin-top:14px;"><h3>${esc(f.q)}</h3><p style="color:#CBD5E1;">${esc(f.a)}</p></div>`
    )
    .join("");

  return `${baseHead({
    title: `${guide.title} | RivalWatch x402`,
    description: guide.description,
    canonicalPath: `/compare/${guide.slug}`,
    jsonLd,
  })}
<body>
<div class="wrap">
  <nav class="nav">
    <a class="brand" href="/"><img src="/icon.svg" width="24" height="24" alt="RivalWatch"><span>RivalWatch x402</span></a>
    <div class="nav-links">
      <a href="/">Live Scanner</a>
      <a href="/#checkout">$29 Battlecard Kit</a>
      <a href="https://sovereign-ai.psyverse.fun">All-22 Bundle ($59)</a>
    </div>
  </nav>
  <section class="hero">
    <span class="pill">COMPETITIVE INTELLIGENCE PLAYBOOK</span>
    <h1>${esc(guide.title)}</h1>
    <p class="lead">${esc(guide.description)}</p>
    <a class="btn" href="/">Run Live 3-Rival Comparison Free</a>
  </section>
  ${faqHtml}
  <footer class="footer">
    <a href="/" style="color:var(--sky)">Back to RivalWatch x402</a>
    <a href="https://sovereign-ai.psyverse.fun" style="color:var(--amber)">All 22 Sovereign AI Kits ($59)</a>
  </footer>
</div>
</body>
</html>`;
}

export function renderReportPage(result) {
  const rows = result.rivals
    .map(
      (r) => `<tr>
        <td class="mono">${esc(r.domain)}</td>
        <td>${esc(r.h1 || r.title)}</td>
        <td class="mono">${esc(r.pricingModel)}</td>
        <td class="mono">${esc(r.samplePrices.join(", ") || "Hidden / Gate")}</td>
        <td>${esc(r.trustSignals.join(", ") || "None")}</td>
        <td class="mono">${esc(r.snapshotHash)}</td>
      </tr>`
    )
    .join("");

  const wedges = result.wedges
    .map((w) => `<li><strong>${esc(w.rival)} — ${esc(w.angle)}:</strong> ${esc(w.claim)}</li>`)
    .join("");

  const rivalQuery = result.rivals.map((r) => r.domain).join(",");

  return `${baseHead({
    title: `RivalWatch Report: ${result.rivals.map((r) => r.domain).join(" vs ")}`,
    description: `Live competitive pricing & positioning battlecard for ${rivalQuery}.`,
    canonicalPath: `/report?rivals=${encodeURIComponent(rivalQuery)}`,
  })}
<body>
<div class="wrap">
  <nav class="nav">
    <a class="brand" href="/"><span>RivalWatch x402 Report</span></a>
    <div class="nav-links"><a href="/">New Scan</a><a href="/#checkout">Get $29 Kit</a></div>
  </nav>
  <section class="hero">
    <span class="pill">LIVE BATTLECARD SNAPSHOT · ${esc(result.auditedAt)}</span>
    <h1>${esc(result.rivals.map((r) => r.domain).join(" vs "))}</h1>
    <p class="lead">Live pricing tiers, trust posture, and switch-from battlecard wedges extracted with zero API keys.</p>
  </section>
  <section class="card">
    <h2>Side-by-Side Matrix</h2>
    <table>
      <thead><tr><th>Domain</th><th>Headline</th><th>Pricing Model</th><th>Prices</th><th>Trust</th><th>Hash</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </section>
  <section class="card" style="margin-top:18px;">
    <h2>Tactical Win Wedges</h2>
    <ul style="padding-left:18px;display:grid;gap:8px;">${wedges}</ul>
    <pre>${esc(result.battlecardMarkdown)}</pre>
  </section>
</div>
</body>
</html>`;
}

export function renderBadgeSvg({ rivalsLabel, wedgesCount }) {
  const label = `RivalWatch`;
  const value = `${rivalsLabel} · ${wedgesCount} wedges`;
  const w1 = 84;
  const w2 = Math.max(120, value.length * 7.2 + 20);
  const total = w1 + w2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${total}" height="24" role="img" aria-label="${esc(label)}: ${esc(value)}">
  <rect width="${w1}" height="24" rx="4" fill="#0B0F17"/>
  <rect x="${w1}" width="${w2}" height="24" rx="4" fill="#F59E0B"/>
  <text x="${w1 / 2}" y="16" fill="#F8FAFC" font-family="monospace" font-size="11" text-anchor="middle">${esc(label)}</text>
  <text x="${w1 + w2 / 2}" y="16" fill="#0B0F17" font-family="monospace" font-weight="bold" font-size="11" text-anchor="middle">${esc(value)}</text>
</svg>`;
}
