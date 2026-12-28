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
export const getPaneMode = (host: WarGanttChart) =>
  getChosenMode(host, host.paneChoice);

/** The mode there is with `choice` over what the app asks for. */
export function getChosenMode(
  host: WarGanttChart,
  choice: WarGanttPaneMode | undefined,
): WarGanttPaneMode {
  const asked = choice ?? host.layout?.paneMode;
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
  let said: { mode: WarGanttPaneMode | undefined } | undefined;
  return {
    hostUpdate: () => {
      // A new `layout.paneMode` from the app wins over a kept choice.
      const mode = host.layout?.paneMode;
      if (said && said.mode !== mode) host.paneChoice = undefined;
      said = { mode };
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
