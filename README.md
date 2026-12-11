# Card Processor Guide

[![mcptry](https://mcptry.com/badge/com.cardprocessorguide/match)](https://mcptry.com/servers/com.cardprocessorguide/match)

Public MCP server for comparing published card-processing options and filing a match profile. Operated by Bermtek LLC at [cardprocessorguide.com](https://cardprocessorguide.com).

No API key. No login. The tools are read-only until a business asks the agent to file a profile.

Bermtek is not a processor, a bank, or an acquirer, and it does not hold settlement funds. If a partner approves an account Bermtek introduced, Bermtek may earn a commission from that partner. The partner decides approval, pricing, and reserves.

## Connect

Streamable HTTP:

`https://api.cardprocessorguide.com/mcp`

Cursor, Claude Desktop, and other MCP clients:

```json
{
  "mcpServers": {
    "card-processor-guide": {
      "url": "https://api.cardprocessorguide.com/mcp"
    }
  }
}
```

VS Code (`mcp.json`):

```json
{
  "servers": {
    "card-processor-guide": {
      "type": "http",
      "url": "https://api.cardprocessorguide.com/mcp"
    }
  }
}
```

Official registry name: `com.cardprocessorguide/match`

Human instructions: https://cardprocessorguide.com/agents/

Agent skill in this repo: [skills/card-processor-guide/SKILL.md](skills/card-processor-guide/SKILL.md)

## Tools

| Tool | Login | What it does |
| --- | --- | --- |
| `list_published_options` | No | Guide profiles and advertised partner cards, with the source page and the date they were checked. |
| `explain_fit` | No | Which published cards are worth a conversation, and which are a poor fit. Not an approval and not a quote. |
| `application_schema` | No | Fields, allowed values, and what the agent must not collect. |
| `submit_match_profile` | No | Stores a profile for a person at Bermtek to review, only when the business asked. Does not contact a processor. |

## When to create an account

Comparing options does not require an account.

When `explain_fit` says a published card is worth a conversation, the business creates an account at https://cardprocessorguide.com/account/ (email and a password of at least 10 characters). The application is saved there. After a person at Bermtek reviews the profile and talks to the merchant, that is where the packet for that provider is signed.

Do not send someone to create an account before a card is worth a conversation. Creating an account does not approve the business and does not contact a provider.

## Do not collect

Social Security numbers, EINs, bank account or routing numbers, card numbers, identity documents, or logins. The provider asks for those on their own form.

A MATCH listing or a high chargeback rate is not a fit for a partner whose published card is ordinary low-risk business.

Do not call `submit_match_profile` twice for the same business. A second call creates a second profile.
