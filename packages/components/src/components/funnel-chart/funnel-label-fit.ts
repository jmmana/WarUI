/** Framework-free fitting of a stage label into its width. */

export type FunnelOverflow = 'shrink' | 'truncate' | 'outside' | 'tooltip';

export interface FittedLabel {
  text: string;
  /** Font scale; 1 is the normal size. */
  scale: number;
  /** The label moved outside the stage, joined by a leader line. */
  outside: boolean;
  /** The label is not drawn; the full text stays in the tooltip. */
  hidden: boolean;
  /** The strategy that made it fit, or '' when it already fitted. */
  by: FunnelOverflow | '';
}

const AVERAGE = 0.6;

/**
 * Fits a label into `available` pixels by trying the strategies in order.
 * Text width is estimated from the font size, so it is pure and testable.
 */
export function formatFittedLabel(
  text: string,
  available: number,
  strategies: readonly FunnelOverflow[],
  fontSize = 12,
  minScale = 0.65,
): FittedLabel {
  const width = (chars: number, scale = 1) =>
    chars * fontSize * AVERAGE * scale;
  const plain: FittedLabel = {
    text,
    scale: 1,
    outside: false,
    hidden: false,
    by: '',
  };
  if (width(text.length) <= available) return plain;
  for (const strategy of strategies) {
    if (strategy === 'shrink') {
      const scale = available / width(text.length);
      if (scale >= minScale) return { ...plain, scale, by: 'shrink' };
    } else if (strategy === 'truncate') {
      const chars = Math.floor(available / width(1));
      if (chars >= 3)
        return {
          ...plain,
          text: `${text.slice(0, chars - 1)}…`,
          by: 'truncate',
        };
    } else if (strategy === 'outside')
      return { ...plain, outside: true, by: 'outside' };
    else return { ...plain, hidden: true, by: 'tooltip' };
  }
  return plain;
}

export { formatFittedLabel as fitLabel };
