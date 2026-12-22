/** Readable word colours and contrast ratios; loaded when contrast is asked for. */
import { parseCssColor } from '../word-contrast.js';
import { getReadableContrast } from '../word-contrast-adjust.js';

/** A literal colour moved until it reads on the background; variables are left as they are. */
export function getReadableColor(
  color: string,
  background: string,
  minimum: number,
): string {
  const foreground = parseCssColor(color);
  const behind = parseCssColor(background);
  return foreground && behind
    ? getReadableContrast(foreground, behind, minimum)
    : color;
}
