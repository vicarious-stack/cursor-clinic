# Cursor Clinic: See which Stellar records repeat after a restart

## Problem
When a Stellar integration maintainer learns how a reader resumes after stopping midway through a page, they spend time matching saved positions to returned records to explain a repeat.

## Solution
Stellar integration maintainers replay the same operation page from two saved positions to see exactly which record repeats after a restart.

## Must-have demo features
1. Show a fixed window of operations from a closed Stellar Testnet ledger. Mark where the simulated reader stopped after the third row and show both saved positions as exact cursor strings.
2. Let the maintainer select “Resume both” to compare returned rows side by side. Mark the repeated row and the first result of the other read. Preserve cursor and operation IDs as exact strings end to end; highlight repeats, never hide or remove them.
3. Link the source requests and transactions. Visibly label the displayed results as live Testnet responses or captured Testnet responses; a capture can teach the comparison when live access is unavailable but must never be presented as a live read.

## Target sponsor track(s)
Open (the sole official pool), with a developer-tooling angle using Stellar core Testnet Horizon. No separate sponsor bounty is claimed.

## Judging criteria (published)
Working product 30 · Innovation 25 · Market fit 25 · Code quality 20; working product breaks ties. [Official rules](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules).

## Why it wins
[Horizon’s pagination documentation](https://developers.stellar.org/docs/data/apis/horizon/api-reference/structure/pagination/page-arguments) shows cursor queries, and [Kafka’s delivery semantics documentation](https://kafka.apache.org/41/design/design/#message-delivery-semantics) explains replay after a consumer saves an earlier position. Cursor Clinic’s proposed distinction is a one-view onboarding exercise that compares two resumes against the same publicly checkable Stellar Testnet sample and identifies the repeat by exact operation ID; it is not a new checkpoint technique, and no decisive judging edge was established.

## Demo money shot
**Before (4 s):** A closed Stellar Testnet operation page is visibly stopped after the third row; the two saved positions differ. **Action (1 s):** Click “Resume both”. **After (10 s):** The older position repeats the third operation with its exact ID, while the last-completed position starts at row four; source links and live or captured status are visible.

## Out of scope (explicit)
This fixed interaction is for onboarding and explaining repeated records, not live incident diagnosis. No production data, arbitrary endpoint or cursor inputs, duplicate suppression, exactly-once guarantees, ledger-completeness assertions, wallet, transaction creation, paid providers, or Mainnet. The interruption and saved-position choices are simulated locally; only the returned Stellar records were observed.

## Feasibility notes for the architect (primitives, not design)
- One external dependency for a live read: free, public Stellar Testnet Horizon. Resource pack, `sponsors/stellar-sdf-core.md`: “testnet Horizon https://horizon-testnet.stellar.org”.
- The [official Page Arguments example](https://developers.stellar.org/docs/data/apis/horizon/api-reference/structure/pagination/page-arguments) shows the read-only `GET /ledgers/{sequence}/operations` route with `cursor`, `limit` and `order`, and the collection response at `_embedded.records` with `id`, `paging_token` and `transaction_hash`.
- In the observed [initial ledger 6389159 window](https://horizon-testnet.stellar.org/ledgers/6389159/operations?cursor=&include_failed=true&limit=8&order=asc), the row-two and row-three paging tokens were `27441228953952257` and `27441228953956353`. The [older cursor request](https://horizon-testnet.stellar.org/ledgers/6389159/operations?cursor=27441228953952257&include_failed=true&limit=8&order=asc) returned operation `27441228953956353` first (row three); the [last-completed cursor request](https://horizon-testnet.stellar.org/ledgers/6389159/operations?cursor=27441228953956353&include_failed=true&limit=8&order=asc) returned `27441228953956354` first (row four). Both operations are in [the same source transaction](https://horizon-testnet.stellar.org/transactions/9b71041103dca5b0d66144dd6f501a23dd8aeac865f37a904e78dcbe1b2942b5), so the transaction hash alone does not distinguish them.
- No deployed contract, address, signing or faucet is required for these reads. TypeScript and Node 22.12 or later; the resource pack names JavaScript SDK 17.4.0 as the event baseline. Confirm applicable runtime and SDK pins in the architect session.
- These observations establish the sample data and cursor behavior, not a runnable app. Working-product validation is pending.

## Assumptions
- assumed: team / build capacity = solo builder plus autonomous agent pool (architect → executor pool → reviewer).
- assumed: builder skill set = TypeScript plus the event’s primary Stellar SDK.
- `$0` and safe-feasible are locked inputs, not assumptions.
