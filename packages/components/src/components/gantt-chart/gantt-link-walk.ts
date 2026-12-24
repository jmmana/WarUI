/** Walking the links of the focused task with keys, and the keyboard preview. */
import { handleAnnounce } from './gantt-announce.js';
import { GanttFormat } from './gantt-format.js';
import { getGraph } from './gantt-graph.js';
import { getLinkId } from './gantt-link-id.js';
import { getLinkKeys, getPendingType, isBinding } from './gantt-link-keys.js';
import { handleLinkPreviewEnd, syncLinkPreview } from './gantt-link-preview.js';
import { getData } from './gantt-state.js';
import type { WarGanttChart } from './war-gantt-chart.js';

export interface LinkWalkActions {
  select(host: WarGanttChart, id: string): boolean;
  remove(host: WarGanttChart, id: string): Promise<void>;
}

interface Walk {
  task: string;
  id: string;
}

const walks = new WeakMap<WarGanttChart, Walk>();

/** The links of a task, those that arrive first, each group from the top. */
function getTaskLinkIds(host: WarGanttChart, task: string): string[] {
  const { incoming, outgoing } = getGraph(host);
  const { nodes } = getData(host).model;
  const at = new Map(nodes.map((node, i) => [node.id, i]));
  return [
    ...[...(incoming.get(task) ?? [])].sort(
      (a, b) => at.get(a.from.id)! - at.get(b.from.id)!,
    ),
    ...[...(outgoing.get(task) ?? [])].sort(
      (a, b) => at.get(a.to.id)! - at.get(b.to.id)!,
    ),
  ].map((link) => getLinkId(host, link.dependency));
}

/** Selects the link after or before the one selected, around the list. */
function applyStep(
  host: WarGanttChart,
  step: 1 | -1,
  actions: LinkWalkActions,
): void {
  const task = host.activeId;
  const list = getTaskLinkIds(host, task);
  if (!list.length) {
    const name = getData(host).model.byId.get(task)?.task.name ?? task;
    const fmt = new GanttFormat(host.languageTag);
    return handleAnnounce(host, fmt.text('NoLinks', { name }));
  }
  const at = list.indexOf(host.selectedLinkId);
  const next = at < 0 ? (step > 0 ? 0 : -1) : at + step;
  const id = list.at(next % list.length)!;
  if (actions.select(host, id)) walks.set(host, { task, id });
}

/** The walk in progress, while its task and its link are still the chosen ones. */
function getWalk(host: WarGanttChart): Walk | undefined {
  const walk = walks.get(host);
  const isCurrent =
    walk?.task === host.activeId && walk.id === host.selectedLinkId;
  return isCurrent ? walk : undefined;
}

/**
 * Next and previous link of the focused task; Delete removes the one reached
 * and Escape lets it go. It runs before the keys of the cell.
 */
function handleWalkKey(
  host: WarGanttChart,
  event: KeyboardEvent,
  actions: LinkWalkActions,
): void {
  const origin = event.composedPath()[0] as HTMLElement;
  if (!host.keyboardLinking || host.linkFrom || !origin.dataset?.['col'])
    return;
  const keys = getLinkKeys(host);
  const isNext = isBinding(event, keys.next);
  const walk = getWalk(host);
  if (isNext || isBinding(event, keys.previous)) {
    applyStep(host, isNext ? 1 : -1, actions);
  } else if (walk && /^(Delete|Backspace)$/.test(event.key)) {
    void actions.remove(host, walk.id);
  } else if (walk && isBinding(event, keys.cancel)) {
    actions.select(host, '');
  } else return;
  event.preventDefault();
}

/** Marks the focused row while a link is made with keys. */
function handleRowFocus(
  host: WarGanttChart,
  event: Event,
  actions: LinkWalkActions,
): void {
  const origin = event.composedPath()[0] as HTMLElement;
  const row = origin.closest?.<HTMLElement>('.row')?.dataset['id'];
  if (row === undefined) return;
  const walk = walks.get(host);
  if (walk && walk.task !== row) {
    walks.delete(host);
    if (walk.id === host.selectedLinkId) actions.select(host, '');
  }
  const from = host.linkFrom?.id;
  if (from === undefined) return handleLinkPreviewEnd(host);
  const type = getPendingType(host);
  syncLinkPreview(host, { from, to: row, type, row });
}

/** Listens for the keys and the focus; `hostUpdated` drops a finished preview. */
export function createLinkWalk(
  host: WarGanttChart,
  actions: LinkWalkActions,
): void {
  const root = host.renderRoot as ShadowRoot;
  root.addEventListener(
    'keydown',
    (event) => handleWalkKey(host, event as KeyboardEvent, actions),
    true,
  );
  root.addEventListener('focusin', (event) =>
    handleRowFocus(host, event, actions),
  );
}
