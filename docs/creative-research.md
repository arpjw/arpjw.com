# Creative research

Internal notes. Visited 5 December 2026 with a scripted Chrome session (36 references, 1280×800, screenshot on load and after scroll/pointer movement), plus manual follow-ups. Screenshots are not committed (third-party work); observations below are ours.

## What the references taught

| Reference | What happens when you arrive | Worth adapting |
|---|---|---|
| dhan.lol | Courier, five links, a looping video, `© 3000, dhan USA`. Nothing explains itself. | Permission to say almost nothing. A joke in the copyright line. Restraint as personality. |
| Cameron's World | 388 links, no hierarchy, GeoCities fragments collaged edge to edge. | Density as archive. The feeling that someone kept everything. We invert it: one dense place (the fragments field) inside a quiet world. |
| Neocities / tilde.club / Kagi Small Web | Thousands of tiny personal sites; monospace and default fonts; "currently active users". | Human scale. Default typography is a voice, not an absence of one. |
| Space Jam 1996 | Planets as navigation, Times New Roman, tables. | Navigation as a spatial object; labels secondary to position. |
| The Useless Web | One button: "TAKE ME TO A USELESS WEBSITE →PLEASE←". | A site needs no purpose. The "leave" link becomes our own small useless-web. |
| Neal.fun | Self-contained toys, each with one idea. | Each channel/room carries one idea, done fully. |
| JODI | Currently serves a raw Apache directory listing from 2007. | A broken-looking interface can be a deliberate place. Our desert computer's `ls` and the 404 lean on this. |
| My Boyfriend Came Back From the War (http only — https cert is invalid) | One sentence, one link; frames split as you click. | Fragmentation through interaction. Text that is a door. |
| 1x-upon.com | "Three important contemporary web sites, recreated with technology and spirit of late 1997." | Preservation as art: our `/before` route and versioned eras. |
| Mouchette | Zero links, zero text detected by the DOM — navigation hidden in imagery. | Hidden hotspots — but we keep accessible names so it is mysterious, not hostile. |
| Rhizome ArtBase / ELO / The HTML Review | Archival, Times-set, literature made for the web. | Plain serif typography; works presented as artifacts with dates. |
| Zoomquilt 1 & 2 | One canvas, infinite zoom between painted worlds. | Continuity between scenes; transitions as travel, not page loads. |
| Wayback Machine | A donation banner, then centuries of snapshots. | Dates as doors. Clicking the date in the room opens the archive. |
| Hoverstat.es (archive) | Each entry a small video of an interaction; Soft Labor's fuzzy SVG type is featured. | Type that comes into focus; interaction as the content. |
| Are.na | "A toolkit for assembling new worlds from the scraps of the old." | Associative links between fragments; blocks without hierarchy. |
| Tiger Dingsun | Scattered thumbnails, system UI font, parenthetical "(About)". | Scattered layout with manual placement. |
| Soft Labor | "Times Seven" serif, blurred-into-focus type. | Legibility as an interaction; our fragments sharpen on approach. |
| XK Studio / Godly / Site of Sites | Agency reels, neue-haas grotesk, video grids. | Mostly what to avoid: polished agency motion, bento grids. |
| Other Means | Three links, one sentence, videos. | Very few words carrying a lot of weight. |
| Radio Garden | "Press play to start"; a globe of things already happening. | Tuning into something already in progress → time-synchronised channels. |
| WindowSwap | A window somewhere, no narrative. | The Window location: a slow view that was already there. |
| Pointer Pointer | One line: "Please move your pointer". Then a photo of someone pointing at your cursor. | Unexpected response to the smallest interaction (the chair, the idle shadow). |
| Drive & Listen | Heroku app now returns "No such app" (404). | Things disappear; we plan for preservation. |
| Patatap / Blob Opera | Immediate audiovisual feedback; flashing warning. | Telephone keypad tones; we avoid flashing. |
| The Longest Poem in the World | Georgia serif, a live accumulating poem. | A continuous computational artifact (Channel 06). |
| One Million Checkboxes | "we checked every box! but you can still play alone". | Shared objects that end; for now, a solo version is honest. |

## Outside the web

- **Magritte / de Chirico** — an ordinary object (telephone booth, computer) in an impossible place (the sea, a salt flat). Long shadows, empty architecture.
- **Hopper** — the opening room: one window's worth of late light on a plaster wall.
- **Escher** — the staircase.
- **Sugimoto / Turrell** — duration and light as subject: the Window location changes slowly; the room's light depends on the visitor's local time.
- **Ikeda / Eno** — mathematics and generative sound: Channel 02, Channel 06, the Web Audio ambient beds.
- **Lynch / Stalker / Yume Nikki / LSD** — strange familiarity; nonlinear rooms; doors that lead back somewhere slightly changed.
- **Kentucky Route Zero / Myst** — environmental storytelling; terminals with real responses.
- **The Stanley Parable** — the site occasionally notices what you did (`leave`, `forget`, repeated visits).

## Vocabulary we settled on

- A warm paper canvas (`#E6E3D9`) that the photographs sit inside, like prints on a table — not full-bleed app chrome.
- Times-like serif for captions; monospace only inside machines (terminal, TV OSD).
- Motifs: the red chair, the television, `00`, the date 5 December 2026, the word *somewhere*, a recurring 00:00 frequency (a 55 Hz hum), a door.
- No headers, no footers, no nav. A tiny discreet corner control for sound/motion/return.

## Asset strategy decided

- Seven photographic environments generated with an image model and documented in `asset-manifest.md`; every animated part (TV screens, the window view, water, static, simulations) is drawn live in canvas over them.
- All sound synthesised in Web Audio at runtime — no audio files to license.
- No stock photography.
