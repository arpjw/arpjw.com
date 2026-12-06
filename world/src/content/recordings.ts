/**
 * Channel 01 — Frequency. Original recordings can be added here later:
 * put the file in world/public/assets/audio/, add an entry, and record its
 * provenance in docs/asset-manifest.md. With no entries, the channel plays
 * a generative piece synthesised in the browser.
 */
export interface Recording {
  id: string;
  title: string;
  src: string;
  transcript?: string;
  credit: string;
}

export const recordings: Recording[] = [];
