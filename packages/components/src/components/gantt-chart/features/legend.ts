/** Second signs for what colour says, and the list that explains them. */
import { html, nothing, type ReactiveController } from 'lit';
import { scheduleSuccessors } from '@warlockcode/warui-core/gantt/schedule';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { renderSvgPath } from '../../../functions/icon/render-svg-path.js';
import { devWarn } from '../../../base/dev-warn.js';
import type { WarGanttPattern } from '../gantt-a11y-types.js';
import { getCategoryColor } from '../gantt-bar.js';
import type { GanttFormat } from '../gantt-format.js';
import { getGraph } from '../gantt-graph.js';
import { getData } from '../gantt-state.js';
import type { GanttView } from '../gantt-view.js';
import type { WarGanttChart } from '../war-gantt-chart.js';

export { cueStyles as styles } from '../gantt-cue-styles.js';
import { setPartMessages } from '../gantt-part-messages.js';

setPartMessages();

const PATTERNS: Readonly<Record<string, WarGanttPattern>> = {
  'on-track': 'solid',
  'at-risk': 'horizontal',
  late: 'diagonal',
};
/** Given in turn to statuses of the application. */
const OTHERS: readonly WarGanttPattern[] = ['dots', 'vertical', 'cross'];
const ICONS: Readonly<Record<string, string>> = {
  'on-track': 'm5 12 4 4 10-10',
  'at-risk': 'M12 4 2 20h20L12 4zm0 6v4m0 3v.5',
  late: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v6h4',
};
const DOT_ICON = 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z';
const NAMES: Readonly<Record<string, string>> = {
  'on-track': 'OnTrack',
  'at-risk': 'AtRisk',
  late: 'Late',
};

const getStatus = (node: GanttNode): string =>
  typeof node.task['status'] === 'string' ? node.task['status'] : '';

interface StatusList {
  all: readonly string[];
  categories: readonly string[];
  /** Place of each status of the application among its own. */
  own: ReadonlyMap<string, number>;
}

const statuses = new WeakMap<object, StatusList>();

/** The statuses in use, sorted; worked out once for each set of tasks. */
function getStatuses(host: WarGanttChart): StatusList {
  const { model } = getData(host);
  let found = statuses.get(model);
  if (!found) {
    const used = new Set(model.nodes.map(getStatus));
    used.delete('');
    const all = [...used].sort();
    const custom = all.filter((name) => !PATTERNS[name]);
    const own = new Map(custom.map((name, at) => [name, at]));
    const named = model.nodes.map((node) => node.task.category ?? '');
    const categories = [...new Set(named)].filter(Boolean).sort();
    statuses.set(model, (found = { all, own, categories }));
  }
  return found;
}

function getPattern(
  host: WarGanttChart,
  status: string,
): WarGanttPattern | undefined {
  const given = host.theme?.statusPatterns;
  if (given === false || !status) return undefined;
  const own = typeof given === 'object' ? given[status] : undefined;
  if (own ?? PATTERNS[status]) return own ?? PATTERNS[status];
  return OTHERS[(getStatuses(host).own.get(status) ?? 0) % OTHERS.length];
}

function renderSign(host: WarGanttChart, status: string) {
  const given = host.theme?.statusIcons;
  if (given === false || !status) return nothing;
  const own = typeof given === 'object' ? given[status] : undefined;
  return html`<span class="sign" aria-hidden="true"
    >${renderSvgPath(own ?? ICONS[status] ?? DOT_ICON)}</span
  >`;
}

const conflicts = new WeakMap<object, ReadonlySet<string>>();

/** Tasks that start or end before their links allow. */
export function getConflicts(host: WarGanttChart): ReadonlySet<string> {
  const graph = getGraph(host);
  let found = conflicts.get(graph);
  if (!found) {
    const { calendar, model } = getData(host);
    const spans = new Map(
      model.nodes
        .filter((node) => node.dated && !node.children.length)
        .map((node) => [node.id, { start: node.start, end: node.end }]),
    );
    const moved = scheduleSuccessors(calendar, model, graph, spans);
    conflicts.set(graph, (found = new Set(moved.keys())));
  }
  return found;
}

const hasConflict = (host: WarGanttChart, node: GanttNode): boolean =>
  !!host.dependencies?.length && getConflicts(host).has(node.id);

/** The extra classes of a bar. */
export const getClasses = (host: WarGanttChart, node: GanttNode): string =>
  hasConflict(host, node) ? ' conflict' : '';

