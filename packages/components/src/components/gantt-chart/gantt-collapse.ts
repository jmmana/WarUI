/** Closing one pane to zero width and opening it again. */
import { html, nothing } from 'lit';
import type { ReactiveController } from 'lit';
import type { WarGanttPane } from './gantt-a11y-types.js';
import type { GanttView } from './gantt-view.js';
import type { WarGanttChart } from './war-gantt-chart.js';

interface State {
  /** The closed pane; `''` when both are open. */
  pane: WarGanttPane | '';
  /** What `layout.collapsedPane` said last. */
  asked: WarGanttPane | '';
}

const states = new WeakMap<WarGanttChart, State>();

/** The pane that is closed, following `layout.collapsedPane` when it changes. */
export function getCollapsed(host: WarGanttChart): WarGanttPane | '' {
  const asked = host.layout?.collapsedPane ?? '';
  let state = states.get(host);
  if (!state) states.set(host, (state = { pane: asked, asked }));
  else if (state.asked !== asked) state.pane = state.asked = asked;
  return host.shownView === 'split' ? state.pane : '';
}

/** Tells a closing or an opening; false when a listener cancels it. */
function emitPane(
  host: WarGanttChart,
  isClosing: boolean,
  pane: WarGanttPane,
): boolean {
  const detail = { pane };
  const step = isClosing ? 'collapse' : 'expand';
  if (!host.emitEvent(`pane-${step}`, detail, true)) return false;
  host[isClosing ? 'onPaneCollapse' : 'onPaneExpand']?.(detail);
  return true;
}

/** Opens the closed pane, if there is one. */
export function applyExpand(host: WarGanttChart): boolean {
  const pane = getCollapsed(host);
  if (!pane || !emitPane(host, false, pane)) return false;
  states.get(host)!.pane = '';
  host.requestUpdate();
  return true;
}

/** Closes a pane; the other one opens, so one is always in view. */
export function applyCollapse(
  host: WarGanttChart,
  pane: WarGanttPane,
): boolean {
  const closed = getCollapsed(host);
  if (host.shownView !== 'split' || closed === pane) return false;
  if (closed && !applyExpand(host)) return false;
  if (!emitPane(host, true, pane)) return false;
  states.get(host)!.pane = pane;
  host.requestUpdate();
  return true;
}

/** Closes `pane`, or opens it when it is the closed one. */
export function applyPaneToggle(host: WarGanttChart, pane: WarGanttPane): void {
  if (getCollapsed(host) === pane) applyExpand(host);
  else applyCollapse(host, pane);
}

const BUTTONS = [
  ['grid', 'CollapseGrid'],
  ['timeline', 'CollapseTimeline'],
] as const;

/** The two buttons at the splitter, beside it so their roles are kept. */
export function renderToggles(host: WarGanttChart, view: GanttView) {
  if (!host.layout?.collapsible) return nothing;
  const closed = getCollapsed(host);
  return html`<div class="toggles">
    ${BUTTONS.map(
      ([pane, label]) =>
        html`<button
          type="button"
          class="toggle-${pane}"
          aria-label=${view.fmt.text(label)}
          aria-expanded=${String(closed !== pane)}
          aria-controls=${pane}
          @click=${() => applyPaneToggle(host, pane)}
        ></button>`,
    )}
  </div>`;
}

/** Keeps the closed pane out of reach of keys and screen readers. */
export function createCollapseController(
  host: WarGanttChart,
): ReactiveController {
  return {
    hostUpdated: () => {
      const closed = getCollapsed(host);
      for (const pane of ['grid', 'timeline'] as const)
        host.renderRoot
          .querySelector(`.${pane}-pane`)
          ?.toggleAttribute('inert', closed === pane);
    },
  };
}
