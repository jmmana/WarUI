/** Small helpers for the visual feedback of WarCopyButton (preview, toast). */

export const TOAST_POSITIONS = [
  'top-start',
  'top',
  'top-end',
  'bottom-start',
  'bottom',
  'bottom-end',
] as const;
export type WarCopyToastPosition = (typeof TOAST_POSITIONS)[number];

const MASK = '•'.repeat(8);

/**
 * One-line preview of copied text: whitespace collapsed, cut by code points
 * (never in the middle of an emoji) and closed with an ellipsis. A mask hides
 * the content and its length. `limit` <= 0 or non-finite means no preview.
 */
export function previewText(
  text: string,
  limit: number,
  mask: boolean,
): string {
  if (!Number.isFinite(limit) || limit <= 0) return '';
  const flat = text.replace(/\s+/g, ' ').trim();
  if (!flat) return '';
  if (mask) return MASK;
  const chars = Array.from(flat);
  const max = Math.min(Math.floor(limit), 500);
  return chars.length > max ? `${chars.slice(0, max).join('')}…` : flat;
}
