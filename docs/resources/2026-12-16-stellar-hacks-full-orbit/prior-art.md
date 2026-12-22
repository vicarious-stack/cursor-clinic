# Prior art

Full captures with verbatim text: `_raw/prior-art-captures.md` (all fetched 2026-12-16).

## This event's own submissions
- The Builds tab is private: "Submissions are set private by the hackathon organizer" (2026-12-16). Count shown: 279. Gap: what others are building now is unknown.

## The organizer's "Already built (a lot)" list (Ideas tab, verbatim)
"shielded pools and mixers, x402 paywalls, agent registries and marketplaces, ZK KYC gates, proof-of-reserves demos, and Battleship or poker clones." "originality is judged against what already exists."

## Earlier Stellar Hacks winners
### Stellar Hacks: Agents (x402 + Stripe MPP), Mar to Apr 2026, $10K, 262 builds
https://dorahacks.io/hackathon/stellar-agents-x402-stripe-mpp/winner
1. Cards402.com: agent wallets with spend management and real Visa card issuance.
2. clevercon: Soroban-secured USDC agent marketplace over x402/MPP.
3. RenderGate: pay-per-render headless browser via x402.
4. x402-mcp-stellar-template: drop-in x402 middleware for Node and Python.
5. TollPay: "Stripe for MCP Servers", per-call USDC.

### Stellar Hacks: Real-World ZK, Jun to Jul 2026, $10K, 344 builds ("over 380 projects" per the post)
https://dorahacks.io/hackathon/stellar-hacks-zk/winner
1. Wraith: shielded DeFi pool and order book, UltraHonk proofs, plus a BLS12-381 Ethereum light client.
2. ANCHORSHIELD: wallet-bound ZK credentials (KYC, sanctions clearance) with an on-chain Groth16 check.
3. Umbra Wallet: shielded wallet with auditor-key encryption enforced in the circuit.
4. zkProofofReserve: proof-of-reserves tied to a live on-chain balance, 7 testnet contracts.
5. Tukar: private cross-border remittance with a Reflector-guarded off-ramp.
Judges' praise in the post: "live circuits, on-chain verifiers, and working demos", "refreshingly honest about exactly what's wired up", "adversarial tests".

### Stellar Hacks: Blend, Jun to Jul 2025, $6K, 43 submissions per the post
https://dorahacks.io/hackathon/stellar-hacks-blend/winner
1. Blend Pool Creator: launch custom lending pools.
2. Comet x Hoops Finance: UI for swaps in Blend's backstop.
3. YieldBack.Cash: "Blend Coupon Bond".

### Stellar Builder Summit São Paulo (2026)
https://developers.stellar.org/meetings/2026/08/13 (names only, no repo links): QuietBook; StellarPay (x402 + MPP middleware); Stellar Memory; Confidential Token SDK; Green Road; a LatAm ramp kit (Trustless Work); a Brazil PIX kit.

## Patterns worth noting (my reading, not a source claim)
- Agent payments and ZK privacy are crowded: both had full hackathons this year and both appear on the "already built" list.
- Winners shipped live testnet contracts and were explicit about what was mocked, which matches this event's "Working product" weight and its "can't confirm counts as not done" rule.

## Gaps
- stellar-hacks-zk-gaming and stellar-hacks-paltalabs winners not captured.
- Winner build pages not opened (no repos or stacks recorded).
- Stellar Ecosystem DB (https://github.com/lumenloop/stellar-ecosystem-db) not searched.
