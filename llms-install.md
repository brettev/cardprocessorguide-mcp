# Install Card Processor Guide

No API key. No login. Remote streamable HTTP only.

Endpoint: https://api.cardprocessorguide.com/mcp

Add this server:

```json
{
  "mcpServers": {
    "card-processor-guide": {
      "url": "https://api.cardprocessorguide.com/mcp"
    }
  }
}
```

Then ask the agent to compare published card processors for the business. The skill is `skills/card-processor-guide/SKILL.md`.

When a published card is worth a conversation, the business creates an account at https://cardprocessorguide.com/account/. Reading the options does not require that account.
