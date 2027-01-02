# Weight suggestions and fresh start: candidate v2027.01.02.4

Status: prepared and tested offline on the v2027.01.02.3 release (main 625e12a). Codex reviewed `c3dc2dc`, `378585c` and `f7c79fa`; its findings are dealt with below. See pull request 2 for the latest review. Not published. Publishing needs Joshua's approval. Replaces the unpublished v2027.01.02.2 candidate.

## Problem
After an above-target first session, `prescription()` suggested 90% of the heavy load even when that was above the first trial. Leg press: 90 kg gave 81 kg next session, against a 70 kg trial. The live app pre-fills 81 in the kg box. All 16 weighted exercises had the same flaw.

## Changes
- Weight panel and first trials from the .2 candidate, unchanged, except the dumbbell box now reads "kg in each hand".
- `prescription()`: after an above-target or Sensitive session, the suggestion is the lowest of 90% of the last load and the heaviest load already done on target (Good, within that set's effort cap). With no on-target set yet, the first trial is used instead. On-target sets lift the limit, so 70 kg is not a permanent cap.
- Fresh start: records dated before 2027-01-03 are copied to a backup key on the phone, checked, then removed from the working data. They no longer count or sync. `lastStart` stays, so the 48-hour rule holds. If the backup cannot be saved, nothing is removed and logging is disabled. A running session is left alone and moved once it ends. It runs by itself the first time the new version opens, under the same lock as logging and syncing.
- Cooldown screen says why lifting ended at 53 minutes. All time limits are unchanged.
- Tracker page shows and counts only rows from 2027-01-03, and reads Sheet dates in Malaysia time (they showed one day early). Old rows stay stored.
- Version label and both cache names.

Not changed: Set_IDs, what is sent, the Sheet identity check (it needs the 13 December rows, so they must stay in Workout_Log), effort caps, symptom stops, the 59-minute limit. The Original programme keeps its own history.

## Why the app stopped on 2 January (likely, not confirmed on the phone)
The clock kept running during the accidental stop and the urgent fix. The two leg press sets were logged before the 09:15 sync, so automatic cooldown came by 10:08 at the latest, while the resumed session was only on its second exercise at 09:41. Simulation: logging ends at 53 minutes with no reason shown.

## Tests (see test-results.txt)
- `next-session-test.cjs`: 19 of 19. The .2 candidate fails the later-session cases.
- `fresh-start-test.cjs`: 16 of 16. The last three cover the two P1 Codex findings and fail on `c3dc2dc`.
- Earlier suites: sync 15 (fixture dates moved to 9 January, because 2 January data is now archived), weight advice 19 (one label updated), stop recovery 27.

Not covered: Joshua's phone, the real Sheet, the deployed Apps Script, and the app update itself.

## Codex findings
1. P1, fixed: a fresh start deferred by a running session was not retried, so older sets could still sync. It now retries every second once the session ends, and sync does the fresh start first.
2. P1, fixed: another tab saving at the same moment could be overwritten. The move now waits for the shared lock and reloads if the data changed.
3. P2, not fixed on purpose: if the old tracker page pulled rows dated 3 January or later before this update, it saved them one day early and they stay hidden until "Pull Live Sheet" is tapped once. No such rows exist yet. An automatic one-time pull was tried in `378585c` and `f7c79fa`, and removed because Codex showed it could drop tracker entries made during the pull, including from another tab. The manual button is safer than more code for a case that publishing before the next workout avoids.

## Review focus
1. Can the fresh start lose a set dated 3 January or later, or run without a good backup?
2. Is "heaviest on-target load" the right limit? A light on-target set followed by a heavy jump returns to the light load.
3. Within one session, an on-target set above the trial still advises returning to the trial, while the next session holds the heavier load. Kept from the .2 candidate because it errs low.
4. Old app versions still open in another tab during the update.
