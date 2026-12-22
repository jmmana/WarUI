import type { WarTimelineItem } from '../timeline-core.js';
import type { TimelineHost } from '../timeline-host.js';
import { renderScaledList } from '../timeline-render-scaled.js';

/** The events positioned on a time scale, for `spacing="proportional"`. */
export function render(
  host: TimelineHost,
  items: WarTimelineItem[],
  range: [number, number],
  flag: (item: WarTimelineItem) => string[],
) {
  return renderScaledList(host, items, range, flag);
}
