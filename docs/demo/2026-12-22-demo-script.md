<!-- demo-script-schema: v2 -->
# Cursor Clinic — demo script

## 0 — Production card

| field | value |
|---|---|
| Project | Cursor Clinic |
| Event | Stellar Hacks: Full Orbit |
| Target length | 3:00 |
| Resolution / fps | 1920×1080 @ 30 |
| Voice | Kokoro ONNX · af_heart |
| Music | off |
| Wallet on camera | N/A — no wallet or signing; public data only. |
| Upload target | GitHub Release asset for vicarious-stack/cursor-clinic; separate identity-verified hub operation, private only. |
| Layout | framed · 1360×765 |
| Assembly | compose |
| Schema | v2 |

## 1 — Story & time budget

Prove: Moving the saved position by one row in the same fixed Stellar Testnet sample changes which exact operation comes back first after a simulated restart.
Money shot: scene S3.

| criterion | weight | seconds |
|---|---|---|
| Working product | 30 | 54 |
| Innovation | 25 | 45 |
| Market fit | 25 | 45 |
| Code quality | 20 | 36 |
The pack publishes points out of 100. Working product: S2–S3 and the live check. Innovation: the side-by-side replay and same-transaction contrast. Market fit: the maintainer's restart question and teaching path. Code quality: precise strings, linked evidence, provenance and limits. These themes overlap in the cut; the budgets above are exclusive editorial allocations.

## 2 — Pre-flight — set up before recording

| # | item | how to verify | ✓ |
|---|---|---|---|
| 1 | App running — from the project root: npm ci, npm run build; for this isolated take use the unmodified server export on port 4186. | http://127.0.0.1:4186/ must return 200. Start: node --input-type=module -e "import {createClinicServer} from './dist/src/server.js';createClinicServer().listen(4186,'127.0.0.1');" (honor host proxy for live public GETs). | ✓ |
| 2 | Demo data — the fixed eight-row capture for Testnet ledger 6389159. | Compare both saved cursor strings, first returned IDs and same transaction from the built page; separately attempt live. | ✓ |
| 3 | Wallet state — N/A: reader has no wallet or signer. | No extension, burner, funds or chain write. | ✓ |
| 4 | Browser hygiene — fresh headless 1360×765 context and no login. | Check projected viewport and that no storage-state or user profile is present. | ✓ |
| 5 | Desktop hygiene — headless tab only. | N/A for monitor arrangement or notifications. No native windows, source checkout, terminal or private tabs shown. | ✓ |
| 6 | Capture toolchain — see current session card. | docs/tollgate/2026-12-22-tollgate.md; row 20 must pass in the scaffolded recording project. | ✓ |
| 7 | Assets — restrained title and private repo outro; no logo or music. | Kit showCard title and outro; QR points to the private project repo, explicitly marked private, not a public deployment. | ✓ |

## 3 — Shot list

| id | title | seconds | visual (route/action/window) | narration cue | driver | wallet verbs | gate assertion | retakes | take |
|---|---|---|---|---|---|---|---|---|---|
| S0 | The restart question | 9 | showCard title: Cursor Clinic / Which operation comes back? | S0 “Your integration reader…” | recorder | N/A | Title and question visible. | 1 | 1 |
| S1 | A reader stops after row three | 22 | Real / header: source badge; glide to the stop statement and scroll to the marked row. | S1 “Imagine explaining a…” | recorder | N/A | Captured Testnet responses; eight initial rows and Simulated stop after row 3 are present. | 3 | 1 |
| S2 | One row separates the two saves | 24 | Scroll back to the two saved-position cards; glide from older to last-completed, then point at Resume both without invoking it. | S2 “A cursor is…” | recorder | N/A | Both exact saved positions visible in .cursors and Resume both ready. | 3 | 1 |
| S3 | Resume both: the two answers | 28 | Click Resume both in the real form. Hold the result summary and both top rows, then glide to the two first operation IDs. | S3 “Choose Resume both…” | recorder | N/A | Captured badge; older first 27441228953956353, Repeated · row 3; last-completed first 27441228953956354, Starts at row 4. | 3 | 1 |
| S4 | A shared transaction is not a shared operation | 23 | Stay in the first branch rows. Trace both source-transaction links and the two status labels. No external navigation. | S4 “These two rows…” | recorder | N/A | The two first links have equal transaction hrefs; different exact operation IDs and labels remain visible. | 3 | 1 |
| S5 | Check what came from Horizon | 25 | Point at the three real comparison source requests, then scroll through the last returned rows to Try live Testnet. | S5 “How could a…” | recorder | N/A | Three distinct official Testnet source URLs; Try live Testnet and the exercise limits visible. | 3 | 1 |
| S6 | Ask Testnet again | 35 | Click Try live Testnet. Accept and inspect only the real resulting page. Show the returned provenance and exact comparison; glide over request labels. | S6 “Try live Testnet…” | recorder | N/A | Actual live request action; provenance must be Live Testnet responses or correctly labelled full captured fallback with reason. No injected responses. | 3 | 1 |
| S7 | The question to take back to your reader | 14 | showCard outro: private project repo QR; fixed-sample exercise, not a delivery guarantee. | S7 “Ask which operation…” | recorder | N/A | Private repository URL and explicit private / limits line visible; no claim of entrant identity or eligibility. | 1 | 1 |

