# Temporal system

All time logic goes through `now()` in `world/src/engine/time.ts`, which reads the device clock unless `?t=<ISO date>` is given. Everything temporal is therefore deterministic and testable with a mocked clock.

- The site never claims the device clock is wrong and never claims to know the visitor's real schedule.
- Fictional dates are marked as such: the Institute's papers are "received" on fictional dates, some after today.
- Channel 99 is on air only after midnight; the anniversary card appears on December 5.
- Object 052 advances only while the tab is hidden (`visibilitychange`).

## The Appointment

`/appointment` shows "December 5, 2046.", "I'll meet you here.", the number of days left by the visitor's own clock, and "the appointment has not been cancelled." It is reachable by dialling 2046 and from a few clues.

It does not contain a personal letter or any private future content.

### Commitment (optional)

`world/src/content/appointment.ts` has `COMMITMENT: string | null`. To commit to a message without revealing it:

```
node scripts/commit.mjs path/to/private-message.txt
```

Paste the printed SHA-256 into `COMMITMENT`, keep the file private and never commit it. On or after the date, anyone can paste the text into `/appointment` and the page checks that it hashes to the commitment.

A hash commitment proves that a text existed and was unchanged. It is not encryption, does not store the text, and does not hide anything until a date: the site cannot keep a secret in a public repository.
