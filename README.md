# cardprocessorguide-mcp

[![brettev/cardprocessorguide-mcp MCP server](https://glama.ai/mcp/servers/brettev/cardprocessorguide-mcp/badges/score.svg)](https://glama.ai/mcp/servers/brettev/cardprocessorguide-mcp)

Zero-dependency stdio-to-HTTP MCP bridge for **Card Processor Guide** ([cardprocessorguide.com/agents/](https://cardprocessorguide.com/agents/)).

Connects stdio-based MCP clients (Claude Desktop, Cursor, Windsurf, Claude Code, Codex, OpenClaw) to the public stateless streamable HTTP MCP `v0.2.0` endpoint at `https://api.cardprocessorguide.com/mcp` with no API key and no login required.

Inspect tools, quality score, and test online on [Glama MCP Directory](https://glama.ai/mcp/servers/brettev/cardprocessorguide-mcp) or with [MCP Inspector](https://glama.ai/mcp/inspector).

## What It Does

Exposes 5 MCP tools, 2 resources (`cpg://partners/published`, `cpg://schema/match-profile`), and 1 prompt (`qualify-merchant`) from Card Processor Guide:
1. `list_published_options` — Read published processor profiles and advertised partner rate cards with source URLs and check dates.
2. `explain_fit` — Evaluate non-sensitive business facts (`country`, `industry`, `whatTheySell`, `volumeBand`, `situation`, `chargebackBand`, `matchList`, `billingModel`, `fulfillmentModel`, `usResidentSigner`, etc.) to see which published cards are worth a conversation or a poor fit.
3. `application_schema` — Inspect exact match profile fields, enums, and prohibited sensitive fields.
4. `submit_match_profile` — File a match profile idempotently (`idempotencyKey`) for human review at Bermtek LLC (only when the business explicitly asks and grants `consentShare: true`).
5. `check_match_status` — Check review status and next step using `profileId` and `statusToken` (returns zero PII).

> **Disclosure:** Card Processor Guide is operated by Bermtek LLC. Bermtek is not a payment processor and does not hold settlement funds. If a partner approves an account introduced by Bermtek, Bermtek may earn a commission. The partner decides approval, pricing, and reserves.

## Quick Run (`npx`)

Requires Node.js `>=18.0.0`. Zero runtime dependencies.

```bash
npx -y cardprocessorguide-mcp
```

Environment variables (optional):
- `CPG_MCP_URL` — Override upstream endpoint (default: `https://api.cardprocessorguide.com/mcp`).
- `CPG_MCP_TIMEOUT_MS` — Request timeout in milliseconds (default: `30000`).

## Client Setup

### Claude Desktop
Add to `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS) or `%APPDATA%\Claude\claude_desktop_config.json` (Windows):

```json
{
  "mcpServers": {
    "card-processor-guide": {
      "command": "npx",
      "args": ["-y", "cardprocessorguide-mcp"]
    }
  }
}
```

### Cursor
Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "card-processor-guide": {
      "command": "npx",
      "args": ["-y", "cardprocessorguide-mcp"]
    }
  }
}
```

*(Cursor also supports direct HTTP transport via `"url": "https://api.cardprocessorguide.com/mcp"`.)*

### Windsurf
Add to `~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "card-processor-guide": {
      "command": "npx",
      "args": ["-y", "cardprocessorguide-mcp"]
    }
  }
}
```

### Claude Code
Add via CLI:

```bash
claude mcp add card-processor-guide -- npx -y cardprocessorguide-mcp
```

Or over direct HTTP:

```bash
claude mcp add --transport http card-processor-guide https://api.cardprocessorguide.com/mcp
```

### OpenAI Codex CLI
Add to `~/.codex/config.toml`:

```toml
[mcp_servers.card_processor_guide]
command = "npx"
args = ["-y", "cardprocessorguide-mcp"]
```

## Agent Skill

This repository also ships [`SKILL.md`](./SKILL.md) (`name: card-processor-guide`) for Claude Code, Codex, Cursor, and OpenClaw agents.

## Smoke Test

```bash
printf '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"smoke","version":"1.0.0"}}}\n{"jsonrpc":"2.0","method":"notifications/initialized"}\n{"jsonrpc":"2.0","id":2,"method":"tools/list"}\n' | npx -y cardprocessorguide-mcp
```

## License

MIT
