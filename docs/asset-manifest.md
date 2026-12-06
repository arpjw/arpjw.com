# Assets and licences

Everything shipped in this repository is original to it or freely usable. No third-party screenshots, fonts, music, or code are included. Reference sites visited during research (see `creative-research.md`) were studied, not copied.

## Images — `world/public/assets/`

All scene images are synthetic. They were generated for this site with an OpenAI image model (gpt-image family) from prompts written for this project, then resized and compressed to WebP. They depict no real people or identifiable places and contain no logos or text from other works. Per OpenAI's terms the output is owned by the site's author; they are published here under the same licence as the rest of the site.

| file | depicts | used in |
| --- | --- | --- |
| `scenes/room` | empty room, late light, CRT on a red chair | the room (day) |
| `scenes/room_night` | the same room at night, TV glowing | the room 21:00–06:00, `/after` |
| `scenes/room_moved` | the room with the TV on the floor, chair empty | the room after the chair is used |
| `scenes/room_behind` | the room seen from behind the TV | `/behind` |
| `scenes/corridor` | institutional corridor, five doors | `/corridor` |
| `scenes/telephone` | red telephone booth in shallow sea | `/telephone`, archive |
| `scenes/desert` | salt flat with a computer on a table | `/desert` |
| `scenes/staircase`, `scenes/staircase_tv` | concrete stairwell, chair (and TV) on the landing | `/staircase`, archive |
| `scenes/window` | tall white window in a plaster wall (view is drawn live) | `/window` |
| `scenes/desk` | worn wooden desk from above | `/archive` |
| `scenes/platform` | empty railway platform | channel 04 |
| `photographs/rooftop` | red chair on a rooftop, square snapshot | archive |
| `og.jpg` | crop of `room` | link previews |
| `favicon.svg` | hand-drawn SVG | browser tab |

Each scene exists as `name.webp` (≤1800 px wide) and `name-960.webp`.

## Sound
There are no audio files. Every sound (room tone, static, hum, wind, sea, rain, DTMF tones, clicks) is synthesised at runtime in `world/src/engine/audio.ts` with the Web Audio API. `world/src/content/recordings.ts` is an empty registry for future recordings; each must record its source and licence.

## Procedural imagery
Television programs, the window's views, the fragments field and the desert computer's output are drawn in code (`world/src/television/`, `world/src/window/`, `world/src/simulations/`). The underlying mathematics (Clifford and de Jong attractors, the Lorenz system, Conway's Game of Life, the Mandelbrot set, particle life) is public knowledge; the implementations are original.

## Type
System font stacks only (Iowan Old Style / Palatino / Georgia, and ui-monospace). No web fonts are downloaded.

## Text
All copy, fragments, transmissions and teletext pages are original. Teletext "news" on channel 03 is plainly fictional.
