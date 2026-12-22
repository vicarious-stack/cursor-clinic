# Stellar Hacks: Full Orbit — event facts

Primary sources (all fetched 2026-12-16 with the session cloud browser; raw text in `_raw/`):
- Details: https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail → `_raw/dorahacks-detail.md`
- Official Rules ("Last updated December 9, 2026"): https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules → `_raw/dorahacks-rules.md`
- Resources: https://dorahacks.io/hackathon/stellar-hacks-full-orbit/resources → `_raw/dorahacks-resources.md`

## At a glance
| Fact | Value (verbatim) | Source |
|---|---|---|
| Host / sponsor | "Stellar Development Foundation, a Delaware nonprofit corporation ("SDF"). SDF funds the prizes." | Rules §1 |
| Organizer | "the Stellar Hacks team, which runs the Hackathon on SDF's behalf" | Rules §1 |
| Platform | DoraHacks ("not a sponsor of the Hackathon") | Rules §1 |
| Format | Virtual | Details sidebar |
| Prize pool | 10,000 USD, "paid in XLM" | Details sidebar, Rules §6 |
| Theme | "No required theme, no required tech." | Details, What to Build |
| Tags | Blockchain, Soroban, Rust, DeFi, Payments, Stablecoins, AI Agents, ZK | Details sidebar |
| Registrations at capture | Builds 279, Hackers 1035 (counters on the tabs, 2026-12-16) | Details tabs |

## Timeline (UTC, from the DoraHacks sidebar)
| Milestone | UTC | Asia/Kolkata (IST, UTC+5:30) |
|---|---|---|
| Pre-registration | 2026/12/10 16:00 | Dec 10, 21:30 |
| Submissions open | 2026/12/14 16:00 | Dec 14, 21:30 |
| **Deadline** | **2026/12/29 20:00** | **Dec 30, 01:30** |

- Rules §2: "Submissions open on December 14, 2026 and close on December 29, 2026 at the deadline shown on the Hackathon page. The DoraHacks countdown is the official clock. Late submissions are not accepted."
- Rules §4: "Only work done during the submission period is scored. Your repository as it stood at the deadline is what gets judged."
- The IST column is my conversion, not a source figure.

## Judging (out of 100)
Verbatim, Details tab and Rules §5:
| Criterion | Points | Question on the page |
|---|---|---|
| Working product | 30 | "Does it build, run and do what your README says?" |
| Innovation | 25 | "Is this new for Stellar, or a real twist on a known idea?" |
| Market fit | 25 | "Who is it for, and would they actually use it?" |
| Code quality | 20 | "Would another developer trust it and build on it?" |

- "Anything the judges can't confirm counts as not done, so be upfront about what's finished."
- "Ties go to the higher Working product score."
- Rules §5: "Judges chosen by the Organizer will clone, build and run submissions, check on-chain references". Disqualifiers include "hidden or misleading content meant to influence how a submission is evaluated, fake or borrowed on-chain evidence, and using several accounts. The judges' decisions are final."
- Rules §5: "If fewer than ten eligible submissions meet the Submission Requirements, the remaining prizes are not awarded."
- Ideas tab: "originality is judged against what already exists" (see `tracks.md`).

## Prizes (Rules §6, verbatim)
"First place: $3,000; Second place: $2,000; Third place: $1,250; Fourth place: $1,000; Fifth place: $750; Sixth to tenth place: $400 each"
- "The XLM amount is the U.S. dollar prize value converted at a publicly available market rate (such as CoinGecko's) on the day the prize is sent."
- "Prizes are awarded per project, not per person." "Each project can win only one prize." (§4)
- "Prizes are sent only to a Stellar account the verified payee controls. If you give an exchange deposit address, you must include the correct memo."
- Paid "usually within a few days and normally within 30 days" after verification and tax forms.

## Submission requirements (Details tab, verbatim)
1. "An open-source repo. A public GitHub, GitLab or Bitbucket repository with your full source code and a clear README: what it does, who it is for, and how to run it. If something is unfinished or mocked, say so."
2. "Something that runs on Stellar. Testnet or mainnet, your choice. Include your contract IDs or a few transaction hashes so judges can verify it."
3. "Clear run instructions. Judges will clone and run your project, so put your setup steps, any environment variables (no secrets) and the one command that starts your demo in a "How to run" section of your README or an AGENTS.md file. A live link works too."
4. "A demo video is optional."
- Sidebar: "GitHub/Gitlab/Bitbucket Link Required".
- Rules §4: must not "expose secrets or private keys".

## Eligibility (Rules §3, condensed; read the raw text before relying on it)
- "at least 18 years old and have reached the age of majority where you live."
- Not in or ordinarily resident in Cuba, Iran, North Korea, Syria, Russian-controlled regions of Ukraine, or other comprehensively sanctioned places; not on SDN or other listed sanctions lists.
- Not where "receiving or holding cryptocurrency is illegal, or requires a license you don't have."
- Not SDF staff, Stellar Hacks team, judges, or their immediate family or household.
- Taking part must not break an agreement with an employer.

## Winner verification (Rules §7)
- One team member is the payee. The payee "must pass identity verification through Didit": government photo ID, live selfie, sanctions and PEP screening, possibly device and location checks.
- Payee gives a Stellar address they control and tax forms ("IRS Form W-9 for U.S. persons or Form W-8BEN for others").
- "Steps 3 to 5 must be completed within 14 days of notice." Otherwise the prize is forfeited.

## IP and publicity (Rules §9)
- "You keep ownership of your project". Submitting grants SDF and the Organizer a "non-exclusive, worldwide, royalty-free license to show, describe and link to your submission".
- "Submissions are public and are not treated as confidential."

## Target network baseline (Resources tab, verbatim)
"Build against Protocol 30. Mainnet and testnet both run Protocol 30 "Bell". Use Stellar CLI 30.0.1, Soroban Rust SDK 30.0.0 and JavaScript SDK 17.4.0 (Node 22.12 or later). Current versions are always listed at https://developers.stellar.org/docs/networks/software-versions."
- Conflict: a stored copy of that versions page (dated 2026-10-27) still shows Protocol 29 and CLI 28.1.0. It predates Protocol 30; go by the Resources tab and re-check the live page before building.

## Support channels
- Telegram group and Stellar Dev Discord are linked on the Details page (not followed). The page warns about DM scams.