## 4 — Narration script

**S0** · words: 18 · planned: 9s @ ~2.4 w/s · tone: conversational; leave room for the evidence · gloss: Stellar → STEL-er; Horizon → huh-RYE-zun; IDs → eye-dees
1. Your integration reader stops halfway down a single page.
2. When it restarts, which operation will it see first?

**S1** · words: 50 · planned: 22s @ ~2.4 w/s · tone: conversational; leave room for the evidence · gloss: Stellar → STEL-er; Horizon → huh-RYE-zun; IDs → eye-dees
1. Imagine explaining a repeated payment record to the developer taking over your integration.
2. Start with what the reader saw, not with a guess about the payment.
3. These eight operations came from one closed ledger on Stellar Testnet.
4. The records were captured from Horizon; the interruption after row three is simulated.

**S2** · words: 52 · planned: 24s @ ~2.4 w/s · tone: conversational; leave room for the evidence · gloss: Stellar → STEL-er; Horizon → huh-RYE-zun; IDs → eye-dees
1. A cursor is a bookmark for where a read should continue.
2. The older bookmark was saved after row two.
3. The reader then handled row three, but that bookmark never moved.
4. For comparison, the other bookmark includes the work through row three.
5. Nothing else changes between these two versions of the same exercise.

**S3** · words: 59 · planned: 28s @ ~2.4 w/s · tone: conversational; leave room for the evidence · gloss: Stellar → STEL-er; Horizon → huh-RYE-zun; IDs → eye-dees
1. Choose Resume both to run the same comparison from each bookmark.
2. On the left, the first operation ends in three five three.
3. It already appeared before the stop; the green label marks it as repeated.
4. On the right, the first operation ends in three five four.
5. That is row four, the next operation the reader had not yet handled.

**S4** · words: 51 · planned: 23s @ ~2.4 w/s · tone: conversational; leave room for the evidence · gloss: Stellar → STEL-er; Horizon → huh-RYE-zun; IDs → eye-dees
1. These two rows belong to the same transaction.
2. Follow only the transaction hash and you cannot tell which operation came back.
3. Look instead at the full operation IDs printed alongside the links.
4. The final digit is enough to spot the difference here.
5. Both returned lists stay intact; no duplicate is hidden.

**S5** · words: 57 · planned: 25s @ ~2.4 w/s · tone: conversational; leave room for the evidence · gloss: Stellar → STEL-er; Horizon → huh-RYE-zun; IDs → eye-dees
1. How could a teammate check this result without taking your word for it?
2. There is a source request for the initial page and one for each resume.
3. The record links lead back to their public Testnet transactions.
4. This capture works offline after setup.
5. It tells you what Horizon returned for this sample, not what it returns today.

**S6** · words: 74 · planned: 35s @ ~2.4 w/s · tone: conversational; leave room for the evidence · gloss: Stellar → STEL-er; Horizon → huh-RYE-zun; IDs → eye-dees
1. Try live Testnet makes three fresh, read-only requests.
2. Watch the source badge above the comparison.
3. A live label means all three responses matched the saved sample.
4. If any request fails or differs, the app shows the complete capture instead.
5. It never mixes live and saved rows to make a match.
6. Public Testnet history can change, so the badge matters as much as the numbers.
7. These are observed records, not transfers created by this app.

**S7** · words: 29 · planned: 14s @ ~2.4 w/s · tone: conversational; leave room for the evidence · gloss: Stellar → STEL-er; Horizon → huh-RYE-zun; IDs → eye-dees
1. Ask which operation was last handled, and which bookmark was actually saved.
2. Cursor Clinic illustrates that difference; it does not promise exactly-once delivery.
3. No wallet or funds are involved.

## 5 — Assembly plan

Order: S0 (title card) → S1 → S2 → S3 → S4 → S5 → S6 → S7 (outro card). Transitions: hard cuts.
Captions: on, sentence-timed (compose), high-contrast lower caption strip below the framed product. Music: off. Finish: finish.py, −14 LUFS.
Export: 1080p h264, exports/demo-final.mp4. Mechanics: references/demo-stack.md.

## 6 — QC record

