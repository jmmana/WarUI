import { devWarn } from '../../base/dev-warn.js';
import type { WarScrollArea } from './war-scroll-area.js';

/** Development warnings about a badly configured scroll area. */
export function diagnose(host: WarScrollArea): void {
  const state = host.getScrollState();
  if (host.hasOverflow && !host.label && !host.labelledby)
    devWarn(
      'war-scroll-area',
      'a focusable scroll region needs `label` or `labelledby`.',
    );
  const sized =
    host.height !== undefined ||
    host.maxHeight !== undefined ||
    host.fill ||
    host.style.height ||
    host.style.blockSize;
  if (
    !sized &&
    host.orientation === 'vertical' &&
    !state.overflowY &&
    host.getMetrics().clientHeight > 2000
  )
    devWarn(
      'war-scroll-area',
      'no height limit: set `height`, `maxHeight` or `fill`, or it never scrolls.',
    );
  if (!['vertical', 'horizontal', 'both'].includes(host.orientation))
    devWarn('war-scroll-area', `invalid orientation "${host.orientation}".`);
}
