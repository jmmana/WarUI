/** `beforeChange` and `change`, over the hook and the event of the grid. */
import type { Core } from './api-core.js';
import { getMessage } from './property-commit.js';
import type { ChangeDecision, ProposedChange } from './property-grid-types.js';
import type { WarPropertyKey } from './property-grid-types.js';

type Hook = (
  change: ProposedChange,
) => ChangeDecision | PromiseLike<ChangeDecision>;

const formatKeys = (core: Core, path: readonly WarPropertyKey[]): string =>
  core.format(
    path.map((key) =>
      String(
        typeof key === 'object' ? (key as { mapKey: unknown }).mapKey : key,
      ),
    ),
  );

export function createChanges(core: Core) {
  const { grid, emitter } = core;
  /** Paths whose value a handler replaced. */
  const replaced = new Set<string>();
  let previous: Hook | undefined;

  function dispatch(change: ProposedChange) {
    if (!emitter.has('beforeChange')) return previous?.(change);
    const path = formatKeys(core, change.path);
    const waits: PromiseLike<unknown>[] = [];
    let value = change.next;
    const event = emitter.emit('beforeChange', {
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
    const decide = () => {
      if (event.defaultPrevented) return refused();
      const isNew = !Object.is(value, change.next);
      const message =
        isNew && getMessage(core.context(), core.getKeys(path)!, value);
      if (message) return { reject: message };
      if (isNew) replaced.add(path);
      const answer = previous?.({ ...change, next: value });
      const keep = isNew ? { value } : undefined;
      if (typeof (answer as PromiseLike<unknown>)?.then === 'function')
        return (answer as PromiseLike<ChangeDecision>).then((later) =>
          later === undefined || later === 'accept' ? keep : later,
        );
      return answer === undefined || answer === 'accept'
        ? keep
        : (answer as ChangeDecision);
    };
    if (!waits.length || event.defaultPrevented) return decide();
    return Promise.all(waits).then(
      (answers) => (answers.includes(false) ? refused() : decide()),
      refused,
    );
  }

  /** Stays in front of the hook of the app, also one set later. */
  function install(): void {
    if (grid.beforeChange === (dispatch as unknown)) return;
    previous = grid.beforeChange as Hook | undefined;
    grid.beforeChange = dispatch as never;
  }

  function onValueChange(event: Event): void {
    const { records, source } = (event as CustomEvent).detail;
    for (const record of records) {
      const path = formatKeys(core, record.path);
      const transformed = replaced.delete(path);
      if (core.options.isEqual?.(record.prev, record.next, path)) continue;
      emitter.emit('change', {
        path,
        source: core.valueSource || source,
        oldValue: record.prev,
        newValue: record.next,
        transformed,
        batchId: record.batchId,
      });
    }
  }

  install();
  grid.addEventListener('war-value-change', onValueChange);
  core.add({
    drawn: install,
    destroyed: () => {
      if (grid.isConnected) return;
      grid.beforeChange = previous as never;
    },
  });
}
