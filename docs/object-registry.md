# Object registry

The Institute catalogues the objects that recur across the site. Numbers are permanent; gaps are objects that have not been found yet. Source: `world/src/content/objects.ts`, shown at `/institute/objects`.

| id | object | class | interaction on the registry |
|---|---|---|---|
| 001 | Chair | recurrent | link to the room; label appears on the chair |
| 002 | Television | exclusive | link; only one copy across tabs |
| 009 | Telephone | recurrent | link |
| 018 | Cup | anomalous | a scale that reads negative mass |
| 024 | Key | anticipatory | opens nothing until the sixth door has been seen |
| 037 | Stone | persistent | each lift adds weight, remembered locally |
| 041 | Photograph | exclusive | move it between the archive and the room wall (also across tabs) |
| 044 | Cord | recurrent | measures the length of the path walked this session |
| 052 | Clock | anomalous | shows only the time the site spent unseen |
| 067 | Guitar pick | recurrent | plays the notes of the places visited this session |
| 071 | Index card | anomalous | turn it over; eventually both sides are the back |
| 083 | Window | recurrent | link |
| 090 | Dot | recurrent | link |

To add an object: append an entry with a new, never-reused id, a `class`, where it has been found, and optionally a `kind` for an interaction implemented in `world/src/scenes/institute.ts`.
