/** Predecessors as typed text: `3FS+2d, 5SS`. */
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { readLinkType } from '@warlockcode/warui-core/gantt/graph';
import { GanttFormat } from './gantt-format.js';
import { setPartMessages } from './gantt-part-messages.js';
import { getData } from './gantt-state.js';
import type {
  WarGanttDependency,
  WarGanttLink,
  WarGanttPredecessorText,
} from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

setPartMessages();

const UNITS = { h: 'hour', d: 'day', w: 'week' } as const;

/** A type, then a signed lag with its unit; `e` before it counts every day. */
const SUFFIX =
  /\s*(FS|SS|FF|SF)?(?:\s*([+-])\s*(\d+(?:\.\d+)?)\s*(e)?([hdw])?)?$/i;

/** What a task is called in the text: its row number, or its id. */
function getName(host: WarGanttChart, node: GanttNode): string {
  if (host.predecessorIdMode === 'id') return node.id;
  return String(getData(host).model.nodes.indexOf(node) + 1);
}

function getNamedTask(
  host: WarGanttChart,
  name: string,
): GanttNode | undefined {
  const { model } = getData(host);
  if (host.predecessorIdMode === 'id') return model.byId.get(name);
  return /^\d+$/.test(name) ? model.nodes[Number(name) - 1] : undefined;
}

/** `3`, `3SS` or `3FS+2d`: finish to start without a lag is left out. */
function formatOne(host: WarGanttChart, link: WarGanttDependency): string {
  const node = getData(host).model.byId.get(String(link.from))!;
  const type = readLinkType(link.type) ?? 'FS';
  const lag = Number(link.lag) || 0;
  const elapsed = (link.lagMode ?? host.defaultLagMode) === 'elapsed';
  const text = lag
    ? `${lag > 0 ? '+' : ''}${lag}${elapsed ? 'e' : ''}${(link.lagUnit ?? 'day')[0]}`
    : '';
  return `${getName(host, node)}${type === 'FS' && !text ? '' : type}${text}`;
}

/** The dependencies that end at a task and start at one of the chart. */
export const getPredecessors = (
  host: WarGanttChart,
  id: string,
): WarGanttDependency[] =>
  host.dependencies.filter(
    (link) =>
      String(link.to) === id && getData(host).model.byId.has(String(link.from)),
  );

/** `formatPredecessors(id)`: the text of one task. */
export function formatNotation(host: WarGanttChart, id: string): string {
  return getPredecessors(host, id)
    .map((link) => formatOne(host, link))
    .join(', ');
}

/** One token as a link; `undefined` when it names no task or makes no sense. */
function parseOne(
  host: WarGanttChart,
  token: string,
): Omit<WarGanttLink, 'target'> | undefined {
  // An id may end like a type or a lag: the whole token is tried first.
  const whole = getNamedTask(host, token);
  if (whole) return { source: whole.id, type: 'FS' };
  const found = SUFFIX.exec(token)!;
  const [suffix, type, sign, lag, elapsed, unit] = found;
  const node = getNamedTask(host, token.slice(0, -suffix.length || undefined));
  if (!node || !suffix) return undefined;
  const mode = elapsed ? ('elapsed' as const) : ('working' as const);
  return {
    source: node.id,
    type: (type?.toUpperCase() ?? 'FS') as 'FS',
    ...(lag
      ? {
          lag: Number(sign + lag),
          lagUnit: UNITS[(unit?.toLowerCase() ?? 'd') as 'd'],
          ...(mode === host.defaultLagMode ? {} : { lagMode: mode }),
        }
      : {}),
  };
}

/** `parsePredecessors(text, id)`: the links, and the tokens that are wrong. */
export function parseNotation(
  host: WarGanttChart,
  text: string,
  id: string,
): WarGanttPredecessorText {
  const links: WarGanttLink[] = [];
  const errors: WarGanttPredecessorText['errors'] = [];
  const fmt = new GanttFormat(host.languageTag);
  for (const part of text.split(/[,;]/)) {
    const token = part.trim();
    if (!token) continue;
    const link = parseOne(host, token);
    const isRepeat = links.some((item) => item.source === link?.source);
    if (link && !isRepeat) links.push({ ...link, target: id });
    else
      errors.push({
        token,
        reason: fmt.text(link ? 'LinkRepeat' : 'BadPredecessor'),
      });
  }
  return { links, errors };
}
