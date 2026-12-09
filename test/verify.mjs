import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PAY_TO_ADDRESS } from "../src/config.js";
import { routeRequest } from "../src/router.js";
import { assertSafePublicUrl } from "../src/ssrf.js";
import { buildZipBuffer, getKitManifest, verifyOnChainStablecoinOrder, verifyOrderToken } from "../src/txVerifier.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");

const MOCK_SITES = {
  "https://alpha.example.com/": `<!doctype html><html><head><title>AlphaPM — Issue Tracker</title><meta name="description" content="Fast software project tracking"></head><body><h1>Build products faster</h1><a href="/pricing">Pricing</a><script src="https://js.stripe.com/v3/"></script><p>SOC 2 certified and SAML SSO included.</p></body></html>`,
  "https://alpha.example.com/pricing": `<html><body><h1>Simple Pricing</h1><p>Free plan forever $0. Pro $12/user/mo. Enterprise $24/seat/mo billed annually save 20%.</p></body></html>`,
  "https://alpha.example.com/llms.txt": `# AlphaPM\n> Issue tracker for engineering teams.`,
  "https://beta.example.com/": `<!doctype html><html><head><title>BetaFlow Enterprise</title></head><body><h1>Enterprise Work Management</h1><a href="/pricing">Pricing</a></body></html>`,
  "https://beta.example.com/pricing": `<html><body><h1>Plans</h1><p>Contact sales for custom pricing. Book a demo today.</p></body></html>`,
};

async function mockFetch(url, opts = {}) {
  const u = String(url);
  if (MOCK_SITES[u]) {
    return new Response(MOCK_SITES[u], {
      status: 200,
      headers: { "content-type": "text/html", "x-vercel-id": "iad1::mock" },
    });
  }
  if (u.endsWith("/llms.txt")) {
    return new Response("Not Found", { status: 404 });
  }
  if (u.includes("arb1.arbitrum.io") && opts.method === "POST") {
    const paddedTo = "0x" + "0".repeat(24) + PAY_TO_ADDRESS.slice(2).toLowerCase();
    const paddedFrom = "0x" + "0".repeat(24) + "1111111111111111111111111111111111111111";
    const amountHex = "0x" + (29_000_000n).toString(16).padStart(64, "0");
    return new Response(
      JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        result: {
          status: "0x1",
          logs: [
            {
              address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
              topics: [
                "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
                paddedFrom,
                paddedTo,
              ],
              data: amountHex,
            },
          ],
        },
      }),
      { status: 200, headers: { "content-type": "application/json" } }
    );
  }
  if (u.includes("facilitator.payai.network/verify")) {
    return new Response(JSON.stringify({ isValid: true, payer: "0xabc123" }), { status: 200 });
  }
  if (u.includes("facilitator.payai.network/settle")) {
    return new Response(JSON.stringify({ success: true, transaction: "0xsettledhash" }), { status: 200 });
  }
  return new Response("Not Found", { status: 404 });
}

function startTestServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => routeRequest(req, res, { fetchFn: mockFetch, resolveDns: false }));
    srv.listen(0, "127.0.0.1", () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}` }));
  });
}

// 1. SSRF tests
await assert.rejects(() => assertSafePublicUrl("http://127.0.0.1:8080", { resolveDns: false }));
await assert.rejects(() => assertSafePublicUrl("http://169.254.169.254/latest", { resolveDns: false }));
await assert.rejects(() => assertSafePublicUrl("http://localhost.localdomain", { resolveDns: false }));

// 2. HTTP route & x402 tests
const { srv, url } = await startTestServer();
try {
  // Home + HEAD + Discovery
  const home = await fetch(`${url}/`);
  assert.equal(home.status, 200);
  const homeHtml = await home.text();
  assert.ok(homeHtml.includes("dashboard.psyverse.fun/tracker.js"));
  assert.ok(homeHtml.includes("https://rivalwatch.psyverse.fun/og.png"));

  const headHome = await fetch(`${url}/`, { method: "HEAD" });
  assert.equal(headHome.status, 200);
  const headSitemap = await fetch(`${url}/sitemap.xml`, { method: "HEAD" });
  assert.equal(headSitemap.status, 200);

  const agentCard = await (await fetch(`${url}/.well-known/agent-card.json`)).json();
  assert.equal(agentCard.payment.priceUsd, 0.02);

  // Free compare
  const cmp = await (await fetch(`${url}/api/compare?rivals=alpha.example.com,beta.example.com`)).json();
  assert.equal(cmp.rivalsCompared, 2);
  assert.equal(cmp.rivals[0].pricingModel, "public_per_seat");
  assert.equal(cmp.rivals[1].pricingModel, "opaque_sales_led");
  assert.ok(cmp.wedges.some((w) => w.rival === "beta.example.com"));

  // 402-first on GET and POST without query params
  const r402Get = await fetch(`${url}/api/battlecard`);
  assert.equal(r402Get.status, 402);
  assert.ok(r402Get.headers.get("payment-required"));
  assert.ok(r402Get.headers.get("access-control-expose-headers").includes("PAYMENT-REQUIRED"));

  const r402Post = await fetch(`${url}/api/battlecard`, { method: "POST", body: "{}" });
  assert.equal(r402Post.status, 402);

  // Paid battlecard settlement with mock facilitator
  const fakeSig = Buffer.from(JSON.stringify({ x402Version: 2, payload: { sig: "0x1" } })).toString("base64");
  const paidRes = await fetch(`${url}/api/battlecard?rivals=alpha.example.com,beta.example.com`, {
    headers: { "PAYMENT-SIGNATURE": fakeSig },
  });
  assert.equal(paidRes.status, 200);
  assert.ok(paidRes.headers.get("payment-response"));
  const paidJson = await paidRes.json();
  assert.equal(paidJson.paid, true);
  assert.ok(paidJson.battlecardMarkdown.includes("Sales Battlecard"));

  // Shareable report + SVG badge + SEO guide
  const repRes = await fetch(`${url}/report?rivals=alpha.example.com,beta.example.com`);
  assert.equal(repRes.status, 200);
  const badgeRes = await fetch(`${url}/badge.svg?rivals=alpha.example.com,beta.example.com`);
  assert.equal(badgeRes.status, 200);
  assert.ok((await badgeRes.text()).includes("<svg"));
  const guideRes = await fetch(`${url}/compare/klue-vs-crayon-alternative`);
  assert.equal(guideRes.status, 200);
  assert.ok((await guideRes.text()).includes("FAQPage"));

  // MCP tools/list & tools/call
  const mcpList = await (
    await fetch(`${url}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    })
  ).json();
  assert.equal(mcpList.result.tools.length, 4);
  assert.equal(mcpList.result.tools[0].annotations.readOnlyHint, true);

  const mcpCall = await (
    await fetch(`${url}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/call",
        params: { name: "generate_sales_battlecard", arguments: { rivals: "alpha.example.com,beta.example.com" } },
      }),
    })
  ).json();
  assert.ok(mcpCall.result.structuredContent.battlecardMarkdown.includes("Sales Battlecard"));

  // 3. 5-Chain Arbitrum USDT verification + ZIP download
  const txHash = "0x" + "a".repeat(64);
  const verifyRes = await verifyOnChainStablecoinOrder({
    txHash,
    chain: "arbitrum",
    minAmountUsd: 29,
    fetchFn: mockFetch,
  });
  assert.equal(verifyRes.verified, true);
  assert.equal(verifyRes.token, "USDT");
  assert.equal(verifyOrderToken(verifyRes.orderToken).valid, true);

  const zipRes = await fetch(`${url}${verifyRes.downloadUrl}`);
  assert.equal(zipRes.status, 200);
  const zipBuf = Buffer.from(await zipRes.arrayBuffer());
  assert.equal(zipBuf.slice(0, 2).toString("utf8"), "PK");
  assert.equal(getKitManifest().totalFiles, 9);
  assert.ok(buildZipBuffer().length > 1000);
} finally {
  srv.close();
}

// 4. Local stdio MCP roundtrip
await new Promise((resolve, reject) => {
  const child = spawn(process.execPath, [path.join(PROJECT_ROOT, "bin/cli.mjs"), "--stdio"]);
  let out = "";
  child.stdout.on("data", (d) => {
    out += d.toString("utf8");
    if (out.includes("tools")) {
      const parsed = JSON.parse(out.trim().split("\n")[0]);
      assert.equal(parsed.result.tools.length, 4);
      child.kill();
      resolve();
    }
  });
  child.on("error", reject);
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 9, method: "tools/list" }) + "\n");
});

console.log("ALL RIVALWATCH X402 TESTS PASSED!");
