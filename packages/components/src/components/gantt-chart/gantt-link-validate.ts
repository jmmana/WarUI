/** Why a link cannot be made, and your own rule about it. */
import { readLinkType } from '@warlockcode/warui-core/gantt/graph';
import { formatLink } from './gantt-link-format.js';
import { getLinkRefusal, isLinkAllowed } from './gantt-link-rules.js';
import { GanttFormat } from './gantt-format.js';
import { setPartMessages } from './gantt-part-messages.js';
import { getData } from './gantt-state.js';
import type { WarGanttDependency } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

setPartMessages();

const getText = (host: WarGanttChart, key: string) =>
  new GanttFormat(host.languageTag).text(key);

/** The names of the tasks of a loop, as `A → B → A`. */
export function formatCycle(host: WarGanttChart, cycle: string[]): string {
  const { byId } = getData(host).model;
  const path = cycle.map((id) => byId.get(id)?.task.name ?? id).join(' → ');
  return new GanttFormat(host.languageTag).text('Cycle', { path });
}

/** The reason `validateLink` gives; a rule that throws refuses. */
function getRuleReason(
  host: WarGanttChart,
  { from, to, type }: WarGanttDependency,
): string | undefined {
  const { byId } = getData(host).model;
  const [source, target] = [byId.get(String(from)), byId.get(String(to))];
  if (!host.validateLink || !source || !target) return undefined;
  let answer: unknown;
  try {
    answer = host.validateLink(
      source.task,
      target.task,
      readLinkType(type) ?? 'FS',
    );
  } catch (error) {
    reportError(error);
    answer = false;
  }
  if (typeof answer === 'string' && answer) return answer;
  return answer === false ? getText(host, 'LinkRule') : undefined;
}

/** The reason as `linkValidationMessage` words it. */
export function formatReason(
  host: WarGanttChart,
  reason: string,
  dependency: WarGanttDependency,
): string {
  const own = host.linkValidationMessage;
  if (typeof own !== 'function') return own || reason;
  try {
    return own(reason, formatLink(dependency));
  } catch (error) {
    reportError(error);
    return reason;
  }
}

/** Tells the application what was decided about a link. */
export function emitValidation(
  host: WarGanttChart,
  dependency: WarGanttDependency,
  reason?: string,
): void {
  host.onLinkValidate?.({
    link: formatLink(dependency),
    valid: reason === undefined,
    ...(reason === undefined ? {} : { reason }),
  });
}

/** The words for what the built-in checks find in a link. */
export function getBuiltInReason(
  host: WarGanttChart,
  { from, to }: WarGanttDependency,
  others: readonly WarGanttDependency[],
  refusal: { cycle?: string[] },
): string {
  if (String(from) === String(to)) return getText(host, 'LinkSelf');
  if (refusal.cycle) return formatCycle(host, refusal.cycle);
  const isRepeat = others.some(
    (link) =>
      String(link.from) === String(from) && String(link.to) === String(to),
  );
  return getText(host, isRepeat ? 'LinkRepeat' : 'LinkNesting');
}

/** What your rule says against a link, worded; every answer is told. */
export function getRuleRefusal(
  host: WarGanttChart,
  dependency: WarGanttDependency,
): string | undefined {
  const reason = getRuleReason(host, dependency);
  emitValidation(host, dependency, reason);
  return reason === undefined
    ? undefined
    : formatReason(host, reason, dependency);
}

/** What a link being drawn would be refused for; `undefined` when it is fine. */
export function getLinkProblem(
  host: WarGanttChart,
  dependency: WarGanttDependency,
): string | undefined {
  const { dependencies } = host;
  const isSelf = String(dependency.from) === String(dependency.to);
  const refusal = isSelf ? {} : getLinkRefusal(host, dependency, dependencies);
  const isBuiltIn = isSelf || (refusal && !(refusal.cycle && host.allowCycles));
  const isKnownType = host.linkTypes.includes(
    (dependency.type ?? 'FS') as (typeof host.linkTypes)[number],
  );
  const reason = isBuiltIn
    ? getBuiltInReason(host, dependency, dependencies, refusal ?? {})
    : !isKnownType || !isLinkAllowed(host, dependency)
      ? getText(host, 'LinkRejected')
      : getRuleReason(host, dependency);
  emitValidation(host, dependency, reason);
  return reason === undefined
    ? undefined
    : formatReason(host, reason, dependency);
}
