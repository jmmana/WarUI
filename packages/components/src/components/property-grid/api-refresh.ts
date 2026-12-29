/** `refresh` that keeps what the user arranged and says what changed (F17). */
import type { Core } from './api-core.js';
import { getState } from './grid-state.js';
import { updateFromSource } from './refresh.js';

export interface RefreshOptions {
  /** `full` also rebuilds custom editors. */
  readonly mode?: 'values' | 'full';
  readonly paths?: readonly string[];
}

/** Makes the `refresh` of the API. */
export function createRefresh(core: Core) {
  const { grid } = core;

  const getValues = () =>
    new Map(
      (getState(grid).drawn ?? []).flatMap((row) =>
        row.kind === 'property' ? [[row.id, row.value] as const] : [],
      ),
    );

  const isUnder = (id: string, paths: readonly string[] | undefined) =>
    !paths ||
    paths.some((path) => {
      const keys = core.getKeys(path);
      return keys && id.startsWith(JSON.stringify(keys).slice(0, -1));
    });

  function renderFlash(id: string): void {
    core
      .element(id)
      ?.animate?.([{ opacity: 0.4 }, { opacity: 1 }], { duration: 400 });
  }

  /** Text being typed stays; the grid shows it met an outside value. */
  return async function refresh({
    mode = 'values',
    paths,
  }: RefreshOptions = {}) {
    const before = getValues();
    const nodes = new Map(getState(grid).nodes);
    for (const path of paths ?? [undefined]) updateFromSource(grid, path);
    if (mode === 'values')
      for (const [id, node] of nodes) getState(grid).nodes.set(id, node);
    await core.draw();
    const ids = [...getValues()]
      .filter(([id, value]) => isUnder(id, paths) && before.has(id))
      .filter(([id, value]) => !Object.is(before.get(id), value))
      .map(([id]) => id);
    ids.forEach(renderFlash);
    const changed = ids.map((id) => core.format(JSON.parse(id) as string[]));
    core.emitter.emit('refreshed', { changed, source: 'api' });
    grid.dispatchEvent(
      new CustomEvent('war-refreshed', { detail: { changed }, bubbles: true }),
    );
    return { changed };
  };
}
