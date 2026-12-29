/** `beforeExpand` and `expand`, from what opens between two draws (F23). */
import type { Core } from './api-core.js';
import type { WarPropertyExpandEvent } from './api-event-types.js';
import { getState } from './grid-state.js';

type Trigger = WarPropertyExpandEvent['trigger'];

const INPUTS = ['keydown', 'pointerdown', 'click', 'dblclick'] as const;

export function createExpansion(core: Core) {
  const { grid, emitter } = core;
  let open = new Set<string>();
  let closed = new Set<string>();
  let temporary = new Set<string>();
  let started = false;
  /** How the user acted since the last draw, when they did. */
  let input: Trigger | undefined;

  const formatId = (id: string): string =>
    id.startsWith('category:') ? id : core.format(JSON.parse(id) as string[]);

  function setKept(id: string, expanded: boolean): void {
    const state = getState(grid);
    if (id.startsWith('category:'))
      state.closed[expanded ? 'delete' : 'add'](id);
    else state.open[expanded ? 'add' : 'delete'](id);
    grid.requestUpdate();
  }

  /** Keeps the node as it was while a handler loads what goes in it. */
  function hold(
    id: string,
    expanded: boolean,
    waits: PromiseLike<unknown>[],
    trigger: Trigger,
  ): void {
    setKept(id, !expanded);
    core.element(id)?.setAttribute('aria-busy', 'true');
    const done = () => core.element(id)?.removeAttribute('aria-busy');
    void Promise.all(waits).then(
      () => {
        done();
        setKept(id, expanded);
        (id.startsWith('category:') ? closed : open)[
          expanded !== id.startsWith('category:') ? 'add' : 'delete'
        ](id);
        emitter.emit('expand', {
          path: formatId(id),
          expanded,
          trigger,
          persistent: true,
          source: trigger,
        });
      },
      (error: unknown) => {
        done();
        console.error('war-property-grid: a node could not be loaded.', error);
      },
    );
  }

  function handle(id: string, expanded: boolean, trigger: Trigger): void {
    const detail = {
      path: formatId(id),
      expanded,
      trigger,
      persistent: true,
      source: trigger,
    };
    const waits: PromiseLike<unknown>[] = [];
    if (trigger !== 'restore') {
      const before = emitter.emit('beforeExpand', {
        ...detail,
        waitUntil: (promise) => void waits.push(promise),
      });
      if (before.defaultPrevented) return setKept(id, !expanded);
    }
    if (waits.length) return hold(id, expanded, waits, trigger);
    emitter.emit('expand', detail);
  }

  function check(): void {
    const state = getState(grid);
    const trigger = core.trigger || input || 'api';
    const changes: [string, boolean][] = [];
    for (const id of state.open) if (!open.has(id)) changes.push([id, true]);
    for (const id of open) if (!state.open.has(id)) changes.push([id, false]);
    for (const id of state.closed)
      if (!closed.has(id)) changes.push([id, false]);
    for (const id of closed)
      if (!state.closed.has(id)) changes.push([id, true]);
    input = undefined;
    if (changes.length) core.trigger = '';
    if (started)
      for (const [id, expanded] of changes) handle(id, expanded, trigger);
    open = new Set(state.open);
    closed = new Set(state.closed);
  }

  /** What only a search holds open. */
  function checkSearch(): void {
    const state = getState(grid);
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
    const tell = (id: string, expanded: boolean) =>
      emitter.emit('expand', {
        path: formatId(id),
        expanded,
        trigger: 'search',
        persistent: false,
        source: 'search',
      });
    for (const id of now) if (!temporary.has(id)) tell(id, true);
    for (const id of temporary) if (!now.has(id)) tell(id, false);
    temporary = now;
  }

  const onInput = (event: Event) => {
    input = event.type === 'keydown' ? 'keyboard' : 'user';
  };
  for (const type of INPUTS)
    grid.renderRoot.addEventListener(type, onInput, true);
  core.add({
    before: check,
    drawn: () => {
      // What the first draw opens is where it all starts.
      if (!started && core.isReady()) {
        const state = getState(grid);
        open = new Set(state.open);
        closed = new Set(state.closed);
        started = true;
      }
      checkSearch();
    },
  });
}
