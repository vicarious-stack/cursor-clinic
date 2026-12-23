<!-- readme-schema: R1-web-app v1 + event-overlay -->
# Cursor Clinic

Replay two saved positions on Stellar Testnet and see which already-handled operation comes back after a restart.

![Two resumes side by side, with the repeated row marked](docs/evidence/browser/cursor-clinic-compare.png)

[Watch the demo video](https://github.com/vicarious-stack/cursor-clinic/releases/tag/demo-walkthrough) (2:00, captioned MP4).

## What it does

A program that reads Stellar operations saves a cursor so it can carry on after a restart. If the save lags behind the work, the next run reads an operation it has already handled.

Cursor Clinic is a short exercise for developers who build or take over such a reader. It shows the same operation feed read from two saved cursors side by side and marks the exact operation that returns. Rows 3 and 4 share one transaction hash, so the hash alone cannot tell them apart. The operation ID can.

## How to run

You need Node.js 22.12 or later (checked with Node 24 on Windows) and npm.

```sh
npm ci
npm run build
npm start
```

`npm start` is the demo start command. Open http://127.0.0.1:4173/ and choose **Resume both**.

No environment variables or secrets are needed. `PORT` is optional and changes the port.

The first screen and **Resume both** work offline from a committed capture. **Try live Testnet** re-reads the three pages from Horizon. If a read fails or differs, the page says so and shows the capture.

## Stellar Testnet evidence

The default sample is the operation feed of this project's own Testnet burner account, [`GBQMVZEW…NCULI`](https://stellar.expert/explorer/testnet/account/GBQMVZEWML3D2OQMEAQHBBE7RMFA3CEGBC5UUWYFFKKM4WADS55NCULI) (funded by Friendbot). It signed eleven Manage Data operations in four transactions, and these are what the app reads:

| Rows | Transaction | Ledger |
| --- | --- | --- |
| 1 | [`945dee05…ef39`](https://stellar.expert/explorer/testnet/tx/945dee05bf7b425f4a3ed735c99783a0df128cd35710b09cc4cd1ac0522aef39) | 6403107 |
| 2 | [`5a664d8f…a846`](https://stellar.expert/explorer/testnet/tx/5a664d8f2f9f2a655e81b8e1b99c15691eb01592801b855c9625345b998aa846) | 6403109 |
| 3–4 | [`7d042d19…a021`](https://stellar.expert/explorer/testnet/tx/7d042d19b8902f4b5195dcb7616263df9075375924b89deb0a154400aa7da021) | 6403118 |
| 5–11 | [`a49ccb2b…5e1c`](https://stellar.expert/explorer/testnet/tx/a49ccb2bf32b3df9cb6ce4c0fc6abf9b99570ceb6510fa69081471804b4f5e1c) | 6403124 |

Check them again yourself (needs internet, no wallet or key):

```sh
npm run verify:testnet
```

It confirms that each transaction succeeded and was signed by that account, and that the three pages the app reads still match the committed sample. The receipts are saved in [testnet-proof.json](docs/gates/testnet-proof.json). Testnet is reset from time to time; after a reset this command fails and the app falls back to its capture.

A second sample, reached from **View the third-party ledger sample**, is eight-row pages from public Testnet ledger 6389159. Other people signed those operations. It is there to show the same behaviour on mixed operation types and is not evidence of this project's own activity.

## Checks

```sh
npm test
npm run test:browser
npm run verify:testnet
```

`npm test` builds and runs the unit and local HTTP tests. `npm run test:browser` drives the built app in Chrome or Edge if installed; otherwise run `npx playwright-core install chromium` first.

## Limits

- The stop after row 3 and both saved cursors are simulated. No reader process actually crashes.
- The two samples are fixed. You cannot yet point the app at your own account or feed.
- The project's records are placeholder Manage Data entries, not real business events.
- There is no smart contract. The on-chain evidence is ordinary Stellar transactions.
- It is not a production incident tool or a guarantee about checkpoint ordering or delivery.
- There is no hosted deployment.

## Tech stack

Strict TypeScript 5.9.3 on Node's built-in HTTP server and `fetch`, with server-rendered HTML and local CSS. No runtime npm packages, Stellar SDK or keys. `playwright-core` is used only by the browser check.

## Built at Stellar Hacks: Full Orbit

Open track, developer tooling. Solo builder with AI assistance. The `docs/` folder holds the planning notes from the build.

## License

[MIT](LICENSE).
