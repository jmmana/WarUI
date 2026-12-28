/** Reports a change between both panes, the table and the timeline. */
import type { ReactiveController } from 'lit';
import type { WarGanttPaneMode } from './gantt-a11y-types.js';
import { handleAnnounce } from './gantt-announce.js';
import { GanttFormat } from './gantt-format.js';
import { applyScrollTop, getScroller } from './gantt-scroll.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const SAID = {
  split: 'PaneSplit',
  grid: 'PaneGrid',
  timeline: 'PaneTimeline',
} as const;

/** The mode `paneMode` or `view` asks for; narrow layouts do not count. */
export function getPaneMode(host: WarGanttChart): WarGanttPaneMode {
  const asked = host.layout?.paneMode;
  if (asked) return asked;
  if (host.view === 'table') return 'grid';
  return host.view === 'timeline' ? 'timeline' : 'split';
}

/** Says and tells a new pane mode, and keeps the rows where they were. */
export function createPaneModeController(
  host: WarGanttChart,
): ReactiveController {
  let shown: WarGanttPaneMode | undefined;
  let top = 0;
  return {
    hostUpdate: () => {
      top = getScroller(host)?.scrollTop ?? top;
    },
    hostUpdated: () => {
      const mode = getPaneMode(host);
      const before = shown;
      shown = mode;
      if (before === undefined || before === mode) return;
      applyScrollTop(host, top);
      const fmt = new GanttFormat(host.languageTag);
      handleAnnounce(host, fmt.text(SAID[mode]));
      host.onPaneModeChange?.({ mode });
      host.emitEvent('pane-mode-change', { mode });
    },
  };
}
