# Stablecoins and cross-chain

Sources: DoraHacks Resources tab (2026-12-16, primary); https://developers.circle.com/cctp/references/stellar-contracts (WebFetch, live, 2026-12-16).

## Links (Resources tab)
- USDT0 on Stellar https://developers.stellar.org/launch/usdt0 · with LayerZero https://developers.stellar.org/docs/tokens/usdt0-layerzero — "Mainnet only."
- Circle CCTP https://developers.stellar.org/docs/tokens/cross-chain-transfers · addresses https://developers.circle.com/cctp/references/stellar-contracts — "Works on testnet."
- LayerZero https://docs.layerzero.network/v2/developers/stellar/overview — "Cross-chain messages and tokens; testnet endpoint available."
- Axelar https://docs.axelar.dev/dev/send-tokens/stellar/intro/
- Asset issuance stack https://developers.stellar.org/docs/tokens/asset-issuance-stack — "Regulated tokens, vaults and compliance modules."
- Warning (verbatim): "Some assets are allowlisted or have clawback enabled. Check an asset's flags before you build around it, and always verify the issuer as well as the asset code."
- Mixtape (Details tab): stablecoins "USDT0, USDe, MGUSD, YLDS alongside USDC, EURC, PYUSD"; tokenized funds over $5B "(SAFO, SWEEP, JQQQ)".

## Circle CCTP on Stellar (Circle docs, 2026-12-16)
- Stellar domain: 27.
- Mainnet: TokenMessengerMinter CAE2G5Z77UP7GYPYGFOWFGW7C7J6I4YP2AFGSADRKQY62SYUFLPNFTXL; MessageTransmitter CACMENFFJPJMSDAJQLX4R7K3SFZIW2LJSE3R2UMLGSWHFHS353FVXAZV; CctpForwarder CBZL2IH7F6BIDAA3WBNXYKIXSATJGMSW7K5P5MJ6STX5RXN47TZJDF5T.
- Testnet: TokenMessengerMinter CDNG7HXAPBWICI2E3AUBP3YZWZELJLYSB6F5CC7WLDTLTHVM74SLRTHP; MessageTransmitter CBJ6MTCKKZG73PMDZCJMSFRD7DQEMI4FKDH7CGDSV4W6FHCRBCQAVVJY; CctpForwarder CA66Q2WFBND6V4UEB7RD4SAXSVIWMD6RA4X3U32ELVFGXV5PJK4T4VSZ.
- "CCTP treats `mintRecipient` as a contract address." For G or M accounts, use hook data `forwardRecipient` plus CctpForwarder `mint_and_forward` (atomic, non-custodial).
- TokenMessengerMinter has `handle_receive_unfinalized_message` (Fast Burn).
- USDC addresses: see `agent-payments-x402-mpp.md`.

## Gaps
- LayerZero, Axelar and USDT0 pages not read in this run (no addresses captured).
- No issuer or contract addresses captured for EURC, PYUSD, USDe, MGUSD, YLDS or the tokenized funds.
