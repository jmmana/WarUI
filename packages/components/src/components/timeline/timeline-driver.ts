/** Test driver for WarTimeline: sets data, interacts and reads state by public API. */
import type { WarTimeline } from './war-timeline.js';
import type { WarTimelineEvent } from './timeline-core.js';

export function createTimelineDriver(timeline: WarTimeline) {
  const settle = async () => {
    await timeline.updateComplete;
    return timeline.diagnostics();
  };
  return {
    async setData(events: readonly WarTimelineEvent[]) {
      timeline.events = [...events];
      return settle();
    },
    async select(id: string, toggle = false) {
      timeline.select(id, { toggle });
      return settle();
    },
    async next() {
      timeline.next();
      return settle();
    },
    async previous() {
      timeline.previous();
      return settle();
    },
    async undo() {
      timeline.undo();
      return settle();
    },
    /** Titles of rendered events, read from accessible text rather than markup. */
    titles(): string[] {
      return [
        ...(timeline.shadowRoot?.querySelectorAll('[part~="item"]') ?? []),
      ].map((node) => node.textContent?.trim() ?? '');
    },
    describe: () => timeline.describe(),
    diagnostics: settle,
  };
}
