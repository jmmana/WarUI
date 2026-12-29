/** `beforeChange` and `change`, over the hook and the event of the grid. */
import type { Core } from './api-core.js';
import type {
  ChangeDecision,
  ChangeRecord,
  ProposedChange,
  WarPropertyKey,
} from './property-grid-types.js';

type Answer = ChangeDecision | PromiseLike<ChangeDecision> | undefined;
type Hook = (
  change: ProposedChange,
) => ChangeDecision | PromiseLike<ChangeDecision>;

interface Bridge {
  readonly core: Core;
  /** Paths whose value a handler replaced. */
  readonly replaced: Set<string>;
  /** The hook of the app. */
  previous?: Hook | undefined;
}

/** A path of keys as text; a map entry is named by its key. */
export const formatKeys = (
  core: Core,
  path: readonly WarPropertyKey[],
): string =>
  core.format(
    path.map((key) =>
      String(
        typeof key === 'object' ? (key as { mapKey: unknown }).mapKey : key,
      ),
    ),
  );

/** What the app's hook says of the value the handlers left. */
function resolveAnswer(
  bridge: Bridge,
  change: ProposedChange,
  value: unknown,
  path: string,
): Answer {
  const isNew = !Object.is(value, change.next);
  if (isNew) bridge.replaced.add(path);
  const answer = bridge.previous?.({ ...change, next: value });
  const keep = isNew ? { value } : undefined;
  if (typeof (answer as PromiseLike<unknown>)?.then === 'function')
    return (answer as PromiseLike<ChangeDecision>).then((later) =>
      later === undefined || later === 'accept' ? keep! : later,
    );
  return answer === undefined || answer === 'accept' ? keep : answer;
}

/** Runs the `beforeChange` listeners, then the hook of the app. */
function handleProposal(bridge: Bridge, change: ProposedChange): Answer {
  const { core } = bridge;
  if (!core.emitter.has('beforeChange')) return bridge.previous?.(change);
  const path = formatKeys(core, change.path);
  const waits: PromiseLike<unknown>[] = [];
  let value = change.next;
  const event = core.emitter.emit('beforeChange', {
    path,
    source: core.valueSource || change.source,
    oldValue: change.prev,
    get newValue() {
      return value;
    },
    reason: 'commit',
    setValue: (next: unknown) => void (value = next),
    waitUntil: (promise) => void waits.push(promise),
  });
  const refused = (): ChangeDecision => ({
    reject: core.context().text('propertyGridChangeCancelled'),
  });
  const decide = () =>
    event.defaultPrevented
      ? refused()
      : resolveAnswer(bridge, change, value, path);
  if (!waits.length || event.defaultPrevented) return decide();
  return Promise.all(waits).then(
    async (answers) => (answers.includes(false) ? refused() : await decide())!,
    refused,
  );
}

function emitChanges(bridge: Bridge, event: Event): void {
  const { core, replaced } = bridge;
  const { records, source } = (
    event as CustomEvent<{
      records: readonly ChangeRecord[];
      source: string;
    }>
  ).detail;
  for (const record of records) {
    const path = formatKeys(core, record.path);
    const transformed = replaced.delete(path);
    if (core.options.isEqual?.(record.prev, record.next, path)) continue;
    core.emitter.emit('change', {
      path,
      source: core.valueSource || source,
      oldValue: record.prev,
      newValue: record.next,
      transformed,
      batchId: record.batchId,
    });
  }
}

/** Puts the listeners in front of `beforeChange` and reports each write. */
export function createChanges(core: Core): void {
  const { grid, emitter } = core;
  const bridge: Bridge = { core, replaced: new Set() };
  const ask = (change: ProposedChange) => handleProposal(bridge, change);
  const dispatch = (change: ProposedChange) =>
    core.guard ? core.guard.apply(change, ask) : ask(change);
  // While it has listeners, it is asked before the rules.
  Object.defineProperty(dispatch, 'isFirst', {
    get: () => emitter.has('beforeChange') || Boolean(core.guard?.isFirst()),
  });
  // Also in front of a hook the app sets later.
  const setHook = (): void => {
    if (grid.beforeChange === dispatch) return;
    bridge.previous = grid.beforeChange;
    grid.beforeChange = dispatch as Hook;
  };
  setHook();
  grid.addEventListener('war-value-change', (event) =>
    emitChanges(bridge, event),
  );
  core.add({
    drawn: setHook,
    destroyed: () => {
      if (!grid.isConnected) grid.beforeChange = bridge.previous;
    },
  });
}