/** The pattern and the icon of one bar. */
export function renderMarks(host: WarGanttChart, node: GanttNode) {
  const status = getStatus(node);
  const pattern = getPattern(host, status);
  return html`${
    pattern && pattern !== 'solid' && node.type !== 'milestone'
      ? html`<i class="pattern ${pattern}" aria-hidden="true"></i>`
      : nothing
  }${renderSign(host, status || (hasConflict(host, node) ? 'at-risk' : ''))}`;
}

/** Room after a bar for an icon drawn outside it. */
export const getRoom = (node: GanttNode): number => (getStatus(node) ? 30 : 14);

const formatName = (fmt: GanttFormat, status: string): string =>
  NAMES[status] ? fmt.text(NAMES[status]) : status;

/** What the name of a bar adds. */
export function formatStatus(view: GanttView, node: GanttNode): string {
  const status = getStatus(node);
  const parts = [
    status ? formatName(view.fmt, status) : '',
    hasConflict(view.host, node) ? view.fmt.text('Conflict') : '',
    node.task.category ?? '',
  ];
  return parts.map((part) => (part ? `, ${part}` : '')).join('');
}

/** The words beside a bar before its people: days late, status, category. */
export function getNoteWords(
  host: WarGanttChart,
  node: GanttNode,
  fmt: GanttFormat,
): string[] {
  const { baseline } = node;
  const late =
    host.showBaseline && baseline && node.dated ? node.end - baseline.end : 0;
  const status = host.a11y?.showStatusText ? getStatus(node) : '';
  const count = `${late > 0 ? '+' : ''}${late}`;
  return [
    late ? fmt.text('DaysOff', { count }) : '',
    status ? formatName(fmt, status) : '',
    node.task.category ?? '',
  ].filter(Boolean);
}

/** The same words as they are drawn. */
export function renderNote({ host, fmt }: GanttView, node: GanttNode) {
  const words = getNoteWords(host, node, fmt);
  if (!words.length) return nothing;
  const category = node.task.category ? words.pop() : '';
  return html`<small class="note"
    >${words.join(' ')}
    ${category ? html`<bdi>${category}</bdi>` : nothing}</small
  >`;
}

/** One entry for the colour of each category. */
function renderCategories(
  host: WarGanttChart,
  item: (name: string, sign: unknown) => unknown,
) {
  return getStatuses(host).categories.map((name) =>
    item(
      name,
      html`<span
        class="swatch"
        style="background:${getCategoryColor(host, name)}"
        aria-hidden="true"
      ></span>`,
    ),
  );
}

/** Every meaning with its sign, as a list. */
export function render(host: WarGanttChart, fmt: GanttFormat) {
  if (!host.legend?.visible || host.shownView === 'text') return nothing;
  const item = (name: string, sign: unknown) => html`<li>${sign}${name}</li>`;
  return html`<ul
    class="legend"
    id="legend"
    part="legend"
    tabindex="0"
    aria-label=${fmt.text('Legend')}
  >
    ${getStatuses(host).all.map((status) =>
      item(
        formatName(fmt, status),
        html`<span class="swatch" aria-hidden="true"
          ><i class="pattern ${getPattern(host, status) ?? ''}"></i
          >${renderSign(host, status)}</span
        >`,
      ),
    )}
    ${renderCategories(host, item)}
    ${
      host.criticalPath
        ? item(
            fmt.text('CriticalTask'),
            html`<span class="swatch critical" aria-hidden="true"></span>`,
          )
        : nothing
    }
    ${
      host.dependencies?.length
        ? item(
            fmt.text('Conflict'),
            html`<span class="swatch conflict" aria-hidden="true"></span>`,
          )
        : nothing
    }
    ${item(
      fmt.text('Selected'),
      html`<span class="swatch selected" aria-hidden="true">✓</span>`,
    )}
  </ul>`;
}

/** Ties the list to the chart and warns when no cue is left. */
export function createController(host: WarGanttChart): ReactiveController {
  return {
    hostUpdated() {
      const isShown = !!host.renderRoot.querySelector('.legend');
      for (const grid of host.renderRoot.querySelectorAll('.canvas'))
        if (isShown) grid.setAttribute('aria-describedby', 'legend');
        else grid.removeAttribute('aria-describedby');
      const { statusPatterns, statusIcons } = host.theme ?? {};
      if (statusPatterns === false && statusIcons === false)
        devWarn(
          host.localName,
          'status patterns and icons are both off: colour is the only sign.',
        );
    },
  };
}
