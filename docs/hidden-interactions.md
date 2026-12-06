# Hidden interactions (public notes)

The full spoiler list is kept privately by the owner. This file only describes the kinds of hidden things and the rules they follow, for maintenance.

## Browser-native behaviour

1. The favicon is a small picture of the current place, and dims when the television is off in another tab.
2. The tab title changes while the tab is hidden.
3. One clock (object 052) only advances while the tab is hidden.
4. A whole website runs inside a window on an old computer (`/c`), as a same-origin iframe.
5. Some text is only visible when selected.
6. The HTML source contains a short note.
7. Printing a page prints something else.
8. Typing certain words to the page (outside any text field) gets an answer.
9. Making the window very narrow is noticed.
10. A registry card can be turned over until both sides are the back.
11. Local discoveries change the composition of later visits (see `world-continuity.md`).
12. Several open tabs agree with each other (see `cross-tab-protocol.md`).

None of these use notifications, fullscreen, clipboard writes, downloads, pop-ups, history manipulation, fingerprinting or device permissions.

## Nested websites

- `/home`: a personal home page from 1998, made in 2026.
- `/c`: an old computer desktop, started from the desert computer.
- `/mirror`: this website from the other side of the glass.

## Hidden routes

`/frame`, `/home`, `/c`, `/mirror`, `/institute` (with `/papers`, `/objects`, `/correspondence`), `/unfinished`, `/appointment`, in addition to the Phase I hidden routes. All are listed in `world/src/world/graph.ts` and published as static pages.

## Later additions

- **Frequency, side B.** In the archive, the cassette can be taken. At the telephone booth, leave it; walking away records side B. Take it back, play side B at the archive: shallow water, the receiver settling, three knocks. Return to the booth: the knocks are there too, from underneath the water. The tape can be left again. State: `tape:at`, `tape:recorded`, `tape:heard`.
- **Platform 4.** With channel 04 the last channel watched, turning the ticket over punches it. The next look at channel 04 sees the platform, bench and lamps pull away sideways (reduced motion: four stills, six seconds apart). Later the bench with the red slat passes the room's window. State: `ticket:punched`, `platform:gone`, `bench:passed`.
- **Carbon copy.** `/institute/correspondence`: rub the blank second sheet (pointer, touch, or Enter section by section). The corridor plan, drawn from behind the right-hand wall; the green door is labelled "cupboard". State: `carbon:rubbed` (six-bit mask).
- **Object 001, sat in.** With the television moved off the chair, "sit down" appears once. Seated, 746 is pencilled under the windowsill; it stays findable afterwards under the sill at `/window`. Dial 746. State: `chair:sat`.
- **Print.** The browser's own Print: the room prints the back of its wallpaper, the booth prints the underside of the water and four bolts, The Chair Problem prints as itself with four cup dents. Elsewhere the old "This page has been printed." remains.
- **The cup.** A cup of tea sits on the floor just left of the chair from the first visit. A day later it is half drunk; a week later only its ring is left. Click it for a line. State: `cup:placed` (timestamp).
- **Someone else's save.** On the first room visit of the third (or later) session, once only, the save changes: one unread fragment is marked read, the television is on a channel you didn't leave it on, and the room says so. That fragment has a dashed outline at `/fragments` ("read. not by you."). State: `other:came`, `other:fragment`.
- **The second door.** Make the browser at least a quarter narrower than its widest during this room visit, and taller than it is wide. A narrow door appears in the wall left of the chair (not while the television is moved). It leads to `/second-door`.
- **Between the lines.** In the first four Institute papers, a line is printed after the first section in page-coloured ink. Select it to read it. It is not printed. Discovery: `between-the-lines`.
- **Under construction.** Any missing path is a room being built, with the path on a plywood sign. An hour later the same path is finished: an empty room with a brass plaque. Up to 24 paths are remembered. State: `site:<path>` (timestamp).
- **The Appointment in a calendar.** `/appointment` has "put it in your calendar", which downloads `appointment.ics`: 5 December 2046, all day, at "The telephone booth, Somewhere Else".
