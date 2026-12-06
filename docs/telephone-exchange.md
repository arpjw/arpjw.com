# Telephone exchange

The telephone at `/telephone` is a fictional internal exchange. It never places real calls, sends no network requests, and tells callers to use a real telephone for emergencies (911, 999, 112).

Input: the on-screen keypad, or the keyboard once the receiver is lifted (digits, `*`, `#`, Enter to call, Escape to hang up). Tones are synthesised DTMF and obey the global mute.

Source: `world/src/content/transmissions.ts` (`calls`, `transcriptFor`), `world/src/scenes/telephone.ts`.

## Behaviour types

The exchange has more than ten distinct behaviours, including:

- numbers that lead to places (`/tv/00`, `/signal`, `/appointment`, the Institute);
- transcripts that depend on the time, on how long the site was unseen, on the staircase count, and on how many other ARPJW tabs are open;
- a different answer when the same number is dialled twice in a row;
- an operator and a directory;
- 746, pencilled under the windowsill and legible only from the chair, which asks you to stand up;
- one number that rings a telephone in another open ARPJW tab, where answering it connects you to yourself (the link carries the ring time and expires after 90 seconds);
- a wrong-number fallback chosen deterministically from the digits.

The numbers themselves are left for visitors to find; clues are distributed through photographs, papers, labels, channels and the archive.
