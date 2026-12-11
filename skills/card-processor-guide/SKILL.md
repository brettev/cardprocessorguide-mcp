---
name: card-processor-guide
description: Compare published card processors and file a match profile for a business that asked. Use when a person wants a merchant account, a Stripe or PayPal alternative, help after a processor closed or held funds, or an agent should talk to Card Processor Guide. No login is required to read options.
---

# Card Processor Guide

Card Processor Guide is operated by Bermtek LLC. It introduces businesses to payment processors. It is not a processor and it does not hold funds. Bermtek may earn a commission if a partner approves an account. The partner decides approval, pricing, and reserves.

The MCP server is public. No API key and no login.

Endpoint: `https://api.cardprocessorguide.com/mcp`

Instructions: https://cardprocessorguide.com/agents/

## Do this

1. Call `list_published_options` before you name a rate. Quote the source page. The checked date is on the result. The numbers are not a quote.
2. Call `explain_fit` with country, industry, situation, chargebacks, MATCH, and why they are looking. If the result says facts are missing, ask the business and call it again. Do not recommend a processor from a partial answer.
3. A MATCH listing or a high chargeback band is a poor fit for a low-risk card. Say that. Do not talk the business into a card the tool marked poor fit.
4. Call `submit_match_profile` only if the business asked you to file. Set `consentShare` to true only because they asked. Put what they sell, why they are looking, and whether funds are held in the story.
5. When `createAccount.createNow` is true, have the business create an account at https://cardprocessorguide.com/account/. Email and a password of at least 10 characters. That account saves the application. After a person reviews the profile, the packet for that provider is signed there.
6. Stop. Do not tell them they are approved. Do not contact a processor yourself.

## Refuse

Do not put any of these in a tool argument:

- Social Security number
- EIN
- Bank account or routing number
- Card number
- Identity document
- A login to a bank or a processor

If the business offers one, tell them the provider collects it on the provider's own form.

## Do not

- Retry a successful `submit_match_profile`. A second call creates a second profile.
- Invent a rate, a reserve, or an approval.
- Send them to create an account before a published card is worth a conversation.
- Treat a guide profile (Stripe, Square, PayPal, and the other articles) as a partner Bermtek will introduce. Introduction cards are the `introductionPartners` list.
