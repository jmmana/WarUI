/**
 * Draws the flow with a read-only war-diagram: it lays out, routes, zooms and
 * selects; the step cards and connection buttons are HTML over it.
 */
import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type {
  WorkflowConnection,
  WorkflowStep,
} from '@warlockcode/warui-core/workflow-designer/types';
import '../diagram/war-diagram.js';
import { createCanvasModel, getMissingId } from './canvas-model.js';
import { renderBadge, renderStatus } from './outline-view.js';
import {
  getPortName,
  getStepName,
  getTypeName,
  type Translate,
} from './texts.js';
import { renderStepIcon } from './step-icons.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';
import { getConnectionOutput } from '@warlockcode/warui-core/workflow-designer/read';
import { renderFeature } from '../../base/features.js';
import { hasLabelTrigger } from './label-triggers.js';
import { handleZoomLevel, renderZoom } from './zoom-view.js';
import { applyGrid } from './grid-view.js';
import { getStepOutputs } from '@warlockcode/warui-core/workflow-designer/step-types';

/** Takes the selection of the diagram over, and keeps its events inside. */
function handleSelection(
  host: WarWorkflowDesigner,
  event: CustomEvent<{
    added: string[];
    removed: string[];
    current: string[];
    source: string;
  }>,
): void {
  event.stopPropagation();
  const { added, removed, current, source } = event.detail;
  const { keys } = host.ui;
  const isModified =
    source !== 'keyboard' && (keys.shiftKey || keys.ctrlKey || keys.metaKey);
  // The diagram has already changed its own copy: draw ours over it.
  host.requestUpdate();
  if (isModified) {
    const clicked = [...added, ...removed];
    // A modified click on the empty canvas keeps the selection.
    if (!current.length && removed.length > 1) return;
    void host.getSelector().then((s) => s?.handleModified(clicked, keys));
  } else if (current.length === 1) host.pick(current[0]!);
  else if (current.length) host.choose(current);
  else if (host.options.clearOnCanvasClick !== false) host.choose([]);
}

/** Starts a connection from a way out: drag to a step, or click it and then a step. */
function handleConnectionStart(
  host: WarWorkflowDesigner,
  id: string,
  event: PointerEvent,
): void {
  event.preventDefault();
  event.stopPropagation();
  const handle = event.target as HTMLElement;
  if (handle.hasPointerCapture?.(event.pointerId))
    handle.releasePointerCapture(event.pointerId);
  host.ui.connectingFrom = id;
}

/** One handle for each way out of a step; a way out that leads nowhere is always shown. */
function renderHandles(
  host: WarWorkflowDesigner,
  step: WorkflowStep,
  t: Translate,
) {
  const ports = getStepOutputs(step, host.types.get(step.type));
  if (host.isLocked || !ports.length) return nothing;
  const used = new Set(
    host.flow.connections
      .filter((c) => c.from === step.id)
      .map((c) => getConnectionOutput(host.flow, host.types, c)),
  );
  return html`<span class="handles" aria-hidden="true">
    ${ports.map((port) => {
      const label = ports.length > 1 ? getPortName(port, t) : '';
      // A way out that is already connected has its name on the connection.
      const name = used.has(port.id) ? '' : label;
      return html`<button
        type="button"
        tabindex="-1"
        class=${`handle${name ? ' named' : ''}${used.has(port.id) ? '' : ' open'}`}
        data-output=${port.id}
        title=${label || t('workflowNextStep')}
        @pointerdown=${(event: PointerEvent) => handleConnectionStart(host, step.id, event)}
      >
        ${name}
      </button>`;
    })}
  </span>`;
}

/** Marks the card of the node that has the keyboard focus, so its handles show. */
function handleCardFocus(host: WarWorkflowDesigner, event: FocusEvent): void {
  const node =
    event.type === 'focusin'
      ? (event.composedPath()[0] as SVGElement).dataset?.nodeId
      : undefined;
  for (const card of host.renderRoot.querySelectorAll<HTMLElement>('.card'))
    card.toggleAttribute('data-focused', card.dataset.place === node);
}

/** How many steps a collapsed one hides. */
function renderContents(
  host: WarWorkflowDesigner,
  step: WorkflowStep,
  t: Translate,
) {
  if (!step.collapsed) return nothing;
  const count = host.flow.steps.filter((item) => item.parent === step.id);
  return count.length
    ? ` · ${t('workflowContains', { count: count.length })}`
    : nothing;
}

function renderCard(
  host: WarWorkflowDesigner,
  step: WorkflowStep,
  t: Translate,
) {
  const type = host.types.get(step.type);
  const selected = host.selectedIds.includes(step.id);
  return html`<div
    slot=${`node:${step.id}`}
    class=${`card${selected ? ' selected' : ''}`}
    part="step"
    data-place=${step.id}
    data-status=${host.runStatus?.[step.id] ?? nothing}
    data-kind=${type?.kind ?? 'action'}
    @click=${(event: MouseEvent) => host.activate(step.id, event)}
    @dblclick=${() => hasLabelTrigger(host, 'dblclick') && void host.startLabelEdit(step.id)}
  >
    <span class="icon" aria-hidden="true">${renderStepIcon(type)}</span>
    <span class="text">
      ${
        host.ui.editing === step.id && host.hasFeature('labels')
          ? renderFeature(host, 'labels', [step, t])
          : html`<bdi class="name">${getStepName(step, host.types, t)}</bdi>`
      }
      <span class="type"
        >${host.runStatus?.[step.id] ? renderStatus(host, step.id, t) : getTypeName(type, t)}${renderContents(host, step, t)}</span
      >
    </span>
    ${renderBadge(host, step.id, t)} ${renderHandles(host, step, t)}
  </div>`;
}

