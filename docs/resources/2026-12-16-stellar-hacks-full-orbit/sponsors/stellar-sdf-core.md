# Stellar core (SDF): network, protocol, tooling

Sponsor: Stellar Development Foundation (sole sponsor of the event).
Sources: DoraHacks Resources tab (2026-12-16, cloud browser, primary); developers.stellar.org software-versions (WebFetch stored copy 2026-10-27, stale); Stellar Hackathon FAQ https://github.com/briwylde08/stellar-hackathon-faq (WebFetch stored copy 2026-12-16, community, linked from the Resources tab).

## Versions to build against (Resources tab, verbatim)
"Mainnet and testnet both run Protocol 30 "Bell". Use Stellar CLI 30.0.1, Soroban Rust SDK 30.0.0 and JavaScript SDK 17.4.0 (Node 22.12 or later)."
- Live versions page: https://developers.stellar.org/docs/networks/software-versions. My copy was stale (Protocol 29, CLI 28.1.0, dated 2026-10-27). Re-check before pinning.

## Protocol upgrades in 2026 (Resources tab)
| Protocol | Month | What it adds (page wording) | Guide |
|---|---|---|---|
| 25 "X-Ray" | January | BN254 and Poseidon host functions for verifying ZK proofs on-chain | https://stellar.org/blog/developers/stellar-x-ray-protocol-25-upgrade-guide |
| 26 "Yardstick" | May | contracts can create trustlines and accounts, precise TTL control, more BN254 math | https://stellar.org/blog/foundation-news/stellar-yardstick-protocol-26-upgrade-guide |
| 27 "Zipper" | July | delegated authentication for smart accounts | https://stellar.org/blog/foundation-news/stellar-zipper-protocol-27-upgrade-guide |
| 28 "Adapter" | September | faster ledgers, one-update upgrades for a fleet of contracts, sparse maps | https://stellar.org/blog/developers/adapter-protocol-28-upgrade-guide |
| 29 | (not listed) | Named on the Details tab; no entry on the Resources tab. Gap. | — |
| 30 "Bell" | November | muxed contract addresses, ML-DSA post-quantum signature verification, millisecond timestamps | https://stellar.org/blog/developers/bell-protocol-30-upgrade-guide |

Also: all upgrades https://stellar.org/protocol-upgrades; live limits https://lab.stellar.org/network-limits; delegate-auth example https://developers.stellar.org/docs/build/smart-contracts/example-contracts/delegate-auth.

## Network constants
- Passphrases (versions page copy): Mainnet "Public Global Stellar Network ; September 2015"; Testnet "Test SDF Network ; September 2015"; Futurenet "Test SDF Future Network ; October 2022".
- Endpoints (FAQ repo): testnet Horizon https://horizon-testnet.stellar.org; testnet RPC https://soroban-testnet.stellar.org; mainnet Horizon https://horizon.stellar.org. Mainnet RPC needs a provider: https://developers.stellar.org/docs/data/apis/rpc/providers.
- Suggested env-var names (mine, not from a source): `STELLAR_NETWORK`, `STELLAR_RPC_URL`, `STELLAR_HORIZON_URL`, `STELLAR_NETWORK_PASSPHRASE`, `STELLAR_SECRET_KEY` (never committed).

## Gotchas (FAQ repo, community source; my paraphrase)
- Simulate (`simulateTransaction`) before sending a Soroban transaction, then poll while status is PENDING.
- Classic assets need trustlines before a payment lands.
- Memos are limited to 28 bytes (text).
- The testnet USDC issuer differs between DEX, Blend and Etherfuse setups; check which one a protocol uses.
- DeFindex API returns HTTP 201 on success.
- Wrap XLM via the Stellar Asset Contract (SAC) to use it in contracts.

## Tooling (Resources tab)
- Stellar CLI https://developers.stellar.org/docs/tools/cli; Scaffold Stellar https://developers.stellar.org/docs/tools/scaffold-stellar ("Contracts, frontend and typed clients in one project."); OpenZeppelin Contracts for Stellar https://developers.stellar.org/docs/tools/openzeppelin-contracts; Stellar Registry https://developers.stellar.org/meetings/2026/11/12 ("On-chain names and versions for contracts."); RPC queryEvents (beta) https://developers.stellar.org/docs/data/apis/rpc/api-reference/methods/queryEvents; fuzzing https://developers.stellar.org/docs/build/guides/testing/fuzzing.
- Lab https://lab.stellar.org ("Inspect transactions, fund testnet accounts, explore contracts."); SDKs https://developers.stellar.org/docs/tools/sdks.
- Wallets: Stellar Wallets Kit https://stellarwalletskit.dev (repo https://github.com/Creit-Tech/Stellar-Wallets-Kit); Varial, formerly Freighter https://stellar.org/blog/foundation-news/freighter-is-now-varial.
- AI help: Raven MCP https://raven.stellar.org (MCP endpoint https://raven.stellar.org/mcp); Stellar Skills https://skills.stellar.org/; https://github.com/stellar/stellar-dev-skill; https://developers.stellar.org/llms.txt.
- Ecosystem: https://github.com/stellar/ecosystem-resources/ ; Ecosystem DB https://github.com/lumenloop/stellar-ecosystem-db ("Find existing work before building from scratch."; not read in this run).

## Gaps
- Protocol 29 contents not captured.
- Live software-versions page not re-read (only a stale stored copy).
