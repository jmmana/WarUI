/** The toolbar and the searchable palette of step types. */
import { html, nothing } from 'lit';
import type { WorkflowStepType } from '@warlockcode/warui-core/workflow-designer/types';
import { renderArrangeButtons } from './arrange-keys.js';
import { STEP_DRAG_TYPE } from './designer-events.js';
import { renderViews } from './outline-view.js';
import type { EditingController } from './editing-controller.js';
import { getStepName, getTypeName, type Translate } from './texts.js';
import { renderStepIcon } from './step-icons.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

const searches = new WeakMap<WarWorkflowDesigner, string>();

function renderButton(label: string, disabled: boolean, run: () => void) {
  return html`<button
    type="button"
    ?disabled=${disabled}
    aria-disabled=${disabled ? 'true' : 'false'}
    @click=${run}
  >
    ${label}
  </button>`;
}

function renderToolbar(
  host: WarWorkflowDesigner,
  editing: EditingController,
  t: Translate,
) {
  const nothingSelected =
    !host.selectedIds.length && !host.ui.selectedConnection;
  return html`<div
    class="toolbar"
    part="toolbar"
    role="group"
    aria-label=${t('workflowToolbar')}
  >
    ${
      host.isLocked
        ? nothing
        : [
            renderButton(t('workflowUndo'), !editing.canUndo, () =>
              editing.undo(),
            ),
            renderButton(t('workflowRedo'), !editing.canRedo, () =>
              editing.redo(),
            ),
            renderButton(t('workflowCopy'), !host.selectedIds.length, () =>
              editing.copy(),
            ),
            renderButton(
              t('workflowCutButton'),
              !host.selectedIds.length,
              () => void editing.cut(),
            ),
            renderButton(t('workflowPaste'), !editing.clipboard, () =>
              editing.paste(),
            ),
            renderButton(
              t('workflowDelete'),
              nothingSelected,
              () => void editing.removeSelection(),
            ),
            renderSelectionButtons(host, t),
            renderArrangeButtons(host, editing, t),
          ]
    }
    <span class="spacer"></span>
    ${renderViews(host, t)}
    <slot name="toolbar"></slot>
  </div>`;
}

/** Select all, invert and clear, with their keys for screen readers. */
function renderSelectionButtons(host: WarWorkflowDesigner, t: Translate) {
  if (host.options.multiSelect === false) return nothing;
  const commands = [
    ['workflowSelectAll', 'Control+A Meta+A', () => host.selectAll()],
    ['workflowInvertSelection', nothing, () => host.invertSelection()],
    ['workflowClearSelection', 'Escape', () => host.clearSelection()],
  ] as const;
  return commands.map(
    ([key, shortcut, run]) =>
      html`<button
        type="button"
        aria-keyshortcuts=${shortcut}
        @click=${() => void run()}
      >
        ${t(key)}
      </button>`,
  );
}

/** The types that match the search, grouped by category. */
function getGroupedTypes(
  host: WarWorkflowDesigner,
  t: Translate,
): Map<string, WorkflowStepType[]> {
  const search = (searches.get(host) ?? '').trim().toLocaleLowerCase();
  const groups = new Map<string, WorkflowStepType[]>();
  for (const type of host.types.values()) {
    const category = type.category ?? t('workflowOtherCategory');
    if (
      !`${getTypeName(type, t)} ${category}`
        .toLocaleLowerCase()
        .includes(search)
    )
      continue;
    groups.set(category, [...(groups.get(category) ?? []), type]);
  }
  return groups;
}

function renderType(
  editing: EditingController,
  type: WorkflowStepType,
  t: Translate,
) {
  const drag = (event: DragEvent) => {
    event.dataTransfer?.setData(STEP_DRAG_TYPE, type.id);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'copy';
  };
  return html`<li>
    <button
      type="button"
      class="palette-item"
      part="palette-item"
      draggable="true"
      data-type=${type.id}
      @dragstart=${drag}
      @click=${() => editing.addAtSelection(type.id)}
    >
      <span class="icon" aria-hidden="true">${renderStepIcon(type)}</span>
      <bdi>${getTypeName(type, t)}</bdi>
    </button>
  </li>`;
}

/** Enter in the search box adds the first match. */
function handleSearchKey(
  editing: EditingController,
  event: KeyboardEvent,
): void {
  if (event.key !== 'Enter') return;
  event.preventDefault();
  const first = (event.currentTarget as HTMLElement)
    .closest('.palette')
    ?.querySelector<HTMLElement>('.palette-item');
  if (first?.dataset.type) editing.addAtSelection(first.dataset.type);
}

function renderPalette(
  host: WarWorkflowDesigner,
  editing: EditingController,
  t: Translate,
) {
  const groups = getGroupedTypes(host, t);
  const search = (event: Event) => {
    searches.set(host, (event.target as HTMLInputElement).value);
    host.requestUpdate();
  };
  return html`<details
    class="palette"
    part="palette"
    ?open=${!host.ui.isNarrow}
  >
    <summary>${t('workflowPalette')}</summary>
    <input
      type="search"
      aria-label=${t('workflowSearch')}
      placeholder=${t('workflowSearch')}
      @input=${search}
      @keydown=${(event: KeyboardEvent) => handleSearchKey(editing, event)}
    />
    ${[...groups].map(
      ([category, types], index) =>
        html`<h3 id=${`group-${index}`}>${category}</h3>
          <ul aria-labelledby=${`group-${index}`}>
            ${types.map((type) => renderType(editing, type, t))}
          </ul>`,
    )}
    ${groups.size ? nothing : html`<p class="hint" role="status">${t('workflowNoMatch')}</p>`}
  </details>`;
}

/** The hint shown while a connection waits for its target. */
function renderConnectHint(host: WarWorkflowDesigner, t: Translate) {
  const from = host.flow.steps.find(
    (step) => step.id === host.ui.connectingFrom,
  );
  if (!from) return nothing;
  return html`<p class="connect-hint" role="status">
    ${t('workflowConnectFrom', { name: getStepName(from, host.types, t) })}.
    ${t('workflowConnectHint')}
  </p>`;
}

/** Renders the toolbar, the palette and the connection hint. */
export function renderTools(
  host: WarWorkflowDesigner,
  editing: EditingController,
  t: Translate,
) {
  return html`${renderToolbar(host, editing, t)}
  ${host.ui.notice ? html`<p class="notice">${host.ui.notice}</p>` : nothing}
  ${host.isLocked ? nothing : [renderPalette(host, editing, t), renderConnectHint(host, t)]}`;
}
