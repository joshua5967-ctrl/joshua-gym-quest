# Joshua Gym Quest & Gym Tracker — GitHub Checkpoint Log

**Last Checkpoint:** 2026-12-28 MYT  
**Repository:** `joshua5967-ctrl/joshua-gym-quest` (`main`)  
**Status:** v2026.12.28.2 on 46cbc19b151058fc8ac32cc2d5a7760359cfaffd • Strength Rebuild default, remembered Recovery, Original available for legacy records, backup and pending sync. Same-origin programme pages unchanged. Check & sync after finishing. No live Sheet write test.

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

## Latest Verified Live State (as of 2026-12-19)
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

## Pending / Next Checks for ChatGPT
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
