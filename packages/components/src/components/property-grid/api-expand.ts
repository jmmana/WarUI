/** `beforeExpand` and `expand`, from what opens between two draws (F23). */
import type { Core } from './api-core.js';
import type { WarPropertyExpandEvent } from './api-event-types.js';
import { getState } from './grid-state.js';

type Trigger = WarPropertyExpandEvent['trigger'];

interface Seen {
  readonly core: Core;
  open: Set<string>;
  closed: Set<string>;
  temporary: Set<string>;
  started: boolean;
  /** How the user acted since the last draw, when they did. */
  input?: Trigger | undefined;
}

const INPUTS = ['keydown', 'pointerdown', 'click', 'dblclick'] as const;

const formatId = (core: Core, id: string): string =>
  id.startsWith('category:') ? id : core.format(JSON.parse(id) as string[]);

function createDetail(
  core: Core,
  id: string,
  expanded: boolean,
  trigger: Trigger,
) {
  const persistent = trigger !== 'search';
  const path = formatId(core, id);
  return { path, expanded, trigger, persistent, source: trigger };
}

function setKept({ grid }: Core, id: string, expanded: boolean): void {
  const state = getState(grid);
  if (id.startsWith('category:')) state.closed[expanded ? 'delete' : 'add'](id);
  else state.open[expanded ? 'add' : 'delete'](id);
  grid.requestUpdate();
}

/** Counts a node as already seen, so that the next draw says nothing. */
function setKnown(seen: Seen, id: string, expanded: boolean): void {
  const isCategory = id.startsWith('category:');
  const set = isCategory ? seen.closed : seen.open;
  set[expanded !== isCategory ? 'add' : 'delete'](id);
}

/** Keeps the node as it was while a handler loads what goes in it. */
function handleHold(
  seen: Seen,
  id: string,
  expanded: boolean,
  waits: PromiseLike<unknown>[],
  trigger: Trigger,
): void {
  const { core } = seen;
  setKept(core, id, !expanded);
  core.element(id)?.setAttribute('aria-busy', 'true');
  const done = () => core.element(id)?.removeAttribute('aria-busy');
  void Promise.all(waits).then(
    () => {
      done();
      setKept(core, id, expanded);
      setKnown(seen, id, expanded);
      core.emitter.emit('expand', createDetail(core, id, expanded, trigger));
    },
    (error: unknown) => {
      done();
      console.error('war-property-grid: a node could not be loaded.', error);
    },
  );
}

/** Asks `beforeExpand`, then tells `expand`. */
function emitExpand(
  seen: Seen,
  id: string,
  expanded: boolean,
  trigger: Trigger,
): void {
  const { core } = seen;
  const detail = createDetail(core, id, expanded, trigger);
  const waits: PromiseLike<unknown>[] = [];
  if (trigger !== 'restore') {
    const before = core.emitter.emit('beforeExpand', {
      ...detail,
      waitUntil: (promise) => void waits.push(promise),
    });
    if (before.defaultPrevented) return setKept(core, id, !expanded);
  }
  if (waits.length) return handleHold(seen, id, expanded, waits, trigger);
  core.emitter.emit('expand', detail);
}

/** What is in `a` and not in `b`, as changes of one kind. */
const getMissing = (
  a: ReadonlySet<string>,
  b: ReadonlySet<string>,
  expanded: boolean,
): [string, boolean][] =>
  [...a].filter((id) => !b.has(id)).map((id) => [id, expanded]);

function setSeen(seen: Seen): void {
  const state = getState(seen.core.grid);
  seen.open = new Set(state.open);
  seen.closed = new Set(state.closed);
}

function handleDraw(seen: Seen): void {
  const { core } = seen;
  const state = getState(core.grid);
  const trigger = core.trigger || seen.input || 'api';
  const changes = [
    ...getMissing(state.open, seen.open, true),
    ...getMissing(seen.open, state.open, false),
    ...getMissing(state.closed, seen.closed, false),
    ...getMissing(seen.closed, state.closed, true),
  ];
  seen.input = undefined;
  core.trigger = '';
  if (seen.started)
    for (const [id, expanded] of changes)
      emitExpand(seen, id, expanded, trigger);
  setSeen(seen);
}

/** What only a search holds open. */
function handleSearch(seen: Seen): void {
  const { core } = seen;
  const state = getState(core.grid);
  const now = new Set(
    (state.drawn ?? [])
      .filter(
        (row) =>
          row.kind === 'property' &&
          row.expandable &&
          row.expanded &&
          !state.open.has(row.id),
      )
      .map((row) => row.id),
  );
  for (const [id, expanded] of [
    ...getMissing(now, seen.temporary, true),
    ...getMissing(seen.temporary, now, false),
  ])
    core.emitter.emit('expand', createDetail(core, id, expanded, 'search'));
  seen.temporary = now;
}

/** Watches what opens and closes. */
export function createExpansion(core: Core): void {
  const seen: Seen = {
    core,
    open: new Set(),
    closed: new Set(),
    temporary: new Set(),
    started: false,
  };
  const onInput = (event: Event) => {
    seen.input = event.type === 'keydown' ? 'keyboard' : 'user';
  };
  for (const type of INPUTS)
    core.grid.renderRoot.addEventListener(type, onInput, true);
  core.add({
    before: () => handleDraw(seen),
    drawn: () => {
      // What the first draw opens is where it all starts.
      if (!seen.started && core.isReady()) {
        setSeen(seen);
        seen.started = true;
      }
      handleSearch(seen);
    },
  });
}
