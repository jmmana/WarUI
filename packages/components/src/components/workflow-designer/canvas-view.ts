/**
 * Draws the flow with a read-only war-diagram: it lays out, routes, zooms and
 * selects; the step cards and connection buttons are HTML over it.
 */
import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { WorkflowStep } from '@warlockcode/warui-core/workflow-designer/types';
import '../diagram/war-diagram.js';
import { renderLink, renderMissing } from './canvas-links.js';
import { createCanvasModel } from './canvas-model.js';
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
import { applyEdgeLayer, applyGrid } from './grid-view.js';
import type { Canvas } from './canvas-focus.js';
import { getSelectableIds, getLocked } from './lock.js';
import { getOutside } from './resize-geometry.js';
import { renderResizers } from './resize-view.js';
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
  // A click on a step that cannot be selected is a click on the canvas.
  const chosen = getSelectableIds(host.flow, host.options, current);
  const isModified =
    source !== 'keyboard' && (keys.shiftKey || keys.ctrlKey || keys.metaKey);
  // The diagram has already changed its own copy: draw ours over it.
  host.requestUpdate();
  if (isModified) {
    const clicked = [...added, ...removed];
    // A modified click on the empty canvas keeps the selection.
    if (!current.length && removed.length > 1) return;
    void host.getSelector().then((s) => s?.handleModified(clicked, keys));
  } else if (chosen.length === 1) host.pick(chosen[0]!);
  else if (chosen.length) host.choose(chosen);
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

/** The padlock of a locked step; its name already says it is locked. */
function renderLockBadge() {
  return html`<svg class="lock" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" />
  </svg>`;
}

/** Why a card refuses a drag, or that it left its container. */
function getCardTitle(
  host: WarWorkflowDesigner,
  step: WorkflowStep,
  t: Translate,
  isHeld: boolean,
  isOutside: boolean,
) {
  if (!isHeld && !isOutside) return nothing;
  const name = getStepName(step, host.types, t);
  return t(isHeld ? 'workflowLocked' : 'workflowOutside', { name });
}

function renderCard(
  host: WarWorkflowDesigner,
  step: WorkflowStep,
  t: Translate,
  outside: readonly string[],
) {
  const type = host.types.get(step.type);
  const selected = host.selectedIds.includes(step.id);
  const isHeld = getLocked(host.flow).has(step.id);
  const isOutside = outside.includes(step.id);
  return html`<div
    slot=${`node:${step.id}`}
    class=${`card${selected ? ' selected' : ''}`}
    part="step"
    data-place=${step.id}
    data-status=${host.runStatus?.[step.id] ?? nothing}
    data-kind=${type?.kind ?? 'action'}
    ?data-locked=${isHeld}
    ?data-noselect=${isHeld && host.options.lockMode === 'no-select'}
    ?data-outside=${isOutside}
    title=${getCardTitle(host, step, t, isHeld, isOutside)}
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
    ${isHeld && host.options.showLockBadge !== false ? renderLockBadge() : nothing}
    ${renderBadge(host, step.id, t)} ${renderHandles(host, step, t)}
    ${renderResizers(host, step)}
  </div>`;
}

/** The level of zoom and the grid follow the view. */
function handleViewport(
  host: WarWorkflowDesigner,
  event: CustomEvent<{ viewport: { zoom: number } }>,
): void {
  handleZoomLevel(host, event);
  const canvas = event.currentTarget as Canvas;
  canvas.style.setProperty('--_zoom', String(event.detail.viewport.zoom));
  applyGrid(host);
  applyEdgeLayer(host);
}

/** The cards, the stand-ins and the connection buttons over the diagram. */
function renderSlots(
  host: WarWorkflowDesigner,
  { model, branches }: ReturnType<typeof createCanvasModel>,
  t: Translate,
) {
  const links = host.flow.connections.filter((c) => branches.has(c.id));
  const rects = new Map(model.nodes.map((node) => [node.id, node]));
  const outside = getOutside(host.flow.steps, rects);
  return [
    repeat(
      host.flow.steps.filter((step) => model.getNode(step.id)),
      (step) => step.id,
      (step) => renderCard(host, step, t, outside),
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
  void host.updateComplete.then(async () => {
    applyGrid(host);
    await host.renderRoot.querySelector<Canvas>('war-diagram')?.updateComplete;
    applyEdgeLayer(host);
  });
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
      @war-viewport-change=${(event: CustomEvent) => handleViewport(host, event as never)}
      @focusin=${(event: FocusEvent) => handleCardFocus(host, event)}
      @focusout=${(event: FocusEvent) => handleCardFocus(host, event)}
      @war-read-only-change=${stop}
      @war-node-select=${stop}
      @war-connector-click=${stop}
    >
      ${renderSlots(host, built, t)}
    </war-diagram>`;
}