| check | scene(s) | pass/fail | note |
|---|---|---|---|
| money shot visible | S3–S4 | PASS | Full-size decoded frames: older 27441228953956353 labelled Repeated · row 3 and last-completed 27441228953956354 labelled Starts at row 4. |
| text legible at 1080p | all | PASS | All 24 start/middle/end decoded QC images and eight end states reviewed; 1920×1080 originals verify the digits, labels, headers and links. Dense table is best viewed full-size. |
| captions present + synced | all | PASS | 36 original sentence clips, 36 measured SRT entries, hard-burned sentence captions and decoded speech. Silence at ends of some scenes is an intentional reading hold. |
| no capture yellow border | all | N/A | Headless browser only. Rust-coloured outline is the real comparison-section keyboard focus, not a desktop capture border. |
| no secret / no address that shouldn't be on screen | all | PASS | 24 final frames and eight ends inspected; only fixed public operation identifiers, intended source links and explicitly private repo QR. No personal session, wallet, secret or private record displayed. |
| per-scene duration within budget | S0–S7 | PASS | Measured lengths in seconds: s0 9.27, s1 23.07, s2 24.20, s3 28.13, s4 23.13, s5 25.23, s6 35.17, s7 14.20. No failed or dropped scene. |
| total duration within ±10% | all | PASS | Final container 182.544s; target 180s, +1.41%. Kit scene timeline 182.40s. Nominal 30 fps; container average 6466560/215591 because of segment boundaries. |
| audio present, loudness sane | all | PASS | Full decoded AAC, 48 kHz; integrated −14.7 LUFS, true peak −0.7 dBFS, no clipping or music. The stock finish pass corrected +1.8 dB. No subjective listening: direct audio input unavailable. Offline speech recognition of the actual muxed AAC matched 97.95% of reference sequence tokens, including the critical three-five-three / three-five-four and limits; remaining ASR variants were singular/tense or numeral representation. Synthetic voice: Kokoro ONNX full, af_heart. |
| pointer visible at every click | S3, S6 | PASS | The recording’s blue pointer visibly reaches Resume both and Try live Testnet; before/after frames plus unmocked document navigation verify both selections. |
| title and captions clear of the product | all | PASS | Scene titles in top margin, captions in separate lower margin under actual application pixels. Stock title/outro cards have no concealed product actions. |
| narration matches the recorded result | S1–S7 | PASS | S1–S5 captured label; S6 genuine real Testnet attempt matched, live badge on camera. Same transaction for the two different IDs confirmed by identical actual link destinations; no transaction hash is printed onscreen. No claim of transfer creation, guarantees or entrant identity. |
| page errors reviewed (each listed with a verdict) | all | PASS | Source recording complete: [], no page errors, no blocked scenes, no failed take, first take kept for 8/8 scenes. No errors suppressed. |

## 7 — Publish block

| field | value |
|---|---|
| Upload target + account | GitHub Release asset on vicarious-stack/cursor-clinic; private, hub only, after delegated watch and identity check. |
| Title | Cursor Clinic: which Stellar operation comes back after a restart? |
| Description | A fixed-sample exercise for Stellar integration maintainers. Compare two saved cursors on public Testnet operations. The reader interruption is simulated; the sample is third-party data, not a transaction created by this app. The optional live attempt labels whether its responses match. Synthetic narration: Kokoro af_heart. No sped-up footage. Music attribution: none (music off). |
| Tags | Stellar Testnet, Horizon, pagination, developer tools, checkpointing |
| Disclosures | Fixed public third-party Testnet sample; simulated stop and save choices; real read-only live attempt, not generated transfers; synthetic voice: Kokoro ONNX af_heart; sped-up footage: none; no music |
| Visibility | Private; no public release or submission authorized here. |
| URL | TBD |
| Verified logged-out | TBD |
| Resolves | submission-draft demo video URL |

## 8 — Status ledger

| date | event | by |
|---|---|---|
| 2026-12-22 | scripted | demo-studio |
| 2026-12-22 22:04 UTC | approved | independent scriptreview; exact signed call sheet e2ffe520857702ecbcf6dd8707cf3199be1a0c38f9bb08abde947092ba4cc5b9 |
| 2026-12-22T22:05:36Z | pre-flight verified | demo lead; 7/7; exact browser and encoder verified |
| 2026-12-22T22:16:51Z | rehearsed (silent preview) | demo lead; integrated review of end states, decoded QC frames and cut after stock produce |
| 2026-12-22T22:16:51Z | recorded (8/8 scenes) | demo lead; all kept take 1; native/wallet N/A |
| 2026-12-22T22:16:51Z | narrated (kokoro-onnx full, af_heart) | demo lead; 36 measured sentence clips, no music |
| 2026-12-22T22:16:51Z | assembled | demo lead; kit compose and burned caption track |
| 2026-12-22T22:16:51Z | finished (I=-14.7) | demo lead; verified −0.7 dBTP AAC |
| 2026-12-22T22:16:51Z | QC passed [residuals: dense rows best at full size; no subjective listening, offline decoded-speech review] | demo lead; 24 final frames + eight end states; independent watch pending |
| 2026-12-22T22:21:45Z | delegated-review passed | independent_watch; exact final MP4 SHA-256 2e1ee75cc524c4a76e9639be8b09798541606a02ce5a344ab1b6982efaa5c6e2; signed private receipt 19909f054cc50599bfc6827367358372c5c9cb0e90d58d6004a4a8df21b35e1c |
