# Prior-art captures (raw)

Fetched 2026-12-16 with the session's cloud browser (DoraHacks pages are JS-rendered). Text in quotes is verbatim from the page. Anything else is my summary of the page.

## Stellar Hacks: Agents (x402 + Stripe MPP)
Source: https://dorahacks.io/hackathon/stellar-agents-x402-stripe-mpp/winner (fetched 2026-12-16, cloud browser)
- Submission 2026/03/30 to 2026/04/13 (UTC). Prize pool $10K. 262 builds.
- Prize split: 1st $5,000, 2nd $2,000, 3rd $1,250, 4th $1,000, 5th $750 (in XLM).

| Place | Project | Page text (verbatim or summary) | Build |
|---|---|---|---|
| 1st | Cards402.com | "Stellar powered OWS wallets for Agents with full spend management and instant real Visa card issuance." | https://dorahacks.io/build/42819 |
| 2nd | clevercon | Summary: Soroban-secured USDC agent marketplace using x402/MPP | https://dorahacks.io/build/42656 |
| 3rd | RenderGate | Summary: pay-per-render headless browser via x402 | https://dorahacks.io/build/42807 |
| 4th | x402-mcp-stellar-template | Summary: drop-in x402 middleware for Node and Python | https://dorahacks.io/build/42579 |
| 5th | TollPay | "Stripe for MCP Servers"; summary: per-call USDC payments | https://dorahacks.io/build/42585 |

## Stellar Hacks: Real-World ZK
Source: https://dorahacks.io/hackathon/stellar-hacks-zk/winner (fetched 2026-12-16, cloud browser)
- Submission 2026/06/15 07:00, deadline 2026/06/29 19:00, extended to 2026/07/03 17:00 (UTC). Prize pool 10,000 USD. 344 builds, 678 hackers listed on tabs; the winner post says "678 hackers registered and over 380 projects were submitted".
- Submission requirements on that event: "GitHub/Gitlab/Bitbucket Link Required • Demo Video Required" (Full Orbit makes video optional; see event.md).
- Prize split: "First Place: $5,000 in XLM Second Place: $2,000 in XLM Third Place: $1,250 in XLM Fourth Place: $1,000 in XLM Fifth Place: $750 in XLM"

| Place | Project | Organizer's write-up (verbatim excerpt) | Build |
|---|---|---|---|
| 1st | Wraith | "A fully shielded DeFi pool + order book on Stellar, gated end-to-end by zero-knowledge proofs. Deposits, withdrawals, transfers, and order place/match/cancel are all verified on-chain with UltraHonk proofs, and the team went even further and built a from-scratch BLS12-381 Ethereum light client for a cross-chain bridge. Ambitious, live on testnet, and refreshingly honest about exactly what's wired up." | https://dorahacks.io/build/46348 |
| 2nd | ANCHORSHIELD | "Privacy-preserving credentials that can't be lent, sold, or replayed. It folds the holder's wallet key into the credential's leaf, nullifier, and action-binding, so a credential is cryptographically tied to you — backed by a real on-chain BLS12-381 Groth16 pairing check that gates actual token transfers and attestations." | https://dorahacks.io/build/46373 |
| 3rd | Umbra Wallet | "A shielded wallet where compliance is baked into the cryptography, not bolted on. Umbra constrains Baby Jubjub ElGamal encryption inside the same circuit as the transfer proof, so the contract rejects any transaction not encrypted to the designated auditor's key — private by default, auditable by guarantee. Built on a real BN254 Groth16 shielded pool with Poseidon." | https://dorahacks.io/build/46541 |
| 4th | zkProofofReserve | "Proof-of-reserves that proves a fact about the chain, not just a number. It ties the attestation to a live on-chain token balance via require_auth, backed by real Circom/Groth16 circuits, a from-scratch BN254 pairing verifier on Soroban, 7 live contracts on testnet, and adversarial tests that correctly reject insolvent and negative-balance cases." | https://dorahacks.io/build/46507 |
| 5th | Tukar | "A privacy pool with a compliant, oracle-guarded off-ramp. Tukar's pool contract builds its own verifier inputs from typed on-chain signals (nullifiers, commitments, root, recipient) instead of trusting the caller, and adds a live Reflector oracle read as a load-bearing slippage gate on withdrawal. A clean deposit → off-ramp → disclose flow." | https://dorahacks.io/build/46474 |

What judges praised there (from the write-up, verbatim fragments): "live circuits, on-chain verifiers, and working demos"; "refreshingly honest about exactly what's wired up"; "adversarial tests".

## Stellar Builder Summit São Paulo (2026)
Source: https://developers.stellar.org/meetings/2026/08/13 (fetched 2026-12-16 via WebFetch). Project names only; the page gives no repo links.
- Named projects: QuietBook; StellarPay (x402 + MPP middleware); Stellar Memory; Confidential Token SDK; Green Road; a LatAm ramp kit (Trustless Work); a Brazil PIX kit.

## Stellar Hacks: Blend (first Stellar Hacks mini hackathon, 2025)
Source: https://dorahacks.io/hackathon/stellar-hacks-blend/winner (fetched 2026-12-16, cloud browser)
- Submission 2025/06/18 07:00, deadline 2025/07/07 07:00 (UTC). Prize pool 6,000 USD. 39 builds and 136 hackers on the tabs; the winner post says "With 43 submissions".
- Award: "Blend Composability Award — For the best projects showing composability with Blend on Stellar."
- Prize split (verbatim from the post): "1st Place ($3,000 XLM) … 2nd Place ($2,000 XLM) … 3rd Place ($1,000 XLM)"

| Place | Project | Card text (verbatim) | Build |
|---|---|---|---|
| 1st | Blend Pool Creator (by ELDEVODE) | "The Blend Pool Creator simplifies launching custom lending pools on Stellar network." | https://dorahacks.io/build/27438 |
| 2nd | Comet x Hoops Finance (by punkrockerkoh & silence48) | "Fully functional UI to do Swaps in Blend's Backstop" | https://dorahacks.io/build/27417 |
| 3rd | YieldBack.Cash (by KBenster) | "Blend Coupon Bond" | https://dorahacks.io/build/27456 |

The post also links a feedback survey form; not followed (not part of extraction).

## Not captured (gaps)
- stellar-hacks-zk-gaming and stellar-hacks-paltalabs winner pages: listed by web search, not opened in this run.
- Build pages (/build/<id>) for the winners above: not opened, so repos, stacks and demo links are not recorded here.
