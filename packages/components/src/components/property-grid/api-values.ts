/** Single and bulk values by path, through the rules of the grid (F12, F13). */
import type { Core } from './api-core.js';
import { applyTransaction } from './batch.js';
import { getRegion } from './binding.js';
import { applyHook } from './change-hook.js';
import { getPathDescriptor } from './host-descriptors.js';
import { getState } from './grid-state.js';
import { getPath } from './object-path.js';
import { applyValue, createEdit, getMessage } from './property-commit.js';
import { getValueMessage } from './property-validation.js';
import { createWritten } from './property-write.js';
import { isReadOnlyPath } from './read-only.js';
import type { WarPropertyChangeSource } from './property-grid-types.js';

export class WarPropertyPathError extends Error {
  constructor(readonly path: string) {
    super(`war-property-grid: there is no property at "${path}".`);
    this.name = 'WarPropertyPathError';
  }
}

export interface SetValueOptions {
  /** Writes with no event and no callback. */
  readonly silent?: boolean;
  /** `false` writes without asking the rules. */
  readonly validate?: boolean;
  /** Writes a read-only property. */
  readonly force?: boolean;
  /** What `change` says, for example `undo`. */
  readonly source?: string;
}

export interface SetValueResult {
  readonly applied: boolean;
  readonly value: unknown;
  readonly errors: readonly string[];
}

const CALLBACKS = [
  'beforeChange',
  'onValueChange',
  'onPropertyChange',
  'onArrayChange',
] as const;

/** Runs `write` with nobody listening. */
function applySilently<T>(core: Core, write: () => T): T {
  const grid = core.grid as unknown as Record<string, unknown>;
  const kept = CALLBACKS.map((name) => grid[name]);
  CALLBACKS.forEach((name) => (grid[name] = undefined));
  grid['emit'] = () => new Event('silent');
  grid['dispatchEvent'] = () => true;
  try {
    return write();
  } finally {
    delete grid['emit'];
    delete grid['dispatchEvent'];
    CALLBACKS.forEach((name, i) => (grid[name] = kept[i]));
  }
}

/** The keys of a path that leads somewhere. */
function getKeysThere(core: Core, path: string): string[] | undefined {
  const keys = core.getKeys(path);
  if (!keys) return undefined;
  const [target] = getState(core.grid).targets;
  if (getPath(target, keys) !== undefined) return keys;
  const id = JSON.stringify(keys);
  return core.rows().some((row) => row.id === id) ? keys : undefined;
}

/** A text goes through the converter of the property. */
function getTyped(core: Core, keys: readonly string[], value: unknown) {
  const { converter } = getPathDescriptor(core.grid, keys);
  if (!converter || typeof value !== 'string') return value;
  return converter.parse(value, { locale: core.context().locale });
}

export function createValues(core: Core) {
  const read = (keys: readonly string[]) =>
    getPath(getState(core.grid).targets[0], keys);

  /** Throws `WarPropertyPathError`; `strict: false` answers nothing. */
  function getValue(path: string, { strict = true } = {}): unknown {
    const keys = getKeysThere(core, path);
    if (!keys && strict) throw new WarPropertyPathError(path);
    return keys && read(keys);
  }

  function write(
    keys: readonly string[],
    value: unknown,
    { silent, validate = true }: SetValueOptions,
  ) {
    const context = core.context();
    const run = () =>
      validate
        ? applyValue(context, keys, value, 'api', undefined, true)
        : applyHook(
            context,
            { ...createEdit(context, keys, value), unrecorded: true },
            'api',
          );
    return silent ? applySilently(core, run) : run();
  }

  /** The row flashes; the focused one says its new value. */
  async function showChange(keys: readonly string[]): Promise<void> {
    await core.draw();
    const row = core.element(JSON.stringify(keys));
    if (!row) return;
    row.animate?.([{ opacity: 0.4 }, { opacity: 1 }], { duration: 400 });
    if (!row.contains((core.grid.renderRoot as ShadowRoot).activeElement))
      return;
    const text = core.context().text('propertyGridUpdatedOutside', {
      name: keys.at(-1)!,
      value: String(read(keys)),
    });
    getRegion(core.grid).announce(text);
  }

  async function setValue(
    path: string,
    value: unknown,
    options: SetValueOptions = {},
  ): Promise<SetValueResult> {
    const keys = getKeysThere(core, path);
    const refuse = (error: string): SetValueResult => ({
      applied: false,
      value: keys && read(keys),
      errors: [error],
    });
    if (!keys) return refuse(new WarPropertyPathError(path).message);
    if (!options.force && isReadOnlyPath(core.context(), keys))
      return refuse(core.context().text('propertyGridReadOnly'));
    let typed: unknown;
    try {
      typed = getTyped(core, keys, value);
    } catch {
      return refuse(core.context().text('propertyGridInvalid'));
    }
    const message =
      options.validate === false ? '' : getMessage(core.context(), keys, typed);
    core.source = 'api';
    core.valueSource = options.source ?? '';
    const applied = await write(keys, typed, options);
    core.valueSource = '';
    core.grid.requestUpdate();
    if (applied && !options.silent) await showChange(keys);
    return { applied, value: read(keys), errors: message ? [message] : [] };
  }

  /** The values of the visible properties, or of the paths given. */
  function getValues(paths?: readonly string[]): Record<string, unknown> {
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
      wanted.map((path) => [path, getValue(path, { strict: false })]),
    );
  }

  /** What each value breaks, with all of them in place. */
  function getErrors(entries: readonly (readonly [string, unknown])[]) {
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
    return found.map(({ path, value, keys }) => {
      if (!keys) return [path, new WarPropertyPathError(path).message];
      if (isReadOnlyPath(context, keys))
        return [path, context.text('propertyGridReadOnly')];
      const descriptor = getPathDescriptor(core.grid, keys);
      return [
        path,
        getValueMessage(value, descriptor, draft, context.text, path),
      ];
    }) as [string, string][];
  }

  /** One `changeBatch`; `atomic` applies all or nothing. */
  async function setValues(
    map: Readonly<Record<string, unknown>>,
    { atomic = false, source }: { atomic?: boolean; source?: string } = {},
  ) {
    const entries = Object.entries(map);
    const errors = Object.fromEntries(
      getErrors(entries).filter(([, message]) => message),
    );
    const good = entries.filter(([path]) => !Object.hasOwn(errors, path));
    const skip = atomic && good.length < entries.length;
    const changes = good.map(([path, newValue]) => ({
      path,
      oldValue: getValue(path, { strict: false }),
      newValue,
    }));
    core.source = 'api';
    core.valueSource = source ?? '';
    const applied =
      !skip &&
      (await applyTransaction(core.context(), () => {
        // The whole batch was checked above, against the values together.
        for (const [path, value] of good)
          void write(core.getKeys(path)!, value, { validate: false });
      }));
    core.valueSource = '';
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

  return { getValue, setValue, getValues, setValues };
}
