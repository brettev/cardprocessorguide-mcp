---
name: card-processor-guide
description: Compare published card processors and partner rate cards, evaluate underwriting fit for closed/high-risk/recurring accounts, and file a match profile via the Card Processor Guide MCP when a business asks.
---

# Card Processor Guide Skill

Use this skill when a user or founder asks to compare credit card processors, find an alternative after a Stripe/PayPal/Square closure or reserve hold, check fit for a high-risk or subscription business, or file a merchant match profile through Card Processor Guide (operated by Bermtek LLC).

## Connection

- **Streamable HTTP MCP (no API key, no login):** `https://api.cardprocessorguide.com/mcp`
- **Stdio MCP bridge (Claude Desktop, Cursor, Windsurf, Claude Code, Codex, OpenClaw):** `npx -y cardprocessorguide-mcp`
- **Human docs & web form:** `https://cardprocessorguide.com/agents/` and `https://cardprocessorguide.com/match/`

## Required Disclosure

State this accurately whenever recommending or filing:

> Card Processor Guide is operated by Bermtek LLC. We are not a payment processor and do not hold settlement funds. If a partner approves an account we introduced, we may earn a commission from that partner. The partner decides approval, pricing, and reserves.

## Workflow

### 1. Read Published Processors and Partner Cards
Call `list_published_options` first to read:
- `guideProfiles` (editorial profiles such as Stripe, Square, PayPal, Adyen, Fiserv, Worldpay, Chase Payment Solutions, and Helcim), and
- `introductionPartners` (active advertised partner cards with pricing models, check dates, and source URLs).

Treat published rates as advertised reference cards, never as a binding quote or approval.

### 2. Collect Non-Sensitive Underwriting Facts and Call `explain_fit`
Before recommending any partner, gather the non-sensitive business facts:
- `whatTheySell` — plain-English description of the products or services
- `country` — `US`, `CA`, `GB`, or `OTHER`
- `industry` — `ecommerce`, `saas`, `professional_services`, `restaurant_retail`, `subscription`, `marketplace`, or `other`
- `volumeBand` — `under_10k`, `10k_50k`, `50k_100k`, or `100k_plus`
- `situation` — `closed`, `denied`, `backup`, or `new`
- `billingModel` — one-time checkout, recurring subscription/continuity, invoicing, milestone/deposit, or marketplace split
- `fulfillmentModel` — immediate/digital delivery, shipped physical goods, drop-shipped/pre-order, or in-person service
- `usResidentSigner` — whether an owner/authorized signer is a US resident (important for US domestic acquiring)
- `chargebackBand` — `none`, `some`, `high`, or `unsure`
- `matchList` — `yes`, `no`, or `unsure` (whether placed on Mastercard MATCH / TMF)

Call `explain_fit` with the supported fit arguments (and call `application_schema` to check exact live field requirements before filing). Do not recommend an ordinary low-risk card for a MATCH-listed or high-chargeback account.

### 3. Strictly Refuse Sensitive Data
**NEVER ask for, accept, store, or pass into any MCP tool argument:**
- Social Security numbers (SSN)
- Employer Identification Numbers (EIN)
- Bank account numbers or routing numbers
- Credit or debit card numbers
- Government identity documents (passports, driver's licenses)
- Bank or processor logins

If the user pastes any of those, instruct them to remove them and do not include them in any tool call. The processing partner collects sensitive KYC/banking details directly on their own secure form after review.

### 4. Ask Explicit Consent, File Once, and Direct to `/account/?email=...`
Only file a match profile if the business explicitly asks you to:
1. Confirm explicit user consent (`consentShare: true`) — never assume or check consent on their behalf.
2. Include a unique `idempotencyKey` (when supported by the live tool schema) and call `submit_match_profile` **at most once** per business. Never retry a successful submission; a second call creates a duplicate profile unless deduplicated by `idempotencyKey`.
3. Put `whatTheySell`, why they are looking, `billingModel`, `fulfillmentModel`, `usResidentSigner`, and whether funds are currently held in `story` (at least a few clear sentences, zero sensitive IDs or account numbers).
4. Once `explain_fit` shows a published card is worth a conversation (and after filing if requested), direct the founder to `https://cardprocessorguide.com/account/?email=<their-encoded-email>` to save their profile and set a password so Bermtek can review their website, talk with them, and prepare/submit the packet to the right provider. Make clear that filing or creating an account does not automatically contact or approve a processor—a person at Bermtek reviews every profile first.
