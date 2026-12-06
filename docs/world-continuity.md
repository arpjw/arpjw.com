# World continuity

The same places are not always quite the same. Every difference is authored and deterministic: it depends only on local state (visits, discoveries, flags), the session path, the time, the query string and other open ARPJW tabs. Nothing is random per page load.

Source: `world/src/world/continuity.ts`. The router computes the active variants for a scene on every entry and writes them to `#world[data-variants]`. Add `?debug=1` to see them in the debug panel (`?debug=0` hides it again).

## Variants

| id | scene | what changes |
|---|---|---|
| `room.elsewhere` | room | another room tab holds the television; this one shows the empty chair and a cord to nothing |
| `room.mirrored` | room | the room is reversed after coming back through the mirror |
| `room.second-window` | room | a second, narrower window appears after enough visits |
| `room.blue-chair` | room | the chair is pale blue for a while after the Chair Problem is read |
| `room.self-portrait` | room | a photograph of the white room hangs on the wall (object 041) |
| `room.label` | room | the chair carries its registry label, 001 |
| `room.clock` | room | a wall clock that only advances while the tab is hidden |
| `room.caption-again` / `room.caption-returned` | room | the arrival sentence changes on later visits |
| `room.corridor-on-tv` | room | during the loop, the television shows the corridor |
| `tv.photograph` | television | a channel that is a photograph of the room the television is in |
| `corridor.reversed` | corridor | the corridor seen from the other end |
| `corridor.white-door` | corridor | the white door leads back into the room and begins the loop |
| `corridor.sixth-door` | corridor | with three ARPJW tabs open, a sixth small door appears |
| `window.faces-itself` | window | with the room open in another tab, the window looks into the room |

Mutually exclusive variants share a `group`; the first matching one wins.

## Impossible spatial relationships

1. **The loop.** Corridor → white door → room; the television shows the corridor; entering it gives a photograph of the room; the photograph leads to the corridor from the other end. Stage is kept per tab in `sessionStorage` and resets when you leave the loop.
2. **The window that faces itself.** The window in one tab shows the room open in another tab, from outside.
3. **The photograph room (`/frame`).** A white room with a photograph of the white room. Each step goes one photograph deeper, `?d=0` to `?d=4`. At the bottom, the photograph is of the original room, and stepping into it returns there. `d` is clamped, so the recursion is bounded, and every level has "step back out" and "leave".
4. **Exclusive objects.** The television and photograph 041 can only be in one place at a time, across tabs and between the archive and the room.

Back/forward work everywhere: every state is a URL, and transient state is in `sessionStorage`, never in history entries.
