/** The buttons above the chart (loaded unless `hide-toolbar`). */
import { css, html, nothing } from 'lit';
import { GANTT_SCALES } from '@warlockcode/warui-core/gantt/scale';
import type { GanttFormat } from '../gantt-format.js';
import type { WarGanttChart } from '../war-gantt-chart.js';
import { applyFit, applyZoom, applyZoomStep } from '../gantt-zoom.js';
import type * as Edit from './edit.js';

export const styles = css`
  button,
  select {
    flex: none;
    min-block-size: 32px;
    min-inline-size: 32px;
    padding-inline: 10px;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 4px);
    background: var(--war-color-surface);
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  button[aria-pressed='true'] {
    border-color: var(--war-color-primary);
    background: color-mix(
      in srgb,
      var(--war-color-primary) 14%,
      var(--war-color-surface)
    );
  }
  button:disabled {
    opacity: 0.45;
    cursor: default;
  }
`;

const LABELS = { day: 'Day', week: 'Week', month: 'Month', quarter: 'Quarter' };

interface ButtonOptions {
  content?: unknown;
  isPressed?: boolean;
  isDisabled?: boolean;
}

/** A toolbar button. */
function renderButton(
  label: string,
  run: () => void,
  { content = label, isPressed, isDisabled }: ButtonOptions = {},
) {
  return html`<button
    type="button"
    part="button"
    aria-label=${content === label ? nothing : label}
    title=${content === label ? nothing : label}
    aria-pressed=${isPressed === undefined ? nothing : String(isPressed)}
    ?disabled=${isDisabled}
    @click=${run}
  >
    ${content}
  </button>`;
}

/** The pane switch of a narrow chart. */
function renderPanes(host: WarGanttChart, fmt: GanttFormat) {
  if (!host.isNarrow || host.shownView === 'text') return nothing;
  const isTable = host.shownView === 'table';
  const choose = (pane: 'table' | 'timeline') => () => {
    host.narrowPane = pane;
    if (host.view !== 'split') host.view = pane;
  };
  return html`${renderButton(fmt.text('ShowTable'), choose('table'), {
    isPressed: isTable,
  })}
  ${renderButton(fmt.text('ShowTimeline'), choose('timeline'), {
    isPressed: !isTable,
  })}`;
}

/** Add, delete, indent, outdent, undo and redo. */
function renderEditing(host: WarGanttChart, fmt: GanttFormat) {
  if (host.readonly || host.shownView === 'text') return nothing;
  const id = host.activeId || host.selectedId;
  const editor = host.getEditor();
  const run = (action: (e: Edit.EditController) => void) => () =>
    host.useFeature<typeof Edit>('edit', (edit) => {
      const found = edit.getController(host);
      if (found) action(found);
    });
  const task = (
    key: string,
    content: string,
    action: (e: Edit.EditController, id: string) => void,
  ) =>
    renderButton(
      fmt.text(key),
      run((e) => action(e, id)),
      {
        content,
        isDisabled: !id,
      },
    );
  return html`${renderButton(
    fmt.text('Add'),
    run((e) => e.addTask(id)),
  )}
  ${task('Delete', '✕', (e, at) => e.deleteTask(at))}
  ${task('Outdent', '⇤', (e, at) => e.moveLevel(at, -1))}
  ${task('Indent', '⇥', (e, at) => e.moveLevel(at, 1))}
  ${renderButton(
    fmt.text('Undo'),
    run((e) => e.applyHistory('undo')),
    {
      content: '↶',
      isDisabled: !editor?.canApply('undo'),
    },
  )}
  ${renderButton(
    fmt.text('Redo'),
    run((e) => e.applyHistory('redo')),
    {
      content: '↷',
      isDisabled: !editor?.canApply('redo'),
    },
  )}`;
}

/** Zoom and date buttons, which only the timeline needs. */
function renderTimeControls(host: WarGanttChart, fmt: GanttFormat) {
  if (host.shownView === 'text' || host.shownView === 'table') return nothing;
  return html`<select
      part="scale"
      aria-label=${fmt.text('Scale')}
      @change=${(event: Event) =>
        void applyZoom(host, {
          scale: (event.target as HTMLSelectElement)
            .value as WarGanttChart['scale'],
        })}
    >
      ${GANTT_SCALES.map(
        (scale) =>
          html`<option value=${scale} ?selected=${host.scale === scale}>
            ${fmt.text(LABELS[scale])}
          </option>`,
      )}
    </select>
    ${renderButton(fmt.text('ZoomOut'), () => applyZoomStep(host, -1), {
      content: '−',
    })}
    ${renderButton(fmt.text('ZoomIn'), () => applyZoomStep(host, 1), {
      content: '+',
    })}
    ${renderButton(fmt.text('Fit'), () => void applyFit(host))}
    ${renderButton(fmt.text('Today'), () => host.scrollToToday())}`;
}

/** The toolbar. */
export function render(host: WarGanttChart, fmt: GanttFormat) {
  const isText = host.shownView === 'text';
  return html`${renderPanes(host, fmt)} ${renderEditing(host, fmt)}
  ${renderTimeControls(host, fmt)}
  ${renderButton(fmt.text('ExpandAll'), () => host.expandAll(), {
    content: '⊞',
  })}
  ${renderButton(fmt.text('CollapseAll'), () => host.collapseAll(), {
    content: '⊟',
  })}
  ${renderButton(
    fmt.text('TextView'),
    () => (host.view = isText ? 'split' : 'text'),
    { isPressed: isText },
  )}`;
}
