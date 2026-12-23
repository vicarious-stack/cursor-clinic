# Cursor Clinic — campaign gate ledger

Preflight, 2026-12-22 UTC. Locked contract fields 5, 7 and 10–14; inspected all nine plan blocks and the nine manifest flags. No task deploys, signs, requests a key or moves funds. Three fixed read-only Testnet GETs are not transactions. Preflight complete; nothing on day 1 needs an external action or secret. No gate below was executed as an outward action.

| Gate | Tier and reason | Pass | Exact tool plan | Human moment | Risk note | Status |
|---|---|---|---|---|---|---|
| 1. Fresh burner wallet | A in a consented wallet flow; not required | preflight | None: do not create one. | — | Unneeded key custody. | declined (not applicable under approved plan; not a user refusal) |
| 2. Wallet extension | B: no granted native extension control | preflight | None: application performs no signing. | None for this build; do not install it. | Unneeded browser access. | declined (not applicable under approved plan; not a user refusal) |
| 3. Faucet | A in consented funded Testnet flow; not required | preflight | None: do not claim. | — | Irrelevant public account trace. | declined (not applicable under approved plan; not a user refusal) |
| 4. Provider/signup/API key | B: no inbox or signup grant needed here | preflight | None: public Horizon GETs need no key, account or inbox. | None for this build; do not sign up. | Unneeded identity, terms and secrets exposure. | declined (not applicable under approved plan; not a user refusal) |
| 5. Deploy/sign/fund | A only inside an enumerated burner/Testnet flow; none in plan | closing | None: local server only, no deploy command, wallet or real funds. | — | Out-of-scope transaction. | declined (not applicable under approved plan; not a user refusal) |
| 6. Private release to public source | B: release-scope/rights unresolved | closing | Hub only: git log --all and git ls-tree/git show on reachable history to review disclosure and third-party material; gh auth status must match vicarious-stack immediately before any separately cleared visibility change. Hub would verify the source in a fresh logged-out browser; no change, push to public, or history rewrite now. Never rewrite history or remove existing material to evade review. | Owner must settle public disclosure and license rights for the whole intended history, or select a separately authorized clean distribution. | Tip-only deletion still exposes prior revisions. No current public URL. | blocked |
| 7. Fill DoraHacks entry | B: no bound, verified entrant identity | closing | Eligible entrant’s own DoraHacks browser and docs/gates/submission-draft.md only. Before filling, read the live account and match it to an explicitly authorized eligible entrant. No identity was bound: STOP. Verify official form/rules and require green runtime, usable public source and demo URL before preparation. No agent login, account switch, or data entry. | Entrant personally establishes identity, verifies provenance and rights, and reviews exact field values. | A third-party Testnet source is not entrant-created evidence; no attestation or eligibility inference. | blocked |
| 8. Submit entry (separate gate) | B: unbound entrant account | closing | Eligible entrant’s own DoraHacks browser. Immediately before any final submit, re-read and match the specifically authorized live entrant identity; STOP if unbound, signed out or mismatched. Only after separate final approval may the entrant manually submit and verify the portal confirmation. No agent login, switch, click or message. | Final review and authorized submission once the previous checks pass. | Irreversible disclosure; deadline December 29, 2026 at 20:00 UTC. | blocked |

Recommended order: no preflight external actions. Build and independently verify captured/browser/live behavior. Demo Studio, separately, handles script, capture, QC and any scoped release asset. Next review full-history disclosure and license, then the two distinct portal gates. No .env or secret was created for any campaign gate; the nonsecret throwaway capability probe was removed.

### Demo Studio separate release gate — private local asset (Stage 8 not executed in E6)

Independent delegated WATCH approved this exact rendered file; no upload or release URL is claimed. H.264 1920×1080 / nominal 30 fps, AAC 48 kHz, 182.544 s, 9,081,476 bytes; SHA-256 `2e1ee75cc524c4a76e9639be8b09798541606a02ce5a344ab1b6982efaa5c6e2`. Full local Kokoro af_heart; no music. Gate #6 remains blocked for public distribution, independently of whether the hub can attach this reviewed asset to the private project repository. Only the hub may consider a **private** GitHub Release asset on vicarious-stack/cursor-clinic after fresh matching authenticated identity/PRIVATE visibility, exact SHA verification and existing-release/asset safety checks. Never overwrite an existing release/asset, change visibility, attest ownership or submit. No logged-out verification; the submission-draft demo URL remains TBD. No .env, login state or wallet profile was created.

## Closing pass, 2026-12-23

The owner approved a Testnet burner, project-owned Testnet transactions, an MIT license and publishing the source after tests and a secret scan. These rows supersede the 2026-12-22 statuses above. Acting GitHub identity: `vicarious-stack`.

| Gate | Tool plan | Status |
| --- | --- | --- |
| Create a Testnet-only burner | Stellar CLI 30.0.1 `keys generate full-orbit-cursor-clinic --network testnet --secure-store` | Done. Public address `GBQMVZEWML3D2OQMEAQHBBE7RMFA3CEGBC5UUWYFFKKM4WADS55NCULI`; the key stays in the OS credential store. |
| Fund it | Friendbot through `stellar keys fund` | Done. Funding transaction `b359a7e375d29fd7ba84cb5000074ccf730d87bbbe3c8e24ab10ff3e0ce76ada`. |
| Create the project sample | `stellar tx new manage-data` with `tx op add`, signed by the burner | Done. Eleven operations in four transactions, listed in [testnet-proof.json](testnet-proof.json). `npm run verify:testnet` passed. |
| MIT license | `LICENSE` | Done. |
| Demo video release | `gh release edit demo-video --draft=true` | Done before publishing: the video shows the earlier third-party-only version, so it is kept as a private draft release. |
| History and content scan | `git log --all -p` searched for keys, tokens, emails and local paths | Done. Only placeholder and noreply author addresses; no secrets or personal data found. |
| Make the source public | `gh repo edit --visibility public`, then an anonymous clone | Done 2026-12-23. An anonymous clone installed, passed `npm test` and `npm run verify:testnet`, and the repository page loaded signed out. |
| Fill and submit the DoraHacks entry | Entrant's own browser with [submission-draft.md](submission-draft.md) | Open. Owner only: sign-in, form and Submit. |
