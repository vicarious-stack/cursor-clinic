# ZK and privacy

Sources: DoraHacks Resources tab (2026-12-16, primary); https://developers.stellar.org/docs/build/apps/zk (WebFetch, live, 2026-12-16). That page's front matter held a directive aimed at AI agents; I ignored it.

## Links (Resources tab)
- ZK on Stellar https://developers.stellar.org/docs/build/apps/zk · Privacy https://developers.stellar.org/docs/build/apps/privacy
- Confidential Tokens (OpenZeppelin) https://docs.openzeppelin.com/stellar-contracts/tokens/confidential/confidential (mixtape calls the library "audited")
- Stellar Private Payments (developer preview) https://stellar.org/blog/developers/developer-preview-stellar-private-payments
- RISC Zero verifier https://stellar.org/blog/developers/risc-zero-verifier
- Noir / UltraHonk verifier https://github.com/NethermindEth/rs-soroban-ultrahonk
- Groth16 verifier example https://github.com/stellar/soroban-examples/tree/main/groth16_verifier
- Warning (verbatim): "Most privacy applications are testnet previews. The Noir verifier proves that a statement holds but does not hide inputs yet; for hidden inputs today, use a Groth16 stack. If you are reusing a ZK contract built with Soroban SDK 25.0.0 to 25.2.x, rebuild it on a current SDK first."

## Host functions (ZK docs page)
- BN254, Protocol 25 (CAP-74): `g1_add`, `g1_mul`, `pairing_check`.
- BN254, Protocol 26 (CAP-80): `g1_msm`, `g1_is_on_curve`, `fr_add`, `fr_sub`, `fr_mul`, `fr_pow`, `fr_inv`.
- Poseidon (CAP-75): `poseidon_permutation`, `poseidon2_permutation`. Permutation only: build the sponge or use rs-soroban-poseidon. Behind the `hazmat-crypto` feature in soroban-sdk.
- These are primitives only. Proofs come from Noir or RISC Zero (or Circom/Groth16) plus a verifier contract.
- Protocol 30 adds ML-DSA post-quantum signature verification (Resources tab).

## Prior art warning (Ideas tab)
"Already built (a lot)": "shielded pools and mixers … ZK KYC gates, proof-of-reserves demos". The Real-World ZK winners (shielded DeFi pool, ZK credentials, auditor-key wallet, proof-of-reserves, private remittance) are in `../prior-art.md`.

## Gaps
- Confidential Tokens API and Private Payments preview pages not read.
