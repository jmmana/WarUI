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

const isPane = (name: unknown): name is WarGanttPane =>
  name === 'grid' || name === 'timeline';

/** The pane that is closed, following `layout.collapsedPane` when it changes. */
export function getCollapsed(host: WarGanttChart): WarGanttPane | '' {
  const option = host.layout?.collapsedPane;
  const asked = isPane(option) ? option : '';
  let state = states.get(host);
  if (!state) states.set(host, (state = { pane: asked, asked }));
  else if (state.asked !== asked) state.pane = state.asked = asked;
  return host.shownView === 'split' ? state.pane : '';
}

/** Asks the listeners; false when one cancels. */
const emitPaneStep = (host: WarGanttChart, step: string, pane: WarGanttPane) =>
  host.emitEvent(`pane-${step}`, { pane }, true);

/** Keeps the closed pane, once everyone asked has agreed. */
function applyClosed(host: WarGanttChart, pane: WarGanttPane | ''): void {
  states.get(host)!.pane = pane;
  host.requestUpdate();
}

/** Opens the closed pane, if there is one. */
export function applyExpand(host: WarGanttChart): boolean {
  const pane = getCollapsed(host);
  if (!pane || !emitPaneStep(host, 'expand', pane)) return false;
  applyClosed(host, '');
  host.onPaneExpand?.({ pane });
  return true;
}

/** Closes a pane; the other one opens, so one is always in view. */
export function applyCollapse(
  host: WarGanttChart,
  pane: WarGanttPane,
): boolean {
  const closed = getCollapsed(host);
  if (host.shownView !== 'split' || !isPane(pane) || closed === pane)
    return false;
  // Both are asked before anything changes: a cancel leaves all as it was.
  if (!emitPaneStep(host, 'collapse', pane)) return false;
  if (closed && !emitPaneStep(host, 'expand', closed)) return false;
  applyClosed(host, pane);
  if (closed) host.onPaneExpand?.({ pane: closed });
  host.onPaneCollapse?.({ pane });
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
      for (const name of ['grid', 'timeline'] as const) {
        const pane = host.renderRoot.querySelector(`.${name}-pane`);
        // `inert` would drop the focus of a pane: the splitter takes it.
        if (closed === name && pane?.contains(host.shadowRoot!.activeElement))
          host.renderRoot.querySelector<HTMLElement>('.splitter')?.focus();
        pane?.toggleAttribute('inert', closed === name);
      }
    },
  };
}
