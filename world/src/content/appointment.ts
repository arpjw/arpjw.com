/**
 * The Appointment. December 5, 2046.
 *
 * COMMITMENT is an optional SHA-256 hex digest of something the author may
 * write later and reveal on or after the date. Only the digest is published;
 * the text itself is never shipped. A digest proves that a text existed
 * unchanged; it does not store, hide or schedule anything. To set one:
 *   node scripts/commit.mjs path/to/private-file.txt
 * then paste the digest here.
 */
export const APPOINTMENT = new Date('2046-12-05T00:00:00');
export const COMMITMENT: string | null = null;
