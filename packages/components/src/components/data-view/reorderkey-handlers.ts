import { type ReorderHost, isSorted, moveItem } from './reorder.js';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { defaultKeys, grabs, rowsOf, live, indexOf, type Key, refocus, say, columns, release, isGrabbed } from './reorderkey-state.js';

type Keys = typeof defaultKeys;
type Grab = ReturnType<typeof grabs.get>;
type MoveFn = (name: string) => number | undefined;

/** Resolves the key of the row the keydown targets (or the grabbed one). */
function resolveReorderKey(host: ReorderHost, event: KeyboardEvent, grab: Grab) {
  const row = (event.composedPath() as HTMLElement[]).find(
    (el) => el instanceof HTMLElement && el.matches('[data-war-row][data-key]'),
  );
  const rawKey = row?.getAttribute('data-key');
  return (
    grab?.key ??
    rowsOf(host).find((item) => String(item[host.keyField]) === rawKey)?.[
      host.keyField
    ]
  );
}

/** Moves a multi-row grab by one step. */
function stepBlock(host: ReorderHost, grab: NonNullable<Grab>, key: Key, delta: number): void {
  const moved = dataViewFeatures.moveBlock?.(host as never, grab.keys!, delta);
  live(
    host,
    moved
      ? `Position ${indexOf(host, key) + 1} of ${rowsOf(host).length}`
      : delta < 0
        ? 'Already at the start'
        : 'Already at the end',
  );
  if (moved) refocus(host, key, true);
}

/** Moves the grabbed (or newly grabbed) row by one step. */
function stepReorder(host: ReorderHost, grab: Grab, key: Key, delta: number): void {
  if (grab?.keys) return stepBlock(host, grab, key, delta);
  const { to, rows, refusal }: { to: number; rows: { [x: string]: unknown; }[]; refusal: string | undefined; } = computeRowsForStep(host, delta, key);
  if (to < 0 || to >= rows.length) {
    live(
      host,
      refusal
        ? `Cannot move: ${refusal}`
        : delta < 0
          ? 'Already at the start'
          : 'Already at the end',
    );
    return;
  }
  const first = grab ?? {
    key: key,
    origin: indexOf(host, key),
  };
  if (!grab) grabs.set(host, first);
  if (moveItem(host, key, to, true)) {
    say(host, 'move', key);
    refocus(host, key, !!grabs.get(host));
  }
}

/** Handles a keydown while a row is grabbed. */
function grabbedKeydown(host: ReorderHost, event: KeyboardEvent, keys: Keys, move: MoveFn, key: Key, grab: Grab): boolean | undefined {
  if (event.key === keys.cancel) {
    release(host, 'cancel');
    return true;
  }
  if (event.key === keys.drop) {
    release(host, 'drop');
    return true;
  }
  const delta = move(event.key);
  if (delta === undefined) return false;
  stepReorder(host, grab, key, delta);
  return true;
}

/** Ctrl+arrow moves and drops a row in one go. */
function ctrlMoveRow(host: ReorderHost, key: Key, delta: number): void {
  const from = indexOf(host, key);
  const to = from + delta;
  if (to < 0 || to >= rowsOf(host).length) {
    live(host, delta < 0 ? 'Already at the start' : 'Already at the end');
  } else {
    moveItem(host, key, to);
    say(host, 'drop', key);
    refocus(host, key, false);
  }
}

/** Picks up the row under the keyboard (single or block). */
function pickupRow(host: ReorderHost, key: Key): void {
  if (dataViewFeatures.isLocked?.(host, key)) {
    live(host, 'This item cannot be moved');
    return;
  }
  const carried = (
    dataViewFeatures.dragKeys as ((h: unknown, k: Key) => Key[]) | undefined
  )?.(host, key) ?? [key];
  grabs.set(host, {
    key: key,
    origin: indexOf(host, key),
    ...(carried.length > 1
      ? { keys: carried, before: [...rowsOf(host)] }
      : {}),
  });
  if (carried.length > 1) {
    live(
      host,
      `${carried.length} items picked up. Use arrow keys to move, Space to drop, Escape to cancel.`,
    );
    refocus(host, key, true);
    return;
  }
  say(host, 'pickup', key);
  refocus(host, key, true);
}

/** Capture-phase host keydown for keyboard reordering. True when consumed. */
export function handleReorderKeydown(
  host: ReorderHost,
  event: KeyboardEvent,
): boolean {
  const options = host.reorderOptions;
  if (!host.reorderable || options?.keyboardReorder === false) return false;
  if (event.isComposing || isSorted(host)) return false;
  const keys = { ...defaultKeys, ...options?.reorderKeys };
  const origin = event.composedPath()[0] as HTMLElement | undefined;
  if (origin && /^(INPUT|TEXTAREA|SELECT)$/.test(origin.tagName)) return false;
  const grab = grabs.get(host);
  const key = resolveReorderKey(host, event, grab);
  if (key === undefined) return false;
  const { handled, move, ctrl } = computeMoveForReorderKeydown(host, keys, event);
  if (grab) {
    return grabbedKeydown(host, event, keys, move, key as Key, grab) ? handled() : false;
  }
  // Ctrl/Cmd or Alt with an arrow moves the row at once, without picking it up.
  if (ctrl !== event.altKey && !event.shiftKey) {
    const delta = move(event.key);
    if (delta !== undefined) {
      ctrlMoveRow(host, key as Key, delta);
      return handled();
    }
  }
  if (
    (options?.keyScheme ?? 'space-arrows') === 'space-arrows' &&
    event.key === keys.pickup &&
    !ctrl
  ) {
    pickupRow(host, key as Key);
    return handled();
  }
  return false;
}


/** Computes rows for step for step. */
function computeRowsForStep(host: ReorderHost, delta: number, key: Key | null) {
  const rows = rowsOf(host);
  const dir = delta < 0 ? -1 : 1;
  let to = indexOf(host, key as Key) + delta;
  let refusal: string | undefined;
  while (to >= 0 && to < rows.length) {
    const verdict = dataViewFeatures.evalDrop?.(
      host,
      [key as Key],
      rows[to]![host.keyField] as Key,
      dir > 0 ? 'after' : 'before',
      true
    );
    if (!verdict || verdict.allowed) break;
    refusal = verdict.reason ?? 'not allowed';
    to += dir;
  }
  return { to, rows, refusal };
}

/** Computes move for reorder keydown for reorderKeydown. */
function computeMoveForReorderKeydown(host: ReorderHost, keys: { pickup: string; drop: string; cancel: string; up: string; down: string; left: string; right: string; }, event: KeyboardEvent) {
  const move = (name: string): number | undefined => {
    const cols = columns(host);
    return name === keys.up
      ? -cols
      : name === keys.down
        ? cols
        : name === keys.left
          ? -1
          : name === keys.right
            ? 1
            : undefined;
  };
  const handled = (): true => {
    event.preventDefault();
    event.stopPropagation();
    return true;
  };
  const ctrl = event.ctrlKey || event.metaKey;
  return { handled, move, ctrl };
}

/** Loses focus while grabbed: cancel and restore. */
export function reorderFocusOut(host: ReorderHost, event: FocusEvent): void {
  const grab = grabs.get(host);
  if (!grab) return;
  const next = event.relatedTarget as Node | null;
  if (next && host.shadowRoot?.contains(next)) return;
  release(host, 'cancel');
}


registerDataViewFeatures({
  reorderKeydown: handleReorderKeydown,
  reorderFocusOut: reorderFocusOut,
  isGrabbed: isGrabbed,
});

// The old name stays importable.
export { handleReorderKeydown as reorderKeydown };
