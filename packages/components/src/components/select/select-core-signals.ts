import type { SelectCore, SelectCoreSnapshot } from './select-core.js';

/** Solid-style fine-grained signal over one slice; notifies only when that slice changed. */
export function selectSignal<TO, TV, S>(
  core: SelectCore<TO, TV>,
  slice: (s: SelectCoreSnapshot<TV>) => S,
) {
  let last = slice(core.getSnapshot());
  const effects = new Set<(value: S) => void>();
  core.subscribe(() => {
    const next = slice(core.getSnapshot());
    if (Object.is(next, last)) return;
    last = next;
    effects.forEach((effect) => effect(next));
  });
  return {
    get: () => last,
    effect: (fn: (value: S) => void) => effects.add(fn),
  };
}


/** Runs one script through several adapter factories and reports divergence. */
export function selectParityMatrix(
  adapters: Record<string, () => { run: (script: string[]) => string }>,
  script: string[],
) {
  const results = Object.fromEntries(
    Object.entries(adapters).map(([name, make]) => [name, make().run(script)]),
  );
  const reference = Object.values(results)[0];
  return {
    results,
    identical: Object.values(results).every((r) => r === reference),
  };
}


/** Deterministic ids; a supplied id always wins. */
export function selectCreateIds(prefix = 'war-select') {
  let counter = 0;
  return (supplied?: string) => {
    const base = supplied ?? `${prefix}-${(counter += 1)}`;
    return {
      trigger: `${base}-trigger`,
      listbox: `${base}-listbox`,
      option: (index: number) => `${base}-option-${index}`,
    };
  };
}
