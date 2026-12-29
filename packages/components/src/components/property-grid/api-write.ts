/** Writing one value from code, as an edit would (F12). */
import type { Core } from './api-core.js';
import { getRegion } from './binding.js';
import { applyHook } from './change-hook.js';
import { getPathDescriptor } from './host-descriptors.js';
import { getState } from './grid-state.js';
import { getPath } from './object-path.js';
import { applyValue, createEdit, getMessage } from './property-commit.js';
import { isReadOnlyPath } from './read-only.js';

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
function applySilently<T>(core: Core, run: () => T): T {
  const grid = core.grid as unknown as Record<string, unknown>;
  const kept = CALLBACKS.map((name) => grid[name]);
  CALLBACKS.forEach((name) => (grid[name] = undefined));
  grid['emit'] = () => new Event('silent');
  grid['dispatchEvent'] = () => true;
  try {
    return run();
  } finally {
    delete grid['emit'];
    delete grid['dispatchEvent'];
    CALLBACKS.forEach((name, i) => (grid[name] = kept[i]));
  }
}

/** The value now at these keys. */
export const getCurrent = (core: Core, keys: readonly string[]): unknown =>
  getPath(getState(core.grid).targets[0], keys);

/** The keys of a path that leads somewhere. */
export function getKeysThere(core: Core, path: string): string[] | undefined {
  const keys = core.getKeys(path);
  if (!keys) return undefined;
  if (getCurrent(core, keys) !== undefined) return keys;
  const id = JSON.stringify(keys);
  return core.rows().some((row) => row.id === id) ? keys : undefined;
}

/** Writes as an edit would, or with nobody listening. */
export function applyWrite(
  core: Core,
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

/** A text goes through the converter of the property. */
function getTyped(core: Core, keys: readonly string[], value: unknown) {
  const { converter } = getPathDescriptor(core.grid, keys);
  if (!converter || typeof value !== 'string') return value;
  return converter.parse(value, { locale: core.context().locale });
}

/** The row flashes; the focused one says its new value. */
async function renderChange(
  core: Core,
  keys: readonly string[],
): Promise<void> {
  await core.draw();
  const row = core.element(JSON.stringify(keys));
  if (!row) return;
  row.animate?.([{ opacity: 0.4 }, { opacity: 1 }], { duration: 400 });
  if (!row.contains((core.grid.renderRoot as ShadowRoot).activeElement)) return;
  const text = core.context().text('propertyGridUpdatedOutside', {
    name: keys.at(-1)!,
    value: String(getCurrent(core, keys)),
  });
  getRegion(core.grid).announce(text);
}

/** A refused value left its message; a cancelled one ran no rule. */
function getRefusal(
  core: Core,
  keys: readonly string[],
  applied: boolean,
): string {
  if (applied) return getMessage(core.context(), keys, getCurrent(core, keys));
  const id = JSON.stringify(keys);
  return getState(core.grid).drafts.get(id)?.message ?? '';
}

/** Writes one value by path and says how it went. */
export async function setValue(
  core: Core,
  path: string,
  value: unknown,
  options: SetValueOptions,
): Promise<SetValueResult> {
  const keys = getKeysThere(core, path);
  const refuse = (error: string): SetValueResult => ({
    applied: false,
    value: keys && getCurrent(core, keys),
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
  core.source = 'api';
  core.valueSource = options.source ?? '';
  const applied = await applyWrite(core, keys, typed, options);
  core.valueSource = '';
  const message =
    options.validate === false ? '' : getRefusal(core, keys, applied);
  core.grid.requestUpdate();
  if (applied && !options.silent) await renderChange(core, keys);
  const errors = message ? [message] : [];
  return { applied, value: getCurrent(core, keys), errors };
}
