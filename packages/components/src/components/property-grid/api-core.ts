/** What the parts of `createPropertyGridApi` share: the grid and its draws. */
import { createEmitter } from './api-events.js';
import { createContext, type GridContext } from './features/grid.js';
import { getState } from './grid-state.js';
import { formatPath, parsePath } from './object-path.js';
import { createRows } from './property-rows.js';
import type { GridRow } from './property-row.js';
import type { WarPropertyGridApiOptions } from './api-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

type Proposal = import('./property-grid-types.js').ProposedChange;
type Decided = import('./property-grid-types.js').ChangeDecision | undefined;
export type ChangeAnswer = Decided | PromiseLike<Decided>;

export interface ChangeGuard {
  /** True when it has to be asked before the grid's own rules. */
  readonly isFirst: () => boolean;
  readonly apply: (
    change: Proposal,
    previous: (change: Proposal) => ChangeAnswer,
  ) => ChangeAnswer;
}

interface Hooks {
  /** Before the rows are built. */
  readonly before?: () => void;
  readonly drawn?: () => void;
  readonly destroyed?: () => void;
}

/** The draws of the grid, told to each part. */
function createController(
  grid: WarPropertyGrid,
  hooks: readonly Hooks[],
  clear: () => void,
) {
  return {
    hostUpdate: () => hooks.forEach((hook) => hook.before?.()),
    hostUpdated: () => hooks.forEach((hook) => hook.drawn?.()),
    hostDisconnected: () => {
      hooks.forEach((hook) => hook.destroyed?.());
      // A grid that was only moved is back by now.
      queueMicrotask(() => {
        if (!grid.isConnected) clear();
      });
    },
  };
}

/** Reading the rows and the elements that show them. */
function createReaders(grid: WarPropertyGrid) {
  const context = (): GridContext =>
    getState(grid).context ?? createContext(grid, undefined);
  return {
    context,
    rows: (all = true): GridRow[] =>
      createRows({
        ...context(),
        state: getState(grid),
        all,
        cycleDepth: Math.min(grid.maxDepth, 10),
      }),
    /** True once there are objects and a draw. */
    isReady: () => getState(grid).targets.length > 0,
    getKeys: (path: string) => parsePath(path, grid.pathSyntax),
    format: (keys: readonly string[]) => formatPath(keys, grid.pathSyntax),
    scroller: () => grid.renderRoot.querySelector<HTMLElement>('.scroller'),
    element: (id: string) =>
      [...grid.renderRoot.querySelectorAll<HTMLElement>('[data-row]')].find(
        (one) => one.dataset.row === id,
      ),
    /** The next draw, with the rows the grid makes after it. */
    async draw(): Promise<void> {
      grid.requestUpdate();
      await grid.updateComplete;
      // The grid moves the focus after its own draw.
      await new Promise((done) => setTimeout(done));
    },
  };
}

/** What the parts share: the grid, the events and the hooks of its draws. */
export function createCore(
  grid: WarPropertyGrid,
  options: WarPropertyGridApiOptions,
) {
  const hooks: Hooks[] = [];
  const emitter = createEmitter(grid);
  const controller = createController(grid, hooks, emitter.clear);
  grid.addController(controller);
  return {
    ...createReaders(grid),
    grid,
    options,
    emitter,
    /** True while `stateChange` runs, and after a `setState` made then. */
    emitting: false,
    nested: false,
    /** What the write made now says it comes from. */
    valueSource: '',
    /** The rules of `validation`, asked around the listeners of a change. */
    guard: undefined as ChangeGuard | undefined,
    /** Who the next change seen comes from. */
    source: 'user',
    /** What opens or closes rows now, when it is not the user. */
    trigger: '' as '' | 'api' | 'restore',
    add: (hook: Hooks) => void hooks.push(hook),
    destroy(): void {
      hooks.forEach((hook) => hook.destroyed?.());
      grid.removeController(controller);
      emitter.clear();
    },
  };
}

export type Core = ReturnType<typeof createCore>;
