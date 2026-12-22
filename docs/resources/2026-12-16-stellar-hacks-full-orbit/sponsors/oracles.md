# Oracles

Source: https://developers.stellar.org/docs/data/oracles/oracle-providers (WebFetch, live, 2026-12-16), linked from the Resources tab as "Reflector, RedStone, Chainlink and Pyth, with mainnet and testnet contract addresses."
Resources tab warning (verbatim): "Never trust a single price feed for anything that moves money. Check freshness and the liquidity behind it."
Addresses below are copied exactly from the extract. Re-verify on the live page before deploying.

## RedStone (push; SEP-40 `lastprice` / `price` / `prices`)
- Mainnet: SEP-40 oracle CBMGLKUQZVSAIL5CPDDAWSUY7MAKXISHMOZEVLMBUWBMFGHRJSR4WYRF; BTC/USD CBLEPHLNPTCW3DY2NF5BYCZVECIP2K6YWBA3JDTU3HMQV6AKXB5GKTXA; ETH/USD CBC3S2VH7CM3DLGC62QXM4UD4YKCQULRLENAEEO7ZZ6U4OMZIQ5B777O; XLM/USD CAXRDLYBL7ZNE754UX33XTVGTA7MNTIFWURTFJBTRKHPTNP2P36TU2ZF; USDC/USD CC2GB2TZTX24XIAM375YDWUDXA3PR2GDMNFUL2Z5VNXUMKPPOBES3CXM; multi-feed adapter CA526Y2NQWGWVVQ7RFFPGAZMU66PSYJ3UC2MTVAV4ZU7OM5BOPHDXUSG.
- Testnet: adapter CBIHT4HVRIT5OMVLSXZ44J2ZAXYBDDGOSCN3LTN2DOC6SWHDS5IP6BK3; BTC/USD CA4ANRUJLWRNEY6JT46LP2O7YM2R7HJWYWWIQUPW3WQEYXTV7GHIPC3L; ETH/USD CBCT7A5D5SBYUNXYD223N7ODZGENYJPEK32XNVWM3DJ4YFIWQGZUHWIM.
- Updates on 0.01%–0.5% deviation or a 12/24h heartbeat; "Freshness is enforced at read time".

## Reflector (SEP-40)
- Mainnet: Stellar DEX CALI2BYU2JE6WVRUFYTS6MSBNEHGJ35P4AVCZYF3B6QOE3QKOB2PLE6M; External CEX/DEX CAFJZQWSED6YAWZU3GWRTOCNPPCGBN32L7QV43XX5LZLFTK6JLN34DLN; Fiat CBKGPWGKSKZF52CFHMTRR23TBWTPMRDIYZ4O2P5VS65BMHYH4DXMCJZC.
- Testnet: Stellar DEX CAVLP5DH2GJPZMVO7IJY4CVOD5MWEFTJFVPD2YY2FQXOQHRGHK4D6HLP; External CCYOZJCOPG34LLQQ7N24YXBM7LL62R7ONMZ3G6WZAAYPB5OYKOMJRN63; Fiat CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W.

## Chainlink Data Feeds (not SEP-40)
- `latest_round(data_id, decimals)`, `get_round(data_id, round_id, decimals)` → round_id, answer (I256), timestamp; 18 decimals.
- Mainnet proxy CDQBHEUGLDHMSUHG4IH33RJBUTMNCZOT4JIAQR4WZFRDZW6DR6S32ZLZ; testnet proxy CBUF6IADAWPWIDWRTHJNINKXHG2UTIQ6TU2F2HRAXWAI7OT3KJPKK6O4.
- Data Streams needs allowlisting.

## Pyth (pull)
- Crate `pyth-lazer-stellar-sdk`; subscription needed (14-day trial); Zellic-audited.
- Verifier: mainnet CACZ3GBAKUPIAFRILUFO27J5RUH5GJ2VSJ46LP6GJYSKGDRTQ5MS3HCH; testnet CAYFT5JE3UQTKT4Q6ZOZK4FXVYVT6RE3MFC7STA4UB6WAEGBT65MRU52.
- Env-var name (mine): `PYTH_LAZER_TOKEN`.

## Band
- Mainnet CCQXWMZVM3KRTXTUPTN53YHL272QGKF32L7XEDNZ2S6OSUFK3NFBGG5M; testnet CBRV5ZEQSSCQ4FFO64OF46I3UASBVEJNE5C2MCFWVIXL4Z7DMD7PJJMF.

## DIA
- Testnet only: CAEDPEZDRCEJCF73ASC5JGNKCIJDV2QJQSW6DJ6B74MYALBNKCJ5IFP4.

## Related idea (Ideas tab, Mild)
"Price guard. A small contract that reads two or three oracles (Reflector, RedStone, Chainlink), takes the median, and refuses stale or wildly different prices. Every lending app needs one."
