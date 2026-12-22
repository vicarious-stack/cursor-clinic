# Raw extracts — WebFetch batch 1 (2026-12-16 ~20:38 UTC)
Tool: WebFetch (server-side fetch + small-model extraction). Several answers came from WebFetch's stored copies; the stored-copy date is noted per source. Addresses copied exactly as returned; re-verify against the live page before deploying.

## developers.stellar.org/docs/networks/software-versions (stored copy 2026-10-27)
Latest entry in that copy: "Protocol 29 (Mainnet, October 1, 2026)": Stellar Core 29.0.0; RPC v29.0.0; Horizon v29.0.0; Galexie v29.0.0; soroban-sdk 28.0.0; Poseidon Rust SDK 28.0.0; JS Stellar SDK v17.2.1; RPC Client v28.0.0; Stellar CLI 28.1.0; XDR v28.0 (Rust XDR 28.0.1); Host Env 29.0.0.
Passphrases: Mainnet "Public Global Stellar Network ; September 2015"; Testnet "Test SDF Network ; September 2015"; Futurenet "Test SDF Future Network ; October 2022".
CONFLICT/STALE: the DoraHacks Resources tab (fetched 2026-12-16) says P30 "Bell" is live and to use CLI 30.0.1, soroban-sdk 30.0.0, JS SDK 17.4.0. The stored copy predates P30. Trust the Resources tab; re-check the live versions page.

## developers.stellar.org/docs/build/agentic-payments/x402 (stored copy 2026-10-26)
x402 = Coinbase open protocol for per-request HTTP payments; on Stellar uses Soroban authorization (signed auth entries). Networks: Testnet (`stellar:testnet`), Mainnet. Assets: any SEP-41 token, default USDC.
USDC Testnet issuer GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5, SEP-41 contract CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA.
USDC Mainnet issuer GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN, SEP-41 contract CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75.
Wallets needing auth-entry signing: Freighter (extension), Albedo, Hana, HOT, Klever, OneKey, Scopuly.
Facilitators: Coinbase x402 Facilitator (Stellar testnet, sponsored fees); OpenZeppelin Relayer x402 plugin (/verify, /settle, /supported) testnet https://channels.openzeppelin.com/x402/testnet (key gen https://channels.openzeppelin.com/testnet/gen), mainnet https://channels.openzeppelin.com/x402 (key gen https://channels.openzeppelin.com/gen); Vellar (community, testnet only, unaudited, cold start up to a minute).
npm: x402-stellar. Repos: https://github.com/stellar/x402-stellar, https://github.com/coinbase/x402, https://github.com/OpenZeppelin/relayer-plugin-x402-facilitator, starter https://github.com/ElliotFriend/x402/tree/stellar-browser-wallet-example/examples/typescript/fullstack/browser-wallet-example, https://github.com/oceans404/1-shot-stellar/tree/main/x402-app.
Gotchas: Freighter Mobile doesn't support x402; OZ plugin is x402 v2 spec; community facilitators not SDF-maintained. Page gave no code signatures (gap).

## developers.stellar.org/docs/build/agentic-payments/mpp (stored copy 2026-10-25)
MPP extends HTTP 402; on Stellar uses SAC `transfer`, "without an external facilitator". Intents: Charge (pull default: client signs auth entries, server broadcasts; optional sponsored path; push: client broadcasts, sends `signedHash`), Session (unidirectional payment channel, off-chain cumulative commitments, server closes channel to settle).
Install: `npm install @stellar/mpp mppx @stellar/stellar-sdk`; subpaths `@stellar/mpp/charge/server`, `@stellar/mpp/charge/client`.
Links: charge guide https://developers.stellar.org/docs/build/agentic-payments/mpp/charge-guide.md; session guide https://developers.stellar.org/docs/build/agentic-payments/mpp/channel-guide.md; spec https://mpp.dev; demo https://mpp.stellar.buzz; SDK https://github.com/stellar/stellar-mpp-sdk; channel contract https://github.com/stellar-experimental/one-way-channel.
Gaps: no contract addresses, signatures or env vars on the page.

