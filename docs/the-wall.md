# The Wall (evaluated, not built)

The brief asked whether a genuinely shared, persistent artifact is feasible: something every visitor could leave a small mark on.

## Decision

Not implemented. The site is static and served by GitHub Pages. A shared wall needs a writable backend, and every free option considered either needs an account and API keys in the browser, or invites abuse without moderation. A wall kept in `localStorage` would be a private wall pretending to be shared, which the brief rules out.

## What it would need

- A small endpoint (for example a Cloudflare Worker with a Durable Object, or D1) on the existing Cloudflare account. The free tier is likely enough, but nothing paid is used without approval.
- No accounts, names or free text. A visitor may only choose one of a fixed set of marks (a position on a grid and one of four tones), so nothing offensive can be written.
- Rate limiting per IP hash (salted, rotated daily, never stored raw) and a global cap per hour.
- A read-only cached snapshot served to everyone; writes go through the Worker.
- A kill switch, and a moderation script that can roll the wall back to a previous day.
- A strict CSP `connect-src` entry for the one endpoint, and a privacy note.

Until then the idea lives in the Department of Unfinished Things as "the library written by its readers".
