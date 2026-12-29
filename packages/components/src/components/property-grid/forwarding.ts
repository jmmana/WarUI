/**
 * Methods that only pass the call to the grid code are declared `abstract` in
 * the API classes (types and docs) and made here from their names, which is
 * much smaller than one body each. The code is in `forwarded-methods.ts`.
 */
import type * as Grid from './features/grid.js';

type Call = (target: unknown, ...args: unknown[]) => unknown;

/** The protected methods of the element that a forwarder uses. */
interface Forwarder {
  handle(
    run: (grid: typeof Grid, context: Grid.GridContext) => unknown,
    fallback: unknown,
  ): Promise<unknown>;
  getFromGrid(
    read: (grid: typeof Grid, host: unknown) => unknown,
    fallback: unknown,
  ): unknown;
}

const getCall = (grid: typeof Grid, name: string) =>
  (grid.api as unknown as Record<string, Call>)[name]!;

/** Loads the grid, then runs; resolves `fallback` when it cannot load. */
const createLater = (name: string, fallback: () => unknown) =>
  function (this: Forwarder, ...args: unknown[]) {
    return this.handle(
      (grid, context) => getCall(grid, name)(context, ...args),
      fallback(),
    );
  };

/** The same for a method that returns nothing. */
const createUnawaited = (name: string) => {
  const run = createLater(name, () => undefined);
  return function (this: Forwarder, ...args: unknown[]): void {
    void run.apply(this, args);
  };
};

/** Answers at once; `fallback` before the grid is there. */
const createNow = (name: string, fallback: () => unknown) =>
  function (this: Forwarder, ...args: unknown[]) {
    return this.getFromGrid(
      (grid, host) => getCall(grid, name)(host, ...args),
      fallback(),
    );
  };

/** Puts the forwarders on the prototype, with the flags of class methods. */
export function applyForwarding(prototype: object): void {
  const add = (names: string, create: (name: string) => object) => {
    for (const name of names.split(' ')) {
      Object.defineProperty(prototype, name, {
        configurable: true,
        writable: true,
        value: create(name),
      });
    }
  };
  add(
    'goTo setSortMode removeProperty setState apply reset focusProperty ' +
      'beginTransaction commitTransaction rollbackTransaction addProperty ' +
      'setValue setProperty undo redo transaction expandToPath setSchema ' +
      'importHistory resetToDefault revertToOriginal resetAll ' +
      'resetCategory applyPatch updateSource resolveConflict ' +
      'replaceData enableUnloadGuard clearFocus toggleDescriptionPanel ' +
      'focusDescriptionPanel',
    (name) => createLater(name, () => false),
  );
  add(
    'patchDescriptor addDescriptor removeDescriptor beginUpdate endUpdate ' +
      'setDescriptors expandCategory collapseCategory expandAll collapseAll ' +
      'clearHistory setModifiedFilter',
    (name) => createLater(name, () => undefined),
  );
  add('validate', (name) => createLater(name, () => []));
  add('refresh retryLoad retryDescriptorLoad discard', createUnawaited);
  add(
    'getDiff markClean getProperty getDefaultValue getOriginalValue ' +
      'acceptChanges markDirty refreshDefaults getChanges getNonDefaultValues getResetResult getChangeSummary',
    (name) => createNow(name, () => undefined),
  );
  add(
    'isInTransaction hasDefault isNonDefault isPathDirty isExplicitlySet',
    (name) => createNow(name, () => false),
  );
  add(
    'getHistory getResolvedDescriptors getDirtyPaths getNonDefaultPaths getConflicts',
    (name) => createNow(name, () => []),
  );
  add('getHistoryLength', (name) => createNow(name, () => 0));
  add('getSortMode', (name) => createNow(name, () => 'declaration'));
  add('getFocusedProperty', (name) => createNow(name, () => undefined));
}
