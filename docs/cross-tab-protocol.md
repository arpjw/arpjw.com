# Cross-tab protocol

ARPJW tabs open in the same browser talk to each other. Nothing leaves the browser, and no other website or tab can be seen or affected.

## Transport

- `BroadcastChannel('arpjw')` where available.
- Otherwise a `storage` event fallback on the key `arpjw:tabs` (written, then removed immediately).
- If neither exists (or storage throws), `Tabs` runs with no transport and the site behaves as a single tab. Every interaction has a single-tab version.

Source: `world/src/engine/tabs.ts`.

## Messages

All messages are plain JSON and pass through `parse()`, which drops anything malformed. Facts and event data may only hold strings, numbers and booleans.

| kind | fields | meaning |
|---|---|---|
| `here` | `id, born, place, facts, ask?` | heartbeat every 2 s; `ask` asks others to reply at once |
| `bye` | `id` | sent on `pagehide` and `dispose()` |
| `event` | `id, name, data, to?` | a named event, optionally for one tab |

A peer not heard from for 6.5 s (`STALE_MS`) is forgotten. Ordering: the eldest tab in a place (lowest `born`, ties by `id`) holds what is there, so every tab reaches the same answer without negotiation. A tab with the fact `away: true` gives up what it holds.

Pages restored from the back/forward cache re-announce on `pageshow`. A page shown inside another page (the iframe on `/c`) does not start presence.

## Interactions

| event / fact | from | to | what happens |
|---|---|---|---|
| presence in `room` | room | room | only the eldest room has the television; the others show the chair with the cord leading to nothing |
| `tv:take` | room | room | "take the television" moves it to this tab; the other room empties |
| `tv:power` + fact `tvOff` | television | room | turning the set off dims the room's screen elsewhere and changes the favicon |
| `phone:ring` | telephone (dial 001) | any | the other tab shows "a telephone is ringing", and answering connects you to yourself |
| `object:041` | institute registry | room | the photograph moves between the archive and the wall of the room |
| `window:look` | window | room | with the room open elsewhere, the window shows the room from outside and the room notices |
| channel 55 split | television | television | two tabs on 55 each receive half of one message |
| three tabs | any | corridor | a sixth door appears in the corridor |
| music layers | five places | – | each place plays one layer of the same piece in time with the wall clock, so several tabs together play more of it |

## Privacy

- Same origin only; no cookies, servers or analytics are involved.
- Tab ids are random per page load and never stored.
- The site never opens tabs or windows by itself.
