/** What happens when scrolling ends: saved position, snap event and announcement. */
import type { WarScrollAreaScrollState } from '../scroll-area-types.js';
import type { ScrollAreaHost } from '../scroll-area-host.js';

/** Runs the parts `persist-key`, `snap` and `announce-boundaries` ask for. */
export function handleScrollSettled(host: ScrollAreaHost, state: WarScrollAreaScrollState): void {
  if (host.persistKey)
    host.storage?.setItem(
      `war-scroll-area:${host.persistKey}`,
      JSON.stringify({ top: state.top, left: state.left }),
    );
  if (host.snap !== 'none') {
    const horizontal = host.orientation === 'horizontal';
    const box = host.viewport!.getBoundingClientRect();
    const distances = host.items().map((item) => {
      const rect = item.getBoundingClientRect();
      return Math.abs(horizontal ? rect.left - box.left : rect.top - box.top);
    });
    const index = distances.indexOf(Math.min(...distances));
    if (index !== host.snapped) {
      host.snapped = index;
      host.emit('snap-change', { index });
    }
  }
  if (host.announceBoundaries && !state.atTop && !state.atBottom) {
    const items = host.itemSelector ? host.items() : [];
    host.announce(
      items.length
        ? host.text.position
            .replace(
              '{item}',
              host.formatNumber(
                Math.round(state.progressY * (items.length - 1)) + 1,
              ),
            )
            .replace('{count}', host.formatNumber(items.length))
        : host.text.progress.replace(
            '{percent}',
            host.formatNumber(state.progressY, { style: 'percent' }),
          ),
    );
  }
}
