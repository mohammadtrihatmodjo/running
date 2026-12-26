# Security Specification — Lari Pintar 3D SMPLB

## 1. Data Invariants
1. **Identity Integrity**: Every document in `/users/{userId}`, `/races/{raceId}/players/{playerUid}`, and `/leaderboard/{entryId}` must bind its `uid` field strictly to `request.auth.uid`.
2. **No PII Exposure**: Email addresses, phone numbers, and physical addresses are never stored in Firestore documents.
3. **Room Ownership & Membership**: Only `hostUid` can create a race room (`status == 'waiting'`). Only an authenticated user can join an open `'waiting'` room as `guestUid` (provided `guestUid == request.auth.uid` and `hostUid != request.auth.uid`).
4. **Master Gate Sync**: Access to `/races/{raceId}/players/{playerUid}` reads the parent `/races/{raceId}` document via `get()` and only allows the player themselves to create/update their own document, and only allows race participants (`hostUid` or `guestUid`) to read player states.
5. **Terminal State Locking**: Once a race room reaches `status == 'finished'` with a `winnerUid`, no further mutations are permitted on `/races/{raceId}` or `/races/{raceId}/players/{playerUid}`.
6. **Temporal Integrity & Bounded Payloads**: `createdAt` and `updatedAt` must equal `request.time`. Strings, colors, enums, numeric ranges (`questionIndex` 0..8, `trackProgress` 0..100, `score` 0..50000), and `questionIds` array size (`<= 24`) are strictly bounded.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Create**: Creating `/races/ROOM01` with `request.auth == null`.
2. **Identity Spoofing on Profile**: Creating `/users/victim_uid` while signed in as `attacker_uid`.
3. **Ghost Field Injection (Shadow Update)**: Updating `/users/uid` with extra field `isAdmin: true`.
4. **Hijacking Race Host**: Updating `/races/ROOM01` to change `hostUid` after creation.
5. **Tampering Opponent Progress**: Updating `/races/ROOM01/players/opponent_uid` as `request.auth.uid`.
6. **Skipping Terminal Lock**: Updating `/races/ROOM01` after `status == 'finished'` to overwrite `winnerUid`.
7. **Forged Timestamp**: Submitting `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` on `/leaderboard`.
8. **Score Overflow / Value Poisoning**: Submitting `score: 999999999` or `score: "infinite"` on `/leaderboard`.
9. **Array Bombing**: Creating a race room with `questionIds` of length 500.
10. **ID Poisoning**: Reading/writing `/races/invalid!@#$%id` or 500-char ID.
11. **Unverified Email Write**: Attempting write with `request.auth.token.email_verified == false`.
12. **Client-Trust List Scraping**: Listing `/users` where `resource.data.uid != request.auth.uid`.
