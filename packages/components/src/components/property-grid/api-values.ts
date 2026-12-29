/** Single and bulk values by path, through the rules of the grid (F12, F13). */
import type { Core } from './api-core.js';
import {
  getKeysThere,
  getCurrent,
  setValue,
  applyWrite,
  WarPropertyPathError,
} from './api-write.js';
import { applyTransaction } from './batch.js';
import { getPathDescriptor } from './host-descriptors.js';
import { getState } from './grid-state.js';
import { createEdit } from './property-commit.js';
import { getValueMessage } from './property-validation.js';
import { createWritten } from './property-write.js';
import { isReadOnlyPath } from './read-only.js';

type Entries = readonly (readonly [string, unknown])[];

/** Throws `WarPropertyPathError`; `strict: false` answers nothing. */
function getValue(core: Core, path: string, strict: boolean): unknown {
  const keys = getKeysThere(core, path);
  if (!keys && strict) throw new WarPropertyPathError(path);
  return keys && getCurrent(core, keys);
}

/** The values of the visible properties, or of the paths given. */
function getValues(
  core: Core,
  paths?: readonly string[],
): Record<string, unknown> {
  const wanted =
    paths ??
    core
      .rows(false)
      .flatMap((row) =>
        row.kind === 'property' && row.type !== 'status'
          ? [core.format(row.path)]
          : [],
      );
  return Object.fromEntries(
    wanted.map((path) => [path, getValue(core, path, false)]),
  );
}

/** What each value breaks, with all of them in place. */
function getRefusals(core: Core, entries: Entries): Record<string, string> {
  const context = core.context();
  const { targets } = getState(core.grid);
  const found = entries.map(([path, value]) => ({
    path,
    value,
    keys: getKeysThere(core, path),
  }));
  const edits = found.flatMap(({ keys, value }) =>
    keys ? [createEdit(context, keys, value)] : [],
  );
  const draft = createWritten(targets[0]!, edits, 0, false, false);
  const getMessage = ({ path, value, keys }: (typeof found)[number]) => {
    if (!keys) return new WarPropertyPathError(path).message;
    if (isReadOnlyPath(context, keys))
      return context.text('propertyGridReadOnly');
    const descriptor = getPathDescriptor(core.grid, keys);
    return getValueMessage(value, descriptor, draft, context.text, path);
  };
  return Object.fromEntries(
    found
      .map((one) => [one.path, getMessage(one)] as const)
      .filter(([, message]) => message),
  );
}

/** Writes the checked values as one step. */
async function applyAll(
  core: Core,
  entries: Entries,
  source = '',
): Promise<boolean> {
  core.source = 'api';
  core.valueSource = source;
  const applied = await applyTransaction(core.context(), () => {
    // The whole batch was checked, against the values together.
    for (const [path, value] of entries)
      void applyWrite(core, core.getKeys(path)!, value, { validate: false });
  });
  core.valueSource = '';
  return applied;
}

/** One `changeBatch`; `atomic` applies all or nothing. */
async function setValues(
  core: Core,
  map: Readonly<Record<string, unknown>>,
  { atomic = false, source }: { atomic?: boolean; source?: string },
) {
  const entries = Object.entries(map);
  const errors = getRefusals(core, entries);
  const good = entries.filter(([path]) => !Object.hasOwn(errors, path));
  const skip = atomic && good.length < entries.length;
  const changes = good.map(([path, newValue]) => ({
    path,
    oldValue: getValue(core, path, false),
    newValue,
  }));
  const applied = !skip && (await applyAll(core, good, source));
  const changed = changes.filter((c) => !Object.is(c.oldValue, c.newValue));
  if (applied && changed.length) {
    core.emitter.emit('changeBatch', { changes: changed, source: 'api' });
    core.grid.dispatchEvent(
      new CustomEvent('war-change-batch', {
        detail: { changes: changed },
        bubbles: true,
      }),
    );
  }
  return { applied, changes: applied ? changed : [], errors };
}

/** The value methods of the API. */
export function createValues(core: Core) {
  return {
    getValue: (path: string, { strict = true } = {}) =>
      getValue(core, path, strict),
    setValue: (
      path: string,
      value: unknown,
      options: Parameters<typeof setValue>[3] = {},
    ) => setValue(core, path, value, options),
    getValues: (paths?: readonly string[]) => getValues(core, paths),
    setValues: (
      map: Readonly<Record<string, unknown>>,
      options: { atomic?: boolean; source?: string } = {},
    ) => setValues(core, map, options),
  };
}
