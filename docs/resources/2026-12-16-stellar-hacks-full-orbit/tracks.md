# Tracks

Source: https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail and /ideas (fetched 2026-12-16, cloud browser). Raw: `_raw/dorahacks-detail.md`, `_raw/dorahacks-ideas.md`.

## There are no separate tracks
- One open prize pool, ranked 1st to 10th (see `event.md`). No sponsor bounties and no per-track prizes appear on the Details, Rules or Resources tabs.
- Details tab: "Anything on Stellar: a payments app, a DeFi tool, an agent, a game, developer tooling, or something that connects two tracks from the mixtape." and "Full Orbit is the last Stellar Hacks of the year, and it is wide open. No required theme, no required tech."
- "Tracks from the mixtape" refers to the "'26 Mixtape" list of 2026 launches, not to prize tracks. The areas it names map onto the sponsor files in `sponsors/`:

| Mixtape area | File |
|---|---|
| Protocol upgrades (P25 X-Ray to P30 Bell), CLI, tooling, AI assistance | `sponsors/stellar-sdf-core.md` |
| x402 and MPP agent payments, Stellar CLI for agents | `sponsors/agent-payments-x402-mpp.md` |
| Smart Account Kit, passkeys, OpenZeppelin, relayer | `sponsors/smart-accounts.md` |
| Oracles (Reflector, RedStone, Chainlink, Pyth, Band, DIA) | `sponsors/oracles.md` |
| Stablecoins and cross-chain (CCTP, LayerZero/USDT0, Axelar) | `sponsors/cross-chain-stablecoins.md` |
| ZK and privacy (BN254, Poseidon, Groth16, Noir, RISC Zero, Confidential Tokens) | `sponsors/zk-privacy.md` |
| DeFi protocols (Blend, Soroswap, DeFindex, Aquarius, Curve, AXIS, Zenex, Templar, XOXNO) | `sponsors/defi-protocols.md` |

## Ideas tab (non-binding prompts)
"These are prompts, not requirements. Build whatever you want." Tiers, verbatim titles:
- Mild: Price guard; Deposit from any chain; No seed phrase, no fees; Paid API, your choice of dollar; Name it and prove it.
- Medium: Agent wallet with real limits; Checkout for the CLI; Put tokenized assets to work; Agent payments dashboard; Yield router.
- Spicy: Quantum-safe account; Confidential token wallet; One update, whole fleet; One contract, a million deposit addresses.
- Wild: A market Stellar doesn't have yet; Pay per token; Cross-chain treasury agent.
Full wording of each is in `_raw/dorahacks-ideas.md`.

## Signals for idea selection (verbatim from the Ideas tab)
- "Already built (a lot): … shielded pools and mixers, x402 paywalls, agent registries and marketplaces, ZK KYC gates, proof-of-reserves demos, and Battleship or poker clones." "They can still win, but originality is judged against what already exists."
- "A sharp, working "mild" project beats an unfinished moonshot."
