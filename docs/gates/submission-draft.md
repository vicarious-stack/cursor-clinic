# Cursor Clinic — Stellar Hacks: Full Orbit submission draft

**Status:** Internal drafting only. This is not a submitted application, publication, eligibility determination, license grant, or claim that the product runs. The DoraHacks identity was not verified at campaign intake. The verified eligible entrant must review the requirements and complete any submission manually. The official DoraHacks deadline is 2026-12-29 20:00 UTC; the separate P1 campaign cutoff is 2026-12-22 22:54:15 UTC.

| Known event field | Draft |
|---|---|
| Project name | Cursor Clinic |
| One-liner | Replay two saved positions on Stellar Testnet to see which previously handled operation returns after a restart. |
| Team | Solo builder with AI assistance. No name, identity, legal status, or eligibility attested here. |
| Track / bounties | Open, the sole official pool; developer tooling. No sponsor bounty claimed. |
| Tech stack | Strict TypeScript on Node 22.12+, native Node HTTP/fetch, semantic HTML/CSS, and public Stellar Testnet Horizon GETs. No Stellar SDK, signing, writes, account access, paid service, or deployed contract planned. |
| Network | Stellar Testnet only; fixed closed ledger 6389159. |
| Live deployment and contract addresses | Not applicable. No live host or deployed contract is planned. |

## Description

Cursor Clinic is an onboarding exercise for Stellar integration maintainers. The planned local demo shows a simulated reader stopping after row 3 in a fixed eight-operation window. **Resume both** compares the page from a save after row 2 with the page from a save after row 3. In the observed source inputs, the older save returns operation `27441228953956353` again; the last-completed save starts with `27441228953956354`. Those two operations share a transaction hash, so the comparison distinguishes them by exact operation ID. The planned demo keeps every returned row and labels the earlier captured Testnet fixture separately from verified live Testnet responses. The interruption and saved positions are simulated; no live operations, application-created transactions, production incident, ledger completeness, or delivery guarantee are implied.

## GitHub/Gitlab/Bitbucket Link Required

TBD-post-build:verified public project repository URL

The existing project repo is private; a private link is not a substitute for the public source required by the event. Before any public submission, the authorized closing pass must verify the release scope, timing/history and rights, select or confirm an appropriate project license without misattribution, and verify the public source URL. No project license has been selected or granted here.

## How to run

Planned judge path: with Node 22.12+ and npm, run `npm ci` then `npm run build`. The one start command is `npm start`. Open `http://127.0.0.1:4173/` and select **Resume both**. No application environment variables, credentials, or external hosting are planned. After install/build the default captured path is intended to work offline. Selecting **Try live Testnet** is a separate optional action; the page shows captured fallback if any of the three reads fail or disagree. Confirm the built commands and status from actual evidence before copying this text into an entry.

## Stellar verification

Read-only source requests: [initial](https://horizon-testnet.stellar.org/ledgers/6389159/operations?cursor=&include_failed=true&limit=8&order=asc), [older resume](https://horizon-testnet.stellar.org/ledgers/6389159/operations?cursor=27441228953952257&include_failed=true&limit=8&order=asc), [last-completed resume](https://horizon-testnet.stellar.org/ledgers/6389159/operations?cursor=27441228953956353&include_failed=true&limit=8&order=asc).

Third-party Testnet transaction examples observed during Step 0: [rows 3–4](https://horizon-testnet.stellar.org/transactions/9b71041103dca5b0d66144dd6f501a23dd8aeac865f37a904e78dcbe1b2942b5), [row 1](https://horizon-testnet.stellar.org/transactions/74d71e5b64495894134ecbe75d1b6ea0ba67e2a5f85e9cc72ac61a4147e4c09d), and [row 2](https://horizon-testnet.stellar.org/transactions/f12a6673502e1c997684b672489ef7593eddfd2c22a8b29f53446aeffb81234a). These are sample inputs, not actions taken by Cursor Clinic or proof that the entry satisfies the event's Stellar requirement. Separately confirm what the built app actually demonstrates; disclose if the live path yielded only captured fallback. Testnet history may reset or expire.

## Demo video (event optional; planned in P1)

TBD-post-build:verified demo video URL

## Closing checks, not portal attestations

The [event Details](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail) and [Official Rules](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules) are the sources for the known requirements above; this draft does not assume any account-specific form fields. Review the exact verified portal requirements and work within the event window. Only work completed during the submission period is scored. Confirm rights and sufficiency of the source and artifacts before proposing a public submission. Never include secrets, credentials, or private approval material. No live host is required for the planned local demo.
