# Smart accounts, passkeys and fee sponsorship

Sources: DoraHacks Resources tab (2026-12-16, primary); https://github.com/stellar/smart-account-kit README (WebFetch stored copy 2026-11-30).

## Links (Resources tab)
- Smart wallets guide https://developers.stellar.org/docs/build/guides/contract-accounts/smart-wallets
- Smart Account Kit https://github.com/stellar/smart-account-kit — "TypeScript client for OpenZeppelin smart accounts: passkeys, multiple signers, spending-limit policies."
- OpenZeppelin Relayer https://developers.stellar.org/docs/tools/openzeppelin-relayer — "Sponsored fees through the Channels service."
- Passkey Guestbook tutorial https://developers.stellar.org/docs/build/apps/guestbook — "The fastest route to a seedless demo."
- Warning (verbatim): "The smart-account client kits have not completed a public audit yet. Keep demos on testnet or at small value."
- Protocol 27 "Zipper" added delegated authentication for smart accounts; Protocol 30 "Bell" added ML-DSA post-quantum signature verification (see `stellar-sdf-core.md`).

## Smart Account Kit (README stored copy 2026-11-30)
- npm `smart-account-kit` (version not stated); Node >=22.12.0; `pnpm add smart-account-kit @stellar/stellar-sdk@^17.4.0`.
- Config: `rpcUrl`, `networkPassphrase`, `accountWasmHash`, `webauthnVerifierAddress`; optional `relayerUrl`, `storage`, `ed25519VerifierAddress`, `defaultPolicies`, `indexerUrl` (Mercury default).
- API as listed: `createWallet(appName, userName, options?)`; `connectWallet(options?)`; `sign(transaction, options?)`; `signAndSubmit(transaction, options?)`; `signAuthEntry(authEntry, { contextRuleIds, ... })`; `transfer(tokenContract, recipient, amount, options?)`; `signers.addPasskey(contextRuleId, appName, userName, options?)`; `signers.addDelegated(contextRuleId, address)`; `policies.add(contextRuleId, policyAddress, installParams)`; `rules.add(contextType, name, signers, policies, validUntil?)`.
- Spending limit: `kit.convertPolicyParams('spending_limit', createSpendingLimitParams(limitStroops, LEDGERS_PER_DAY))` then `signAndSubmitAdmin`.
- Recommended account build: stellar-accounts v0.8.0, wasm hash starting `c514d35e…` (truncated in my extract; gap). Older hashes `1b5f4534…`, `203e2970…` for `acceptedWasmHashes`.
- Warnings: "unaudited integration software"; the default deployer keypair is public and shared, so never fund it on mainnet; set `relayerUrl` or your own deployer secret.
- Env-var names (mine): `ACCOUNT_WASM_HASH`, `WEBAUTHN_VERIFIER_ADDRESS`, `RELAYER_URL`, `DEPLOYER_SECRET` (never committed).

## Gaps
- Full v0.8.0 wasm hash; webauthn verifier contract addresses per network; OpenZeppelin Contracts v0.8 docs not read.
