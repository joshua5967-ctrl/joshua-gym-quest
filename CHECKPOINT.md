# Joshua Gym Quest & Gym Tracker — GitHub Checkpoint Log

**Last Checkpoint:** 2027-01-02 MYT  
**Repository:** `joshua5967-ctrl/joshua-gym-quest` (`main`)  
**Status:** v2027.01.02.4 (weight suggestions and fresh start from 3 January 2027) merged as `1781ee5` and deployed by GitHub Pages on 2 January 2027; see the next section. Phone check pending. Claude leads and builds, Codex reviews, Joshua approves.

## Released: weight suggestions and fresh start v2027.01.02.4 (2 January 2027 MYT)
- Next-session suggestions no longer go above the first trial after an above-target session, and records restart from 3 January 2027 with the old ones kept as a backup. Replaces v2027.01.02.2. [Pull request 2](https://github.com/joshua5967-ctrl/joshua-gym-quest/pull/2), release commit `1781ee5394a22afeb9433a68523a2f84c16b24d5`.
- 96 offline checks passed. Codex reviewed `6ab19b1` and found no major issues. Joshua approved publication. The merged files match the reviewed commit, and the five live app files match `main`.
- Sheet: the Dashboard totals and the Adaptive_Progression "Last" columns now count only rows dated on or after the date in Dashboard J5 (3 January 2027). Tested on a backup copy first: start dates of 13 December, 2 January and 3 January gave the expected totals. No rows were changed or deleted. The private backup copy keeps the original formulas.
- Adaptive_Progression still lists the older programme (for example leg press 80 kg). Follow the app for Strength Rebuild weights.
- Still pending: the update and the fresh start on Joshua's phone, then "All local sets verified" after the first workout from 4 January. See the [notes](handoff/2027-01-02-next-session-weights/checkpoint.md).

## Released: Sheet sync fix v2027.01.02.3 (2 January 2027 MYT)
- Fixes the false "Conflicting row" message caused by Google Sheets storing tempo 3-1-1 as a date. [Pull request 1](https://github.com/joshua5967-ctrl/joshua-gym-quest/pull/1), release commit `a549bc846eb0c8bdf68a29360239b1dd459b5b3f`.
- 15 sync checks and 27 recovery checks passed offline. Codex reviewed `52dd2fa` and found no major issues; it did not state its model. Joshua approved publication. The merged files match the reviewed commit, and the GitHub Pages deployment succeeded.
- The live site was checked after release: it shows v2027.01.02.3 and its app files match `main`. Still pending: "All local sets verified" on Joshua's phone. Check saved entries in the app before syncing. See the [fix notes](handoff/2027-01-02-sync-fix/checkpoint.md).
- The weight recommendations candidate must be rebased onto this release with a newer version and cache name, and needs its own review.
- Work now runs in cloud tools at Joshua's request. The computer-based publishing steps below are historical.

## Earlier checkpoint and next actions — 2 January 2027 MYT

### Live app and completed accidental-stop fix
- [Gym Quest](https://joshua5967-ctrl.github.io/joshua-gym-quest/) defaults to Strength Rebuild. Original and Recovery remain available. No tracker or local PC changes were made during these fixes.
- On 2 Jan, stopping the session accidentally prevented continuing because the legacy timer stop and symptom stop shared the same terminal flag. The fix removes the generic timer Stop button, adds a confirmation to the pain stop and provides a tightly constrained, one-time recovery of an older accidentally stopped session after a fresh no-symptoms check-in.
- Safety stops for symptoms, Sensitive sets and explicit above-target Stop remain effective. Recovery preserves local log IDs, completed sets, original session time and recovery guard; it is unavailable after the 53-minute lifting cutoff. The total session remains capped at 59 minutes.
- The release changed only `strength.html`, `index.html`, and `sw.js`. 27 isolated VM checks passed; independent review was explicitly skipped by Joshua for that specific urgent release only. GitHub Pages build/deployment succeeded. The published v2027.01.02.1 label was observed in a separate cloud browser. Joshua's phone screenshot showed that version, Day A advanced to the incline dumbbell press, and live set entry was available again. This verifies recovery through the active session UI, not session completion or later set sync.
- [Release commit](https://github.com/joshua5967-ctrl/joshua-gym-quest/commit/72dbd21dc579714c8ca2e29839ecba7ae99f2237).

### Live tracker audit and workout status
- The authoritative private workout report is the existing Joshua Gym & Recomp Tracker. Read metadata and bounded recent ranges; use the MYT week window and workout Date column, not batched sync timestamps. No new personal body measurements or raw workout rows are duplicated in this public repository.
- Read-only verification on 2 Jan: two Strength Rebuild Day A leg press rows with distinct Set_IDs were present in Workout_Log. Additional exercises shown on the phone had not yet appeared in the Sheet as of the read. Do not infer workout completion, actual duration, or a sync failure. Recheck after the owner finishes and uses Check & sync.
- The previous 13 Dec legacy workout is retained; do not mix lifetime dashboard totals with week-specific Strength Rebuild results. Earlier rows have missing Set_ID values. Recent Tempo_Note formatting appears inconsistent with the intended 3-1-1 string; inspect the Sheet's format without writing until authorized.
- Body_CheckIn has an older record only; no new confirmed weight, waist or cardio record for the current week at this snapshot. Detailed metrics remain in the Sheet and the private owner handoff.

### Pending tested weight recommendation feature
- Joshua asked for an explicit recommended starting load per exercise because the baseline instruction to find a suitable load was too vague. The candidate covers all 23 Strength Rebuild movements: 16 conservative kg trials and 7 bodyweight movements. It displays units and an RPE-sensitive recommendation, including a lower load after an above-target set, and lists the initial recommendation in the Plan view.
- Record actual kg, not the suggestion. Dumbbells are kg per dumbbell; plate-loaded leg press is total added plates (both sides); machine/cable weight is the stack or setting. Example trial: 15 kg per dumbbell for incline press. Trials are estimates and must be rounded down to available equipment and calibrated against the current RPE. Do not assume a new machine or unverified exercise weight is comparable.
- The candidate does not change actual entries, progression rules, local storage key, Set_ID generation, Sheet sync, time cap or safety stops. The panel and above-target message use the current effort cap. The weight recommendation v2027.01.02.2 changes only the same three app files after release approval.
- Frozen prepared patch and evidence: [handoff/2027-01-02-weight-recommendations/](handoff/2027-01-02-weight-recommendations/). Read [candidate checkpoint](handoff/2027-01-02-weight-recommendations/checkpoint.md), [patch](handoff/2027-01-02-weight-recommendations/gym-quest-weight-recommendations.patch) and [offline results](handoff/2027-01-02-weight-recommendations/offline-tests.txt). 19 weight advice checks plus 27 stop-recovery regression checks passed (46 isolated checks); syntax checks and exact patch applicability passed. Independent review, release approval, published version and installed phone verification remain pending. No app code in the candidate has been published.
- Candidate baseline app commit `72dbd21dc579714c8ca2e29839ecba7ae99f2237`; see candidate checkpoint for exact base/candidate blob hashes. The documentation-only handoff commit leaves those app blobs unchanged. Before applying, verify current source blobs and one writer. Do not use a bulk local publish from the old computer; its current copy and publisher scope are unverified.

### Coaching and continuation
- Primary goal is consistent, sustainable muscle building and recomp with a joint-conscious Strength Rebuild progression. Follow the current programme's RPE caps (Week 1–2: 5–6, Week 3–4: 6–7, Week 5–6: 7–8), controlled 3-1-1 tempo, original 59-minute cap, 48 hours between starts, all-Good joint comfort, and existing adaptive progression. No automatic increase from an incomplete baseline or above-cap set. Keep the current exercise list, optional exercises and safety guard unless Joshua explicitly approves a change. There is a separate Original programme with older defaults; do not transfer its RPE rules into Strength Rebuild indiscriminately.
- Immediate next move: confirm the owner's workout is finished, verify genuine remaining set sync, then review the frozen weight recommendation patch and obtain the owner's release approval. If accepted, apply and publish only the intended files, verify GitHub Pages and phone version; no synthetic production entries. If the current source changed, re-triage against baseline rather than overwrite it.
- The ChatGPT Weekly Gym Tracker Audit was verified enabled, with the next scheduled run 3 Jan 2027 at 20:00 MYT. No schedule or permissions were changed. Coordinate any future change of audit ownership with Joshua to avoid duplicate reporting.
- Joshua remains the approval owner. Claude is the requested next lead. Continue through the agreed implementation/review roles and explicit approvals; do not dispatch or publish on the basis of this checkpoint alone. The one-time skip of the previous review is not standing authority for future releases. Update this checkpoint after each verified milestone. No external handoff message was sent; the owner will provide the Claude prompt.

## Historical checkpoint records (superseded by the current section)

**2026-12-28:** v2026.12.28.2 on `46cbc19b151058fc8ac32cc2d5a7760359cfaffd` • Strength Rebuild default, remembered Recovery, Original available for legacy records, backup and pending sync. Same-origin programme pages unchanged. Check & sync after finishing. No live Sheet write test.

**Previous:** v2026.12.28 from dc27547d231f7e07c24cd4c76c06b58cd0546ee5. Day A defaults, all-set checks, update check and Strength Rebuild / Recovery links. Existing keys and sync retained. Legacy sets without exercise identity cannot trigger an increase. Offline checks only. No phone sync test.

## Live Apps Covered
1. **Joshua Gym Quest (Phone Workout App)**
   - Live URL: https://joshua5967-ctrl.github.io/joshua-gym-quest/
   - Files: `index.html`, `sw.js`, `manifest.webmanifest`, `icon.svg`, `icon-192.png`, `icon-512.png`
   - Features: Standalone animated PWA, `kg` weight steppers, RPE/comfort pills, built-in RPE guide, slim dropdown rest timer, color-coded exercise cards, exercise swap options, target-set lock, 1x/day completion lock + auto-reset, confirmed-ACK `text/plain` Google Sheet sync with `Set_ID` deduplication, `Resend Today's Sets` recovery button, and adaptive double-progression logic.

2. **Joshua Gym Tracker (Dashboard)**
   - Live URL: https://joshua5967-ctrl.github.io/joshua-gym-quest/tracker/
   - Files: `tracker/index.html`, `tracker/sw.js`, `tracker/manifest.webmanifest`, `tracker/icon.svg`, `tracker/icon-192.png`, `tracker/icon-512.png`
   - Features: Instant phone-to-tracker sync, collapsible header, full workout log & progress view.

3. **Local Path & Deployment (`JoshuaPoiAsus`, deviceId `e8dc7f51-2444-48a8-93b3-dc830b925ef0`)**
   - Path: `C:\Users\joshu\joshua-gym-quest\` (NOT a `.git` repository — `git status` will fail)
   - Publish command: `node C:\Users\joshu\joshua-gym-quest\publish.mjs` (computes Git blob SHA1s and pushes changed files to `main` via `gh api`)

## Google Sheet Tracker (Isolated from Kids' Study Tracker)
- **Title:** `Joshua Gym & Recomp Tracker`
- **ID:** `1swOd0wgxSgPsIRn2ig_EL0dqSqN7Rgj_RUkyip-mN54`
- **URL:** https://docs.google.com/spreadsheets/d/1swOd0wgxSgPsIRn2ig_EL0dqSqN7Rgj_RUkyip-mN54/edit
- **Tabs:** `Dashboard`, `Workout_Log`, `Body_CheckIn`, `Adaptive_Progression`

## Historical verified live state (as of 2026-12-19)
- **Totals:** 21 sets logged, 7,619 kg volume, 8.0 average RPE (target 7.5–8.5), 100.0% Good joint comfort, 95.0 kg latest bodyweight, 12 mins total cardio.
- **Completed Sessions:** Week 1 — Day A logged on `2026-12-13` (all joints Good). Days B, C, and D have no logged baseline yet.
- **Day A Logged Performance (`2026-12-13`):**
  - `A1` Leg Press (Feet Mid-High): `82.5 kg × 10, 8, 8` (RPE 9, 8, 8) → Hold `82.5 kg`, rest 90–120s, add reps to `3×12` at RPE <= 8.5 before advancing `+5.0 kg`.
  - `A2` Incline Dumbbell Press (30° Neutral): `20.0 kg × 3×10` (RPE 8) → Keep weight & add 1–2 reps.
  - `A3` Seated Cable Row (Wide Neutral): `40 kg × 10`, `50 kg × 10, 10` (RPE 8) → Start at `50.0 kg` next Day A and build to `3×12`.
  - `A4` Seated Neutral-Grip DB Shoulder Press: `15.0 kg × 3×10` (RPE 8) → Keep weight & add 1–2 reps.
  - `A5` Seated Leg Curl: `36.0 kg × 3×12` (RPE 8) → Keep weight & add reps (target 12–15).
  - `A6` Dumbbell Lateral Raise: `7.0 kg × 3×12` (RPE 8) → Keep weight & add reps (target 12–15).
  - `A7` Rope Triceps Pushdown: `41.0 kg × 3×12` (RPE 8) → Machine stack in `kg` (NOT lbs); keep `41.0 kg` and build to `15` reps.
- **Confirmed Baseline & Cleanup Updates (2026-12-13):**
  - `A3` default updated in `Adaptive_Progression` & `Dashboard` from Chest-Supported Machine Row to **Seated Cable Row (Wide Neutral)**.
  - `A6` default updated in `Adaptive_Progression` & `Dashboard` from Cable Lateral Raise to **Dumbbell Lateral Raise**.
  - `A7` `Start_Weight_kg` locked at **`41.0 kg`** in `Adaptive_Progression`.
  - Duplicate `Body_CheckIn` row (`13:35:41`, `Waist_cm: 176`, blank `CheckIn_ID`) removed; remaining `15:59:48` row converted from `42` in to **`106.7` cm** (Dashboard `TOTAL CARDIO` corrected from `24 mins` to `12 mins`).

## Historical pending checks (current next actions supersede these)
- **Next Workout:** Run **Day B** (Pull & Hinge Bias) and **Day C** (Athletic & Balanced) to establish real baselines (under 60 min total, controlled 3-1-1 tempo).
- **App Sync Check:** Verify whether `index.html` defaults match the updated Google Sheet (`A3` Seated Cable Row, `A6` DB Lateral Raise, `A7` 41 kg) and confirm the `Body_CheckIn` waist input label clearly specifies `cm`.
- **Hybrid Audit Workflow:** Google Drive = master docs & `03_Agent_Handoff/` (`TO_ANTIGRAVITY_PACKET` / `FROM_ANTIGRAVITY_REPORT`); GitHub (`main`) = live code & CI; Desktop Commander (`JoshuaPoiAsus`) = on-demand `agy -p "..." --model gemini-4-neon-high --mode plan` read-only audits + local tests + publish/push (never Codex CLI).
- **Offline / Gmail Trigger Rule:** If `JoshuaPoiAsus` is offline, leave draft + `TO_ANTIGRAVITY_PACKET` in Drive with a 1-line Antigravity Web prompt. Filter any `[AG-DONE]` trigger strictly to `subject:"[AG-DONE] Joshua Gym Quest"`.
- **Weekly Review Cadence:** Sundays around 8:00 PM MYT (currently active as a recurring Gemini schedule — pause or delete in Gemini if moving fully to ChatGPT).

 
## 2026-12-26 - Gym Quest Foundation V2

Added [Foundation](https://joshua5967-ctrl.github.io/joshua-gym-quest/recovery.html) alongside the standard app and tracker. The publisher includes recovery.html. The original workout, dashboard and service workers are unchanged.

Reviewed recovery.html SHA-256 9ab5b762971bb6faa0831351faf53ee05ba82b21878825aef41c0f9362966143. 37 offline checks and 17 Chrome checks passed. Hosted sync uses the existing browser connection. Published files contain no configured webhook. Verify the connection in the configured browser before recording a first set. No synthetic production entries.

## 2026-12-27 - [Gym Quest Strength Rebuild](https://joshua5967-ctrl.github.io/joshua-gym-quest/strength.html)

Added strength.html alongside the original and Foundation. SHA-256 34c57ee1300c6cfc006f47873349654bdb1ba1b1b591f9f310c47f8509b0a4b9. New SR1 IDs and local history start empty. Keep old test rows for Sheet identity only. Use Strength history for this programme. All loads start uncalibrated. Use Check & sync in the configured browser after completion. Local check-ins and bike timing stay on device. Verify a genuine first set in Workout_Log by ID. No synthetic production writes.

Desktop simulations passed 34 flow and tracker checks, 23 Chrome checks, two-tab and mock-sync suites. Independent AGY CLI review and delta check covered the 59-minute finish fix. Use a scoped release list for future changes to this file. Original publisher list excludes strength.html.
