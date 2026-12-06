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
