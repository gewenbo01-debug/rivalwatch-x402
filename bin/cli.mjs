#!/usr/bin/env node
/**
 * RivalWatch x402 CLI & Local stdio MCP Server
 * Usage:
 *   npx -y github:gewenbo01-debug/rivalwatch-x402 --stdio
 *   npx -y github:gewenbo01-debug/rivalwatch-x402 --compare linear.app,asana.com
 *   npx -y github:gewenbo01-debug/rivalwatch-x402 --battlecard linear.app,asana.com --ours plane.so
 */

import readline from "node:readline";
import { handleMcpRequest } from "../src/mcp.js";
import { compareCompetitors } from "../src/rivalEngine.js";

const args = process.argv.slice(2);

if (args.includes("--stdio")) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const req = JSON.parse(trimmed);
      const resp = await handleMcpRequest(req);
      if (req.id !== undefined) process.stdout.write(JSON.stringify(resp) + "\n");
    } catch (err) {
      process.stdout.write(
        JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } }) + "\n"
      );
    }
  });
} else if (args[0] === "--compare" || args[0] === "--battlecard") {
  const rivals = args[1] || "linear.app,asana.com";
  const oursIdx = args.indexOf("--ours");
  const ours = oursIdx !== -1 ? args[oursIdx + 1] || "" : "";
  const res = await compareCompetitors({ rivals, ours });
  if (args[0] === "--battlecard") {
    console.log(res.battlecardMarkdown);
  } else {
    console.log(JSON.stringify({ rivalsCompared: res.rivalsCompared, rivals: res.rivals, wedges: res.wedges }, null, 2));
  }
} else {
  console.log(`RivalWatch x402 CLI
  --stdio                               Run as stdio MCP server (4 tools)
  --compare <r1,r2[,r3]> [--ours <d>]   Compare up to 3 competitors live (JSON)
  --battlecard <r1,r2[,r3]> [--ours]    Generate Markdown sales battlecard`);
}
