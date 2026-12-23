/** The flow as an ordered list: the first paint, the screen reader view and the narrow view. */
import { getHiddenSteps } from '@warlockcode/warui-core/workflow-designer/read';
import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import {
  getWorkflowOutline,
  type WorkflowOutlineItem,
} from '@warlockcode/warui-core/workflow-designer/outline';
import {
  getBranchName,
  getStepName,
  getTypeName,
  type Translate,
} from './texts.js';
import { renderFeature } from '../../base/features.js';
import { hasLabelTrigger } from './label-triggers.js';
import { renderStepIcon } from './step-icons.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

/** The run status of a step as a word, so it does not depend on colour. */
export function renderStatus(
  host: WarWorkflowDesigner,
  id: string,
  t: Translate,
) {
  const status = host.runStatus?.[id];
  return status
    ? html`<span class="status" part="status" data-status=${status}
        >${t(`workflowStatus_${status}`)}</span
      >`
    : nothing;
}

/** The number of problems of a step, when it has any. */
export function renderBadge(
  host: WarWorkflowDesigner,
  id: string,
  t: Translate,
) {
  const count = host.ui.problems.filter(
    (problem) => problem.stepId === id,
  ).length;
  return count
    ? html`<span class="badge"
        ><span aria-hidden="true">! ${count}</span
        ><span class="sr-only"
          >${t('workflowProblemCount', { count })}</span
        ></span
      >`
    : nothing;
}

/** Moves the focus between the steps with the arrow, Home and End keys. */
function handleOutlineKey(event: KeyboardEvent): void {
  const list = (
    event.currentTarget as HTMLElement
  ).querySelectorAll<HTMLButtonElement>('.outline-step');
  const buttons = [...list];
  const at = buttons.indexOf(event.target as HTMLButtonElement);
  const to = {
    ArrowUp: at - 1,
    ArrowDown: at + 1,
    Home: 0,
    End: buttons.length - 1,
  }[event.key];
  if (at < 0 || to === undefined || !buttons[to]) return;
  event.preventDefault();
  for (const button of buttons)
    button.tabIndex = button === buttons[to] ? 0 : -1;
  buttons[to].focus();
}

/** Where a step leads, one line for each connection. */
function renderLinks(
  host: WarWorkflowDesigner,
  { step, links }: WorkflowOutlineItem,
  t: Translate,
) {
  if (!links.length) return nothing;
  return html`<ul class="links">
    ${links.map((link) => {
      const target = host.flow.steps.find((other) => other.id === link.to);
      return html`<li>
        ${getBranchName(step, host.types, link.output, t) || t('workflowNext')}:
        ${
          target
            ? html`${link.number}.
                <bdi>${getStepName(target, host.types, t)}</bdi>`
            : t('workflowMissingStep')
        }
      </li>`;
    })}
  </ul>`;
}

/** The button of one step. */
function renderStepButton(
  host: WarWorkflowDesigner,
  { step, number }: WorkflowOutlineItem,
  tabStop: string,
  t: Translate,
) {
  const type = host.types.get(step.type);
  const selected = host.selectedIds.includes(step.id);
  return html`<button
    type="button"
    class="outline-step"
    part="step"
    data-step=${step.id}
    data-status=${host.runStatus?.[step.id] ?? nothing}
    tabindex=${step.id === tabStop ? 0 : -1}
    aria-current=${selected ? 'true' : nothing}
    @click=${(event: MouseEvent) => host.activate(step.id, event)}
    @dblclick=${() => hasLabelTrigger(host, 'dblclick') && void host.startLabelEdit(step.id)}
  >
    <span class="icon" aria-hidden="true">${renderStepIcon(type)}</span>
    <span class="name"
      >${number}. <bdi>${getStepName(step, host.types, t)}</bdi></span
    >
    <span class="type">${getTypeName(type, t)}</span>
    ${renderStatus(host, step.id, t)} ${renderBadge(host, step.id, t)}
  </button>`;
}

/** One step with where it leads; its label editor while it is renamed. */
function renderItem(
  host: WarWorkflowDesigner,
  item: WorkflowOutlineItem,
  tabStop: string,
  t: Translate,
) {
  const { step } = item;
  const isEditing = host.ui.editing === step.id && host.hasFeature('labels');
  return html`<li data-place=${step.id}>
    ${
      isEditing
        ? html`<div class="outline-step">
            ${renderFeature(host, 'labels', [step, t])}
          </div>`
        : renderStepButton(host, item, tabStop, t)
    }
    ${renderLinks(host, item, t)}
  </li>`;
}

/** Renders the steps as an ordered list. */
export function renderOutline(host: WarWorkflowDesigner, t: Translate) {
  const hidden = getHiddenSteps(host.flow);
  const outline = getWorkflowOutline(host.flow, host.types).filter(
    ({ step }) => !hidden.has(step.id),
  );
  if (!outline.length) return html`<p class="hint">${t('workflowEmpty')}</p>`;
  const selected = host.selectedIds[0];
  const tabStop = outline.some((item) => item.step.id === selected)
    ? selected!
    : outline[0]!.step.id;
  return html`<ol
    class="outline"
    part="outline"
    aria-label=${t('workflowOutline')}
    @keydown=${handleOutlineKey}
  >
    ${repeat(
      outline,
      (item) => item.step.id,
      (item) => renderItem(host, item, tabStop, t),
    )}
  </ol>`;
}

/** The buttons that show the canvas or the outline. */
export function renderViews(host: WarWorkflowDesigner, t: Translate) {
  return (['canvas', 'outline'] as const).map(
    (view) =>
      html`<button
        type="button"
        aria-pressed=${host.activeView === view}
        @click=${() => (host.view = view)}
      >
        ${t(view === 'canvas' ? 'workflowViewCanvas' : 'workflowViewOutline')}
      </button>`,
  );
}
