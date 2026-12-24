import type { KanbanHost } from './kanban-host.js';
import type { WarFeatureController } from '../../base/features.js';
import { getScrollRestore } from './board-layout.js';
import { handleLayoutChange } from './column-restore.js';

const LAYOUT = [
  'columnWidths',
  'collapsedColumnIds',
  'pinnedColumns',
  'density',
];

type Changes = Map<PropertyKey, unknown>;

/** Tells the app which of the board's looks changed after it was first drawn. */
function emitChanges(host: KanbanHost, changes: Changes): void {
  for (const reason of ['columnWidth', 'columnWidthMode'] as const)
    if (changes.get(reason) !== undefined)
      host.emit('layout-change', { reason, value: host[reason] });
  const density = changes.get('density');
  if (density !== undefined)
    host.emit('density-change', { previous: density, density: host.density });
  const previous: unknown = changes.get('orientation') ?? 'horizontal';
  const orientation = host.orientation ?? 'horizontal';
  if (changes.has('orientation') && previous !== orientation)
    host.emit('orientation-change', { previous, orientation });
  if (LAYOUT.some((name) => changes.has(name))) handleLayoutChange(host);
}

/** Reports changes of each update and keeps the view in place across scroll modes. */
export function createReporter(
  host: KanbanHost,
): Required<Pick<WarFeatureController, 'willUpdate' | 'updated'>> {
  let isDrawn = false;
  let restore: (() => void) | undefined;
  // What changed between the first render and the arrival of this code.
  const board = host as unknown as { early?: Changes[] };
  const [, ...missed] = board.early ?? [];
  board.early = undefined;
  if (missed.length)
    queueMicrotask(() =>
      missed.forEach((changes) => emitChanges(host, changes)),
    );
  return {
    willUpdate(changes) {
      isDrawn = (host as unknown as { hasUpdated: boolean }).hasUpdated;
      if (isDrawn && changes.has('scrollMode'))
        restore = getScrollRestore(host.renderRoot);
    },
    updated(changes) {
      restore?.();
      restore = undefined;
      // What the app sets before the first draw is not a change.
      if (isDrawn) emitChanges(host, changes);
    },
  };
}
