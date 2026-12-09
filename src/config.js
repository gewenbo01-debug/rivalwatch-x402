export const PORT = Number(process.env.PORT || 3000);
export const SERVICE_ID = "io.github.gewenbo01-debug/rivalwatch-x402";
export const SERVICE_NAME = "RivalWatch x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://rivalwatch.psyverse.fun";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/rivalwatch-x402";
export const GLAMA_CONNECTOR_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/rivalwatch-x402";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const ENS_NAME = "gewenbo.eth";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payai.network";

export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_KIT_URL = "https://paypal.me/gewenbo888/29";

export const LICENSE_SIGNING_SECRET =
  process.env.LICENSE_SIGNING_SECRET || "rivalwatch-x402-v1-hmac-signing-key-gewenbo";

export const PRICING = {
  battlecardUsd: 0.02,
  battlecardAtomic: "20000", // $0.02 USDC (6 decimals) on Base
  kitUsd: 29,
};

export const EVM_PAYMENT_CHAINS = {
  base: {
    id: "base",
    chainId: 8453,
    name: "Base Mainnet",
    rpc: process.env.BASE_RPC_URL || "https://mainnet.base.org",
    tokens: {
      USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    },
    decimals: 6,
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    id: "arbitrum",
    chainId: 42161,
    name: "Arbitrum One",
    rpc: process.env.ARBITRUM_RPC_URL || "https://arb1.arbitrum.io/rpc",
    tokens: {
      USDC: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
      USDT: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
    },
    decimals: 6,
    explorer: "https://arbiscan.io/tx/",
  },
  polygon: {
    id: "polygon",
    chainId: 137,
    name: "Polygon PoS",
    rpc: process.env.POLYGON_RPC_URL || "https://polygon-bor-rpc.publicnode.com",
    tokens: {
      USDC: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
      USDT: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
    },
    decimals: 6,
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    id: "ethereum",
    chainId: 1,
    name: "Ethereum Mainnet",
    rpc: process.env.ETH_RPC_URL || "https://ethereum-rpc.publicnode.com",
    tokens: {
      USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    },
    decimals: 6,
    explorer: "https://etherscan.io/tx/",
  },
  optimism: {
    id: "optimism",
    chainId: 10,
    name: "Optimism",
    rpc: process.env.OPTIMISM_RPC_URL || "https://mainnet.optimism.io",
    tokens: {
      USDC: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",
      USDT: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58",
    },
    decimals: 6,
    explorer: "https://optimistic.etherscan.io/tx/",
  },
};

export const COMPARE_SLUGS = [
  {
    slug: "klue-vs-crayon-alternative",
    title: "Klue & Crayon Alternative for Indie SaaS: $1,200/mo Enterprise Tax vs $0.02 Live Battlecards",
    description:
      "Why solo founders and small product teams replace $15k/yr competitive intelligence contracts with deterministic live pricing & positioning diffs.",
    keywords: ["Klue alternative", "Crayon alternative", "indie SaaS battlecard"],
    faqs: [
      {
        q: "How much do traditional competitive intelligence platforms like Klue or Crayon cost?",
        a: "Enterprise CI platforms typically require annual contracts starting at $12,000 to $30,000+ per year. RivalWatch extracts live pricing tiers, positioning H1s, and trust gaps for $0.02 per run or a one-time $29 self-hosted kit.",
      },
      {
        q: "What changes on a competitor website does RivalWatch track?",
        a: "It hashes normalized headings, pricing tiers, enterprise gating ('Contact Sales' vs public prices), SOC2/SAML trust badges, and /llms.txt readiness across homepage and /pricing.",
      },
    ],
  },
  {
    slug: "competitor-pricing-tracker-2026",
    title: "How to Monitor Competitor Pricing Pages Automatically Without Headless Browsers",
    description:
      "Deterministic HTTP + SHA-256 fingerprinting catches tier changes, seat-tax shifts, and hidden enterprise gates in GitHub Actions.",
    keywords: ["competitor pricing tracker", "SaaS pricing monitor", "GitHub Actions diff"],
    faqs: [
      {
        q: "Why does deterministic HTML+pricing-token diffing beat full-page screenshot diffs?",
        a: "Full-page screenshots break on cookie banners and dynamic testimonials, whereas extracting currency tiers, billing cadence, and headline hashes eliminates noise.",
      },
      {
        q: "Can I run RivalWatch inside CI/CD to watch 3 rivals weekly?",
        a: "Yes. The $29 Battlecard Kit includes a zero-dependency GitHub Actions workflow that snapshots up to 10 rivals and emits markdown diffs on changes.",
      },
    ],
  },
  {
    slug: "saas-battlecard-template",
    title: "High-Converting B2B Sales Battlecard Framework: Pricing Traps, Trust Gaps & Switch Hooks",
    description:
      "Turn raw competitor weaknesses—per-seat pricing, missing public pricing, or missing SOC2/SSO—into concrete sales talk tracks.",
    keywords: ["SaaS sales battlecard", "switch-from copy", "outbound battlecard"],
    faqs: [
      {
        q: "What makes a sales battlecard win deals instead of sitting unread in Notion?",
        a: "Actionable battlecards anchor on verifiable buyer friction: opaque 'Book a Demo' pricing, per-seat scaling cliffs, or missing compliance badges.",
      },
      {
        q: "How many competitors should a sales battlecard compare at once?",
        a: "Comparing 2 to 3 direct rivals side-by-side surfaces clear positioning wedges without overwhelming SDRs or prospects.",
      },
    ],
  },
  {
    slug: "us-vs-them-seo-pages",
    title: "Programmatic 'Alternative To' & 'Us vs Them' SEO Pages That Actually Convert",
    description:
      "Structuring verifiable feature, pricing, and compliance comparison tables for high-intent bottom-of-funnel SaaS search traffic.",
    keywords: ["us vs them SEO", "alternative to page template", "SaaS comparison SEO"],
    faqs: [
      {
        q: "Why do 'Alternative to [Competitor]' pages convert 4x higher than generic blog posts?",
        a: "Searchers comparing two named products already have budget and urgent pain; verified side-by-side pricing and compliance facts close the decision.",
      },
      {
        q: "How does RivalWatch help generate comparison pages fast?",
        a: "It probes live rival homepages and /pricing routes in 2 seconds and outputs structured comparison tables plus FAQPage JSON-LD outlines.",
      },
    ],
  },
  {
    slug: "x402-competitor-watch-agent",
    title: "Building an A2A & x402 Competitor Watch Agent: $0.02 Base USDC Per Battlecard",
    description:
      "How autonomous sales and PMM agents discover RivalWatch via A2A Agent Card, MCP, and HTTP 402 micropayments—3x cheaper than legacy APIs.",
    keywords: ["competitor watch x402", "A2A agent card", "MCP battlecard server"],
    faqs: [
      {
        q: "How does RivalWatch compare to $0.06-$0.10 closed competitor-watch endpoints?",
        a: "RivalWatch runs SSRF-hardened concurrent probes across up to 3 rivals plus optional own domain for $0.02 Base USDC—with open CLI and MIT-licensed kit options.",
      },
      {
        q: "Does RivalWatch support both GET and POST x402 discovery?",
        a: "Yes. /api/battlecard accepts both GET ?rivals=a.com,b.com and POST JSON { rivals, ours } and publishes /.well-known/agent-card.json.",
      },
    ],
  },
];
