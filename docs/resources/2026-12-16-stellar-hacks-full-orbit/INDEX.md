# Resource pack INDEX — Stellar Hacks: Full Orbit

- Event: https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail
- Pack date: 2026-12-16. Extracted by resource-extractor (Step 0a), extraction only: no log-in, registration, form or wallet.
- Deadline: 2026/12/29 20:00 UTC (Dec 30, 01:30 IST). See `event.md`.
- Tollgate report: `../../tollgate/2026-12-16-tollgate.md`.
- Status: written to the project files folder. Not yet committed or pushed: no project repo exists yet.

## Files
| File | What it holds |
|---|---|
| `event.md` | Dates, judging weights, prizes, submission rules, eligibility, verification, version baseline |
| `tracks.md` | No tracks (single open pool); Ideas tab tiers; "already built" list |
| `sponsors/stellar-sdf-core.md` | Protocol 25–30, versions, endpoints, tooling, gotchas |
| `sponsors/agent-payments-x402-mpp.md` | x402, MPP, Agent CLI, USDC addresses, facilitators |
| `sponsors/smart-accounts.md` | Smart Account Kit API, passkeys, relayer |
| `sponsors/oracles.md` | RedStone, Reflector, Chainlink, Pyth, Band, DIA addresses |
| `sponsors/cross-chain-stablecoins.md` | CCTP addresses, LayerZero, Axelar, USDT0 links |
| `sponsors/zk-privacy.md` | BN254/Poseidon host functions, verifiers, Confidential Tokens |
| `sponsors/defi-protocols.md` | Blend addresses, other protocol links |
| `prior-art.md` | Earlier Stellar Hacks winners and the organizer's "already built" list |
| `_raw/` | Verbatim captures the files above are built from |

## Provenance
| Source | Fetched (2026-12-16) | Tool | Type | Notes |
|---|---|---|---|---|
| DoraHacks Details tab | ~20:31 UTC | cloud browser | primary | `_raw/dorahacks-detail.md` |
| DoraHacks Resources tab | ~20:34 UTC | cloud browser | primary | `_raw/dorahacks-resources.md` |
| DoraHacks Official Rules | ~20:35 UTC | cloud browser | primary | last updated Dec 9, 2026 |
| DoraHacks Ideas tab | ~20:36 UTC | cloud browser | primary | `_raw/dorahacks-ideas.md` |
| DoraHacks Builds tab | ~20:36 UTC | cloud browser | primary | private; gap |
| developers.stellar.org software-versions | stored copy 2026-10-27 | WebFetch | primary, stale | conflicts with Resources tab |
| developers.stellar.org x402 | stored copy 2026-10-26 | WebFetch | primary | |
| developers.stellar.org MPP | stored copy 2026-10-25 | WebFetch | primary | |
| developers.stellar.org oracle providers | live | WebFetch | primary | |
| developers.stellar.org ZK | live | WebFetch | primary | page held an agent directive; ignored |
| github.com/stellar/smart-account-kit | stored copy 2026-11-30 | WebFetch | primary | wasm hash truncated |
| developers.circle.com CCTP Stellar contracts | live | WebFetch | primary | |
| docs.blend.capital mainnet deployments | stored copy 2026-12-15 | WebFetch | primary | no testnet addresses |
| github.com/briwylde08/stellar-hackathon-faq | stored copy 2026-12-16 | WebFetch | secondary (community) | linked from Resources |
| DoraHacks Agents winners | ~21:00 UTC | cloud browser | primary | |
| DoraHacks Real-World ZK winners | ~21:10 UTC | cloud browser | primary | |
| DoraHacks Blend winners | ~21:12 UTC | cloud browser | primary | |
| developers.stellar.org meeting 2026-08-13 | live | WebFetch | primary | names only |

"Stored copy" means WebFetch served a cached version; its date is shown. Re-check those pages live before relying on a version number or address.

## Conflicts
- Versions: Resources tab says Protocol 30, CLI 30.0.1, soroban-sdk 30.0.0, JS SDK 17.4.0. The stored versions page (2026-10-27) shows Protocol 29 and CLI 28.1.0. Go by the Resources tab.
- Protocol count: Details tab names six upgrades including "Protocol 29"; Resources tab lists five with no Protocol 29 entry.
- Submission counts in winner posts differ from the tab counters (ZK: 344 vs "over 380"; Blend: 39 vs 43).

## Gaps
- This event's Builds tab is private, so current competition is unknown.
- Protocol 29 contents not captured.
- No function signatures for x402 or MPP libraries.
- Smart Account Kit v0.8.0 wasm hash truncated; webauthn verifier addresses not captured.
- Blend testnet addresses not read (linked JSON in blend-utils).
- LayerZero, Axelar, USDT0, Confidential Tokens, Private Payments, OpenZeppelin Contracts, Scaffold Stellar and Agent CLI pages not read.
- Addresses for Soroswap, DeFindex, Aquarius, Curve, AXIS, Zenex, Templar, XOXNO not captured. Sushi and Spectra have no links.
- zk-gaming and paltalabs winners, winner build pages and the Stellar Ecosystem DB not captured.

## Secrets
None stored. Env-var names only (e.g. `STELLAR_SECRET_KEY`, `RELAYER_URL`, `PYTH_LAZER_TOKEN`).

## Next
Hand to idea-forge with this folder as its primary source, once the pack is committed to the project repo.