/** The branch name of a connection and the button that inserts a step on it. */
function renderLink(
  host: WarWorkflowDesigner,
  link: WorkflowConnection,
  branch: string,
  t: Translate,
) {
  const name = (id: string | null) => {
    const step = host.flow.steps.find((item) => item.id === id);
    return step ? getStepName(step, host.types, t) : t('workflowMissingStep');
  };
  const insert = () => {
    host.choose([link.id]);
    void host.updateComplete.then(() =>
      host.shadowRoot
        ?.querySelector<HTMLInputElement>('.palette input')
        ?.focus(),
    );
  };
  return html`<div slot=${`edge:${link.id}`} class="link" data-edge=${link.id}>
    ${branch ? html`<bdi class="branch-name">${branch}</bdi>` : nothing}
    ${
      host.isLocked || link.from === null || link.to === null
        ? nothing
        : html`<button
            type="button"
            class="insert"
            tabindex=${host.options.keyboardNavigation === false ? 0 : -1}
            aria-pressed=${host.ui.selectedConnections.includes(link.id)}
            aria-label=${t('workflowInsert', { from: name(link.from), to: name(link.to) })}
            @click=${insert}
          >
            +
          </button>`
    }
  </div>`;
}

/** The dashed stand-in for the deleted end of a connection. */
function renderMissing(
  host: WarWorkflowDesigner,
  link: WorkflowConnection,
  t: Translate,
) {
  const id = getMissingId(link.id);
  const other = link.from ?? link.to;
  const step = host.flow.steps.find((item) => item.id === other);
  const name = step ? getStepName(step, host.types, t) : String(other);
  return html`<div
    slot=${`node:${id}`}
    class="card missing"
    data-place=${id}
    role="img"
    aria-label=${t(link.to === null ? 'workflowMissingTarget' : 'workflowMissingSource', { name })}
  >
    <span class="name">${t('workflowMissingStep')}</span>
  </div>`;
}

/** The level of zoom and the grid follow the view. */
function handleViewport(host: WarWorkflowDesigner, event: CustomEvent): void {
  handleZoomLevel(host, event as never);
  applyGrid(host);
}

/** The cards, the stand-ins and the connection buttons over the diagram. */
function renderSlots(
  host: WarWorkflowDesigner,
  { model, branches }: ReturnType<typeof createCanvasModel>,
  t: Translate,
) {
  const links = host.flow.connections.filter((c) => branches.has(c.id));
  return [
    repeat(
      host.flow.steps.filter((step) => model.getNode(step.id)),
      (step) => step.id,
      (step) => renderCard(host, step, t),
    ),
    repeat(
      links.filter((c) => c.from === null || c.to === null),
      (c) => c.id,
      (c) => renderMissing(host, c, t),
    ),
    repeat(
      links,
      (c) => c.id,
      (c) => renderLink(host, c, branches.get(c.id)!, t),
    ),
  ];
}

/** Renders the diagram with its cards and connection buttons. */
export function renderCanvas(host: WarWorkflowDesigner, t: Translate) {
  const built = createCanvasModel(host, t);
  const { model } = built;
  const selected = host.selectedIds.filter((id) => model.getNode(id));
  const stop = (event: Event) => event.stopPropagation();
  if (host.options.gridVisible)
    void host.updateComplete.then(() => applyGrid(host));
  return html`${renderZoom(host, t)}<war-diagram
      html-overlay
      fit-on-load
      data-flow=${host.orientation}
      ?minimap=${!host.ui.isNarrow}
      a11y
      toolbar="none"
      class=${host.options.gridVisible ? 'grid' : ''}
      .adaptiveGrid=${host.options.gridVisible === undefined}
      .background=${host.options.gridVisible === false ? 'plain' : 'grid'}
      aria-readonly=${host.isLocked ? 'true' : 'false'}
      selection-mode=${host.options.multiSelect === false ? 'single' : 'multiple'}
      exportparts="surface"
      .readOnly=${true}
      .showScrollbars=${false}
      .model=${model}
      .selectedIds=${selected}
      .selectedConnectorIds=${[...host.ui.selectedConnections]}
      @pointerdown=${(event: PointerEvent) => (host.ui.keys = event)}
      label=${host.label || t('workflowLabel')}
      @war-selection-change=${(event: CustomEvent) => handleSelection(host, event as never)}
      @war-viewport-change=${(event: CustomEvent) => handleViewport(host, event)}
      @focusin=${(event: FocusEvent) => handleCardFocus(host, event)}
      @focusout=${(event: FocusEvent) => handleCardFocus(host, event)}
      @war-read-only-change=${stop}
      @war-node-select=${stop}
      @war-connector-click=${stop}
    >
      ${renderSlots(host, built, t)}
    </war-diagram>`;
}
