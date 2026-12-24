import { html, nothing, type TemplateResult } from 'lit';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { seriesColor } from '../chart-kit/chart-element-constants.js';
import { getDates } from './gantt-cells.js';
import { getCriticalClasses } from './gantt-critical.js';
import { computePlace, type GanttView } from './gantt-view.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const categories = new WeakMap<object, Map<string, number>>();

// One CSS colour value: nothing that could end it and start a declaration.
const ONE_VALUE = /^(?!.*\/\*)[\w\s#%.,()+*/-]+$/;

/** Colour of a bar: its own, or the one of its category. */
function resolveColor(view: GanttView, node: GanttNode): string {
  const { color, category } = node.task;
  if (color && ONE_VALUE.test(color)) return color;
  return category ? getCategoryColor(view.host, category) : '';
}

/** The colour of a category: the next of the series, kept by the chart. */
export function getCategoryColor(host: object, category: string): string {
  let known = categories.get(host);
  if (!known) categories.set(host, (known = new Map<string, number>()));
  if (!known.has(category)) known.set(category, known.size);
  return seriesColor(known.get(category)!);
}

/** Drag handles of an editable bar. */
function renderHandles(host: WarGanttChart, node: GanttNode): TemplateResult {
  const edges =
    node.type === 'task'
      ? html`<i class="grip start" data-drag="resize-start"></i
          ><i class="grip end" data-drag="resize-end"></i
          ><i
            class="knob"
            data-drag="progress"
            style="inset-inline-start:${node.progress}%"
          ></i>`
      : nothing;
  const canDraw = host.linkDrawing && !host.readOnlyLinks;
  if (!canDraw || host.canLinkFrom?.(node.task) === false)
    return html`${edges}`;
  const shown = host.showConnectorHandles === 'always' ? 'always' : '';
  return html`${edges}<i class="dot start ${shown}" data-drag="link-start"></i
    ><i class="dot end ${shown}" data-drag="link-end"></i>`;
}

/** What the pointer may do with a bar. */
function getEdits(view: GanttView, node: GanttNode) {
  const { host } = view;
  const isEditable = !host.readonly && !node.task.readonly;
  const canMove =
    isEditable && node.type !== 'summary' && host.editing?.move !== false;
  return { isEditable, canMove };
}

/** The shape of one bar at the dates of `shown`. */
function renderShape(
  view: GanttView,
  shown: GanttNode,
  state: '' | 'origin' | 'ghost dragging',
) {
  const { host } = view;
  const { x, width } = computePlace(view, shown.start, shown.end);
  const { isEditable, canMove } = getEdits(view, shown);
  const isCritical = host.critical?.critical.has(shown.id);
  const critical = isCritical ? getCriticalClasses(host) : '';
  const color = resolveColor(view, shown);
  const under = host.hasUnderBaseline(shown) ? ' under-baseline' : '';
  const narrow = width < 24 ? ' narrow' : '';
  const [start, end] = getDates(shown);
  const cues = host.cues?.getClasses(host, shown) ?? '';
  return html`<div
    class="bar ${shown.type}${critical}${under}${narrow}${cues} ${state}"
    part="bar ${shown.type}${critical}${state ? ` ${state}` : ''}"
    role="button"
    tabindex="-1"
    aria-label=${`${shown.task.name}, ${view.fmt.text('BarDates', {
      start: view.fmt.date(start),
      end: view.fmt.date(end),
    })}${host.cues?.formatStatus(view, shown) ?? ''}`}
    aria-description=${isCritical ? view.fmt.text('CriticalTask') : nothing}
    data-id=${shown.id}
    data-drag=${canMove ? 'move' : nothing}
    style="inset-inline-start:${x}px;width:${
      shown.type === 'milestone' ? 0 : Math.max(2, width)
    }px;${color ? `--own:${color}` : ''}"
  >
    ${
      shown.type === 'milestone'
        ? html`<i class="diamond"></i>`
        : html`<i
            class="done"
            part="progress"
            style="width:${shown.progress}%"
          ></i>`
    }
    ${isCritical ? html`<i class="mark" aria-hidden="true"></i>` : nothing}
    ${host.cues?.renderMarks(host, shown) ?? nothing}
    ${isEditable ? renderHandles(host, shown) : nothing}
  </div>`;
}

/** The name and the people after a bar, or the dates while it is dragged. */
function renderAfter(view: GanttView, shown: GanttNode, isDragged: boolean) {
  const { x, width } = computePlace(view, shown.start, shown.end);
  const { name, assignees } = shown.task;
  return html`<span
    class="after ${isDragged ? 'dragging' : ''}"
    part="bar-label"
    style="inset-inline-start:${x + Math.max(width, 0) + (view.host.cues?.getRoom(shown) ?? 14)}px"
  >
    <bdi>${isDragged ? view.host.draftText(view) : name}</bdi>
    ${isDragged ? nothing : (view.host.cues?.renderNote(view, shown) ?? nothing)}
    ${
      assignees?.length && !isDragged
        ? html`<small><bdi>${assignees.join(', ')}</bdi></small>`
        : nothing
    }
  </span>`;
}

/** The bar, diamond or bracket of one task, when its days are in view. */
export function renderBar(view: GanttView, node: GanttNode) {
  if (!node.dated) return nothing;
  const { host, days } = view;
  const draft = host.draft?.id === node.id ? host.draft : undefined;
  const shown = draft ? { ...node, ...draft } : node;
  const baseline = host.showBaseline
    ? host.renderBaseline(view, node)
    : nothing;
  if (shown.end < days.start || shown.start > days.end) return baseline;
  // While it is dragged the bar stays put and a ghost follows the pointer.
  return html`${baseline}${draft ? renderShape(view, node, 'origin') : nothing}
  ${renderShape(view, shown, draft ? 'ghost dragging' : '')}
  ${renderAfter(view, shown, !!draft)}`;
}
