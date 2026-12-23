# Cursor Clinic — Stellar Hacks: Full Orbit submission draft

Copy these into the DoraHacks form. Nothing has been filled in or submitted on the platform. Deadline: **2026-12-29 20:00 UTC**.

| Field | Value |
| --- | --- |
| Project name | Cursor Clinic |
| One-line summary | Replay two saved positions on Stellar Testnet and see which already-handled operation comes back after a restart. |
| Event and track | Stellar Hacks: Full Orbit, open pool (developer tooling) |
| Source code | https://github.com/vicarious-stack/cursor-clinic |
| Network | Stellar Testnet |
| Project account | `GBQMVZEWML3D2OQMEAQHBBE7RMFA3CEGBC5UUWYFFKKM4WADS55NCULI` |
| Contract IDs | None. The app reads classic Stellar operations; use the transaction hashes below. |
| Stack | Strict TypeScript, Node built-in HTTP and fetch, Horizon Testnet, HTML/CSS |
| Team | Solo builder with AI assistance. The entrant fills in profile and team fields. |
| Demo video | [Captioned demo video](https://github.com/vicarious-stack/cursor-clinic/releases/tag/demo-walkthrough) |

## Description

A program that reads Stellar operations saves a cursor so it can carry on after a restart. If the save lags behind the work, the next run reads an operation it already handled, and two operations in one transaction share a transaction hash, so the hash cannot tell you which one came back.

Cursor Clinic is a short exercise for developers who build or take over such a reader. It shows the same operation feed read from two saved cursors side by side and marks the exact operation ID that returns. The default feed is eleven operations this project signed with its own Testnet account. You can re-read the pages live from Horizon, or look at a labelled third-party sample from a public ledger.

The stop and the saved cursors are simulated, the two samples are fixed, and the project's operations are placeholder Manage Data entries. It is a teaching tool, not a production monitor.

## How to run

```sh
npm ci
npm run build
npm start
```

Open http://127.0.0.1:4173/ and choose **Resume both**. Node 22.12 or later. No environment variables. `npm run verify:testnet` re-checks the on-chain evidence.

## Testnet transactions

- https://stellar.expert/explorer/testnet/tx/945dee05bf7b425f4a3ed735c99783a0df128cd35710b09cc4cd1ac0522aef39
- https://stellar.expert/explorer/testnet/tx/5a664d8f2f9f2a655e81b8e1b99c15691eb01592801b855c9625345b998aa846
- https://stellar.expert/explorer/testnet/tx/7d042d19b8902f4b5195dcb7616263df9075375924b89deb0a154400aa7da021
- https://stellar.expert/explorer/testnet/tx/a49ccb2bf32b3df9cb6ce4c0fc6abf9b99570ceb6510fa69081471804b4f5e1c

## Before pressing Submit

- The entrant signs in to DoraHacks and checks eligibility against the [official rules](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules).
- Run `npm run verify:testnet` once more. A Testnet reset would remove the transactions.
