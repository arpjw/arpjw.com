# World map

Routes are declared once in `world/src/world/graph.ts`. Every place links back toward the room; a unit test walks the graph to make sure of it.

```mermaid
graph TD
  room["/ the room"] -->|television| tv["/tv"]
  room -->|enter| corridor["/corridor"]
  room -->|the cord| desert["/desert"]
  room -->|the light| window["/window"]
  room -->|the date| archive["/archive"]
  room -->|leave| outside["/outside"]
  tv -->|channels| tvn["/tv/00 … /tv/07"]
  tv -.->|late| tv99["/tv/99"]
  corridor -->|white door| behind["/behind"]
  corridor -->|frosted door| window
  corridor -->|red door| staircase["/staircase"]
  corridor -->|small door| fragments["/fragments"]
  corridor -->|green door| desert
  window -->|the sea| telephone["/telephone"]
  window -->|red light| staircase
  desert -->|signal| telephone
  telephone -->|dial| tvn
  desert --> terminal["/desert/terminal"]
  staircase -->|up| room
  staircase -->|down| archive
  archive --> fragments
  fragments --> room
  behind --> room
  outside --> room
```

| route | place | visible from |
| --- | --- | --- |
| `/` | The Room | — |
| `/tv`, `/tv/:channel`, `/00` | Television | room, staircase, telephone |
| `/corridor` | The Corridor | room |
| `/telephone` | The Telephone | window, archive, desert computer |
| `/desert`, `/desert/terminal` | The Desert Computer | room cord, green door |
| `/window` | The Window | room light, frosted door |
| `/archive` | The Archive | room date, staircase down |
| `/staircase` | The Staircase | red door, window |
| `/fragments` | The Inside of My Head | small door, archive |
| `/credits` | Credits | the corner menu |
| `/behind`, `/outside`, `/nothing`, `/signal`, `/before`, `/after` | hidden | various |
| anything else | nowhere (404) | — |

Channels: 00 Dead Air, 01 Frequency, 02 Infinity, 03 Tomorrow, 04 Elsewhere, 05 Fragments, 06 The Machine, 07 The Room, 99 After Hours (midnight–4am local, or once found).

Hidden interactions are deliberately not listed in this public repository.
