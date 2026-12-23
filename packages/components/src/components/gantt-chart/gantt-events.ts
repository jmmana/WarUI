import type * as Edit from './features/edit.js';
import type * as Keyboard from './features/keyboard.js';
import type * as Selection from './features/selection.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** A key pressed on a cell, kept so that it can wait for its code. */
export interface GanttKeyPress {
  key: string;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  cell: HTMLElement;
  preventDefault: () => void;
}

/** Keys whose browser action must be stopped before the code arrives. */
const GRID_KEYS = /^(Arrow|Home|End|Page| $|Enter|F2|Insert|Delete)/;

/** The element an event started on, inside the shadow root. */
const getOrigin = (event: Event) => event.composedPath()[0] as HTMLElement;

/** A click opens or closes a summary, or chooses a task. */
export function handleGridClick(host: WarGanttChart, event: Event): void {
  const target = getOrigin(event);
  const toggle = target.dataset?.['toggle'];
  const id = target.closest?.<HTMLElement>('.row')?.dataset['id'];
  if (!toggle && id === undefined) return;
  host.useFeature<typeof Selection>('selection', (selection) =>
    selection.handleClick(host, toggle, id),
  );
}

/** A double click on a name starts typing a new one. */
export function handleGridDoubleClick(host: WarGanttChart, event: Event): void {
  const target = getOrigin(event);
  const id = target.closest?.('.name')
    ? target.closest<HTMLElement>('.row')?.dataset['id']
    : undefined;
  if (host.readonly || id === undefined || target.dataset['toggle']) return;
  host.useFeature<typeof Edit>('edit', (edit) =>
    edit.getController(host)?.startRename(id),
  );
}

/** A press on a bar, one of its handles or a link goes to the editor. */
export function handleGridPress(
  host: WarGanttChart,
  event: PointerEvent,
): void {
  const target = getOrigin(event);
  if (host.readonly || event.button !== 0) return;
  if (!target.closest?.('[data-drag], [data-link]')) return;
  // Code that arrives after the button is up must not start a drag.
  let isDown = true;
  const release = () => (isDown = false);
  host.ownerDocument.addEventListener('pointerup', release, { once: true });
  host.useFeature<typeof Edit>('edit', (edit) => {
    if (isDown || target.dataset['link'])
      edit.getController(host)?.handlePointer(event, target);
  });
}

/** Keys on a cell go to the keyboard code, which the first one downloads. */
export function handleGridKey(host: WarGanttChart, event: KeyboardEvent): void {
  const origin = getOrigin(event);
  const cell = origin.closest?.<HTMLElement>('[data-col]');
  if (event.defaultPrevented || !cell || origin.tagName === 'INPUT') return;
  const { key, altKey, ctrlKey, metaKey, shiftKey } = event;
  const press: GanttKeyPress = {
    key,
    altKey,
    ctrlKey,
    metaKey,
    shiftKey,
    cell,
    preventDefault: () => event.preventDefault(),
  };
  const isHistory = (ctrlKey || metaKey) && /^[zy]$/i.test(key);
  if (!host.hasPart('keyboard') && (GRID_KEYS.test(key) || isHistory))
    event.preventDefault();
  host.useFeature<typeof Keyboard>('keyboard', (keyboard) =>
    keyboard.handleKey(host, press),
  );
}

/** Keeps the tab stop where the focus is, and fetches what comes next. */
export function handleGridFocus(host: WarGanttChart, event: Event): void {
  const cell = getOrigin(event).closest?.<HTMLElement>('[data-col]');
  const row = cell?.closest<HTMLElement>('.row');
  if (!row) return;
  host.activeId = row.dataset['id']!;
  host.activeCol = Number(cell!.dataset['col']);
  void host.loadPart('keyboard');
  if (!host.readonly) void host.loadPart('edit');
}
