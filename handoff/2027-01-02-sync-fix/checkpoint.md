# Sheet sync fix: candidate v2027.01.02.3

Status: prepared and tested offline. Not reviewed, not published. Publishing needs Joshua's approval.

## Cause
`strength.html` sends Tempo_Note as the text `3-1-1`. Google Sheets reads that as a date (1 March 2001, stored as 36951, seen in the two live 2 Jan rows). The Apps Script copy in this repository returns it as `2001-02-28T16:00:00.000Z`. `exists()` compares it with `3-1-1`, finds a difference and reports "Conflicting row". Sets reach the Sheet but are never marked verified.

## Change
- `strength.html`: `sameTempo()` also accepts that one exact date, only where the app sent `3-1-1`. Every other check is unchanged.
- `index.html`, `sw.js`: version label and cache name, so the normal update check finds the release.
- No change to saved data, Set_IDs, what is sent, safety stops, progression or the 59-minute limit.
- No Sheet or Apps Script edit is needed.

## Tests
- `sync-tempo-test.cjs <app folder>`: real page in Chromium, simulated Sheet running the repository's Apps Script copy. Live source: 4 of 15 fail. Candidate: 15 of 15 pass.
- Existing `weight-recovery-test.cjs`: 27 of 27 pass.

## Not covered
Joshua's phone, the real Sheet, and the deployed Apps Script, which may differ from the copy here. The app update itself was not tested.

## Weight recommendations (v2027.01.02.2)
Not included. Once this ships, that patch no longer applies to `index.html` and `sw.js`. It must be rebased and given a newer version and cache name.

## Review focus
1. Can a wrong row now be accepted as verified?
2. Can a retry create a duplicate or lose a saved set?
3. Is exact-date matching safe if the Sheet or script time zone changes? Expected result: it stops with "Conflicting row" and loses nothing.