## developers.stellar.org/docs/data/oracles/oracle-providers (fetched live 2026-12-16)
RedStone (push, SEP-40 lastprice/price/prices). Mainnet: SEP-40 oracle CBMGLKUQZVSAIL5CPDDAWSUY7MAKXISHMOZEVLMBUWBMFGHRJSR4WYRF; BTC/USD CBLEPHLNPTCW3DY2NF5BYCZVECIP2K6YWBA3JDTU3HMQV6AKXB5GKTXA; ETH/USD CBC3S2VH7CM3DLGC62QXM4UD4YKCQULRLENAEEO7ZZ6U4OMZIQ5B777O; XLM/USD CAXRDLYBL7ZNE754UX33XTVGTA7MNTIFWURTFJBTRKHPTNP2P36TU2ZF; USDC/USD CC2GB2TZTX24XIAM375YDWUDXA3PR2GDMNFUL2Z5VNXUMKPPOBES3CXM; multi-feed adapter CA526Y2NQWGWVVQ7RFFPGAZMU66PSYJ3UC2MTVAV4ZU7OM5BOPHDXUSG. Testnet: adapter CBIHT4HVRIT5OMVLSXZ44J2ZAXYBDDGOSCN3LTN2DOC6SWHDS5IP6BK3; BTC/USD CA4ANRUJLWRNEY6JT46LP2O7YM2R7HJWYWWIQUPW3WQEYXTV7GHIPC3L; ETH/USD CBCT7A5D5SBYUNXYD223N7ODZGENYJPEK32XNVWM3DJ4YFIWQGZUHWIM. Deviation 0.01%–0.5% or heartbeat 12/24h; "Freshness is enforced at read time".
Reflector (SEP-40). Mainnet: Stellar DEX CALI2BYU2JE6WVRUFYTS6MSBNEHGJ35P4AVCZYF3B6QOE3QKOB2PLE6M; External CEX/DEX CAFJZQWSED6YAWZU3GWRTOCNPPCGBN32L7QV43XX5LZLFTK6JLN34DLN; Fiat CBKGPWGKSKZF52CFHMTRR23TBWTPMRDIYZ4O2P5VS65BMHYH4DXMCJZC. Testnet: Stellar DEX CAVLP5DH2GJPZMVO7IJY4CVOD5MWEFTJFVPD2YY2FQXOQHRGHK4D6HLP; External CCYOZJCOPG34LLQQ7N24YXBM7LL62R7ONMZ3G6WZAAYPB5OYKOMJRN63; Fiat CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W.
Band: mainnet CCQXWMZVM3KRTXTUPTN53YHL272QGKF32L7XEDNZ2S6OSUFK3NFBGG5M; testnet CBRV5ZEQSSCQ4FFO64OF46I3UASBVEJNE5C2MCFWVIXL4Z7DMD7PJJMF.
DIA: testnet only CAEDPEZDRCEJCF73ASC5JGNKCIJDV2QJQSW6DJ6B74MYALBNKCJ5IFP4.
Pyth (pull; `pyth-lazer-stellar-sdk` crate; subscription needed, 14-day trial; Zellic-audited): mainnet verifier CACZ3GBAKUPIAFRILUFO27J5RUH5GJ2VSJ46LP6GJYSKGDRTQ5MS3HCH; testnet verifier CAYFT5JE3UQTKT4Q6ZOZK4FXVYVT6RE3MFC7STA4UB6WAEGBT65MRU52.
Chainlink Data Feeds (NOT SEP-40): `latest_round(data_id, decimals)`, `get_round(data_id, round_id, decimals)` → round_id, answer (I256), timestamp; 18 decimals; mainnet proxy CDQBHEUGLDHMSUHG4IH33RJBUTMNCZOT4JIAQR4WZFRDZW6DR6S32ZLZ; testnet proxy CBUF6IADAWPWIDWRTHJNINKXHG2UTIQ6TU2F2HRAXWAI7OT3KJPKK6O4. Data Streams needs allowlisting.

## github.com/stellar/smart-account-kit (stored copy 2026-11-30)
npm `smart-account-kit` (version not stated); Node >=22.12.0; `pnpm add smart-account-kit @stellar/stellar-sdk@^17.4.0`.
Config: rpcUrl, networkPassphrase, accountWasmHash, webauthnVerifierAddress; optional relayerUrl, storage, ed25519VerifierAddress, defaultPolicies, indexerUrl (Mercury default).
Recommends stellar-accounts v0.8.0 account build `c514d35e…` (hash truncated in source extract — gap); older hashes `1b5f4534…`, `203e2970…` for acceptedWasmHashes.
API: createWallet(appName, userName, options?); connectWallet(options?); sign(transaction, options?); signAndSubmit(transaction, options?); signAuthEntry(authEntry, { contextRuleIds, ... }); transfer(tokenContract, recipient, amount, options?); signers.addPasskey(contextRuleId, appName, userName, options?); signers.addDelegated(contextRuleId, address); policies.add(contextRuleId, policyAddress, installParams); rules.add(contextType, name, signers, policies, validUntil?). Spending limit via kit.convertPolicyParams('spending_limit', createSpendingLimitParams(limitStroops, LEDGERS_PER_DAY)) + signAndSubmitAdmin.
Warnings: "unaudited integration software"; default deployer keypair is public and shared — never fund it on mainnet; set relayerUrl or own deployerSecret.

