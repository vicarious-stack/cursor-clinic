# Agent payments: x402 and MPP

Sources: DoraHacks Resources tab (2026-12-16, primary); https://developers.stellar.org/docs/build/agentic-payments/x402 (WebFetch stored copy 2026-10-26); https://developers.stellar.org/docs/build/agentic-payments/mpp (WebFetch stored copy 2026-10-25). Re-check both live pages before building.

## Links (Resources tab)
- x402 on Stellar https://developers.stellar.org/docs/build/agentic-payments/x402 · facilitator https://developers.stellar.org/docs/build/agentic-payments/x402/built-on-stellar
- MPP https://developers.stellar.org/docs/build/agentic-payments/mpp — "One-off charges and streaming sessions over payment channels."
- Stellar CLI for Agents https://developers.stellar.org/docs/tools/cli/agent-cli — "Token commands, skills and safety guidance for agents that hold and move money." · Pay x402 from the CLI https://developers.stellar.org/docs/tools/cli/agent-cli/guides/pay-for-apis-x402 · plugin list https://developers.stellar.org/docs/tools/cli/plugins-list
- Mixtape (Details tab): "x402 and MPP payments on mainnet".

## x402 (stored copy 2026-10-26)
- Coinbase's open protocol for per-request HTTP payments; on Stellar it uses Soroban authorization (signed auth entries).
- Networks: testnet (`stellar:testnet`) and mainnet. Assets: any SEP-41 token, default USDC.
- USDC testnet: issuer GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5, SEP-41 contract CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA.
- USDC mainnet: issuer GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN, SEP-41 contract CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75.
- Wallets that sign auth entries: Freighter (extension), Albedo, Hana, HOT, Klever, OneKey, Scopuly. "Freighter Mobile doesn't support x402."
- Facilitators: Coinbase x402 Facilitator (Stellar testnet, sponsored fees); OpenZeppelin Relayer x402 plugin (/verify, /settle, /supported; x402 v2 spec), testnet https://channels.openzeppelin.com/x402/testnet, mainnet https://channels.openzeppelin.com/x402; Vellar (community, testnet only, unaudited).
- Packages and repos: npm `x402-stellar`; https://github.com/stellar/x402-stellar ; https://github.com/coinbase/x402 ; https://github.com/OpenZeppelin/relayer-plugin-x402-facilitator.
- Env-var names (mine): `X402_FACILITATOR_URL`, `X402_PAY_TO`, `OZ_CHANNELS_API_KEY`.

## MPP (stored copy 2026-10-25)
- Extends HTTP 402. On Stellar it uses the SAC `transfer`, "without an external facilitator".
- Intents: Charge (default pull: client signs auth entries, server broadcasts; optional sponsored path; push: client broadcasts and sends `signedHash`) and Session (one-way payment channel; off-chain cumulative commitments; server closes the channel to settle).
- Install: `npm install @stellar/mpp mppx @stellar/stellar-sdk`; subpaths `@stellar/mpp/charge/server`, `@stellar/mpp/charge/client`.
- Guides: charge https://developers.stellar.org/docs/build/agentic-payments/mpp/charge-guide.md ; session https://developers.stellar.org/docs/build/agentic-payments/mpp/channel-guide.md ; spec https://mpp.dev ; SDK https://github.com/stellar/stellar-mpp-sdk ; channel contract https://github.com/stellar-experimental/one-way-channel.

## Prior art warning (Ideas tab)
"x402 paywalls" and "agent registries and marketplaces" are on the "Already built (a lot)" list. The Agents hackathon winners are in `../prior-art.md`.

## Gaps
- No function signatures or code samples captured for either library.
- No MPP contract addresses on the page.
