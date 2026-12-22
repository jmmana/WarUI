import { html, nothing, type TemplateResult } from 'lit';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { seriesColor } from '../chart-kit/chart-element-constants.js';
import { computePlace, type GanttView } from './gantt-view.js';

const categories = new WeakMap<object, Map<string, number>>();

/** Colour of a bar: its own, or the one of its category. */
function resolveColor(view: GanttView, node: GanttNode): string {
  const { color, category } = node.task;
  if (color) return color;
  if (!category) return '';
  let known = categories.get(view.host);
  if (!known) categories.set(view.host, (known = new Map<string, number>()));
  if (!known.has(category)) known.set(category, known.size);
  return seriesColor(known.get(category)!);
}

/** Drag handles of an editable bar. */
function renderHandles(node: GanttNode): TemplateResult {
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
  return html`${edges}<i class="dot start" data-drag="link-start"></i
    ><i class="dot end" data-drag="link-end"></i>`;
}

/** The bar, diamond or bracket of one task, when its days are in view. */
export function renderBar(view: GanttView, node: GanttNode) {
  if (!node.dated) return nothing;
  const { host, days } = view;
  const draft = host.draft?.id === node.id ? host.draft : undefined;
  const shown = draft ? { ...node, ...draft } : node;
  const baseline = host.showBaseline
    ? host.renderBaseline(view, shown)
    : nothing;
  if (shown.end < days.start || shown.start > days.end) return baseline;
  const { x, width } = computePlace(view, shown.start, shown.end);
  const isCritical = host.critical?.critical.has(node.id);
  const color = resolveColor(view, node);
  const isEditable = !host.readonly && !node.task.readonly;
  return html`${baseline}
    <div
      class="bar ${shown.type}${isCritical ? ' critical' : ''}${
        draft ? ' dragging' : ''
      }"
      part="bar ${shown.type}${isCritical ? ' critical' : ''}"
      data-id=${node.id}
      data-drag=${isEditable && shown.type !== 'summary' ? 'move' : nothing}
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
      ${isEditable ? renderHandles(shown) : nothing}
    </div>
    <span
      class="after"
      part="bar-label"
      style="inset-inline-start:${x + Math.max(width, 0) + 14}px"
    >
      <bdi>${draft ? host.draftText(view) : node.task.name}</bdi>
      ${
        node.task.assignees?.length && !draft
          ? html`<small><bdi>${node.task.assignees.join(', ')}</bdi></small>`
          : nothing
      }
    </span>`;
}