## developers.circle.com/cctp/references/stellar-contracts (fetched 2026-12-16)
Stellar domain 27. Mainnet: TokenMessengerMinter CAE2G5Z77UP7GYPYGFOWFGW7C7J6I4YP2AFGSADRKQY62SYUFLPNFTXL; MessageTransmitter CACMENFFJPJMSDAJQLX4R7K3SFZIW2LJSE3R2UMLGSWHFHS353FVXAZV; CctpForwarder CBZL2IH7F6BIDAA3WBNXYKIXSATJGMSW7K5P5MJ6STX5RXN47TZJDF5T. Testnet: TokenMessengerMinter CDNG7HXAPBWICI2E3AUBP3YZWZELJLYSB6F5CC7WLDTLTHVM74SLRTHP; MessageTransmitter CBJ6MTCKKZG73PMDZCJMSFRD7DQEMI4FKDH7CGDSV4W6FHCRBCQAVVJY; CctpForwarder CA66Q2WFBND6V4UEB7RD4SAXSVIWMD6RA4X3U32ELVFGXV5PJK4T4VSZ.
"CCTP treats `mintRecipient` as a contract address" — for G/M accounts use hook data `forwardRecipient` + CctpForwarder `mint_and_forward` (atomic, non-custodial). TokenMessengerMinter has `handle_receive_unfinalized_message` (Fast Burn).

## docs.blend.capital/mainnet-deployments (stored copy 2026-12-15)
v2.1 Mainnet: BLND classic BLND-GDJEHTBE6ZHUXSWFI642DCGLUOECLHPF3KSXHPXTSTJ7E3JF6MQ5EZYY; BLND contract CD25MNVTZDL4Y3XBCPCJXGXATV5WUHHOWMYFF4YBEGU5FCPGMYTVG5JY; Emitter CCOQM6S7ICIUWA225O5PSJWUBEMXGFSSW2PQFO6FP4DQEKMS5DASRGRR; Backstop CCS4AZ5ORM6VLLPJTJUFRNXWBMHOO3L5WHHRPL2ZMILE35ZDMQFHOQMJ; Pool Factory CACUXRNBUFV7BFPKUDLVJFQI6H7EHHNSJPOFJSCWJCYUUYMORM6C63AL; Comet v1.1 CASYAKK3SHDN6S2E6IUOBVRXT3KKPVQCVQO4GNBDTVE6XZQQMW4UMIHE.
v2 Mainnet: Backstop CAQQR5SWBXKIGZKPBZDH3KM5GQ5GUTPKB7JAFCINLZBC5WXPJKRG3IM7; Pool Factory CDSYOAVXFY7SM5S64IZPPPYB4GVGGLMQVFREPSQQEZVIWXX5R23G4QSU; Comet CAS3FL6TLZKDGGSISDBWGGPXT3NRR4DYTZD7YOD3HMYO6LTJUVGRVEAM (emitter/BLND same).
Testnet: not on page; see https://github.com/blend-capital/blend-utils/blob/main/testnet.contracts.json (gap).

## developers.stellar.org/docs/build/apps/zk (fetched 2026-12-16)
BN254 P25 (CAP-74): g1_add, g1_mul, pairing_check. P26 (CAP-80): g1_msm, g1_is_on_curve, fr_add, fr_sub, fr_mul, fr_pow, fr_inv. Poseidon (CAP-75): poseidon_permutation, poseidon2_permutation — permutation only, build sponge or use rs-soroban-poseidon; behind `hazmat-crypto` feature in soroban-sdk. Primitives only; need Noir/RISC Zero to generate proofs plus a verifier contract. Links Noir UltraHonk verifier (indextree/ultrahonk_soroban_contract). (The page's front matter contained a directive to agents; ignored.)
