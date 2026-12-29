/** Errors the app puts in from outside, such as a server answer (F22). */
import { getValue } from './validation-set-rules.js';
import { getRows, type Item, getObject } from './validation-answers.js';
import { getWords } from './validation-text.js';
import { closeCheck } from './validation-async.js';
import { type Engine } from './validation-engine.js';
import { type WarValidationSeverity } from './validation-rule-types.js';
import { getPath } from './object-path.js';

export interface WarExternalError {
  readonly path?: string | null;
  readonly message: string;
  readonly severity?: WarValidationSeverity;
  readonly ruleId?: string;
}

export interface WarSetErrorsOptions {
  /** `server` unset. */
  readonly source?: string;
  /** True unset. */
  readonly clearOnEdit?: boolean;
  /** `replace` drops what the same source said before. */
  readonly mode?: 'replace' | 'merge';
  readonly focusFirst?: boolean;
}

export interface External {
  item: Item;
  readonly clearOnEdit: boolean;
  /** The array item it was put on, so that it follows it. */
  readonly anchor?: { item: unknown; list: string[]; rest: string[] };
}

function createAnchor(
  engine: Engine,
  keys: readonly string[],
): External['anchor'] {
  const isIndex = keys.map((key, index) => {
    const parent = getPath(getObject(engine.core), keys.slice(0, index));
    return Array.isArray(parent) && /^\d+$/.test(key);
  });
  const at = isIndex.lastIndexOf(true);
  if (at < 0) return undefined;
  const item = getPath(getObject(engine.core), keys.slice(0, at + 1));
  if (typeof item !== 'object' || item === null) return undefined;
  return { item, list: keys.slice(0, at), rest: keys.slice(at + 1) };
}

/** Unknown paths are said about the whole object, with the raw path. */
export function createExternal(
  engine: Engine,
  error: WarExternalError,
  source: string,
  clearOnEdit: boolean,
): External {
  const rows = getRows(engine.core);
  const keys = error.path ? engine.core.getKeys(error.path) : undefined;
  const id = JSON.stringify(keys);
  const path = rows.some((row) => row.id === id)
    ? engine.core.format(keys!)
    : '';
  const isUnknown = !path && Boolean(error.path);
  const text = () =>
    isUnknown
      ? getWords(engine.run.source, 'UnknownPath', {
          path: error.path!,
          message: error.message,
        })
      : error.message;
  const item: Item = {
    ruleId: error.ruleId ?? 'external',
    severity: error.severity ?? 'error',
    path,
    source,
    gate: [path],
    text,
  };
  const anchor = path ? createAnchor(engine, keys!) : undefined;
  return { item, clearOnEdit, ...(anchor && { anchor }) };
}

/** Moves each error with its item; an item that is gone takes it along. */
export function applyAnchors(engine: Engine): void {
  engine.external = engine.external.flatMap((one) => {
    const { anchor } = one;
    if (!anchor) return [one];
    const list = getPath(getObject(engine.core), anchor.list);
    const index = Array.isArray(list) ? list.indexOf(anchor.item) : -1;
    if (index < 0) return [];
    const path = engine.core.format([
      ...anchor.list,
      String(index),
      ...anchor.rest,
    ]);
    return [{ ...one, item: { ...one.item, path, gate: [path] } }];
  });
}

/** An edit takes away the injected errors of its path and its stale check. */
export function applyEdited(engine: Engine, path: string): void {
  engine.external = engine.external.filter(
    (one) => !one.clearOnEdit || one.item.path !== path,
  );
  // What the server said about the whole object is old too.
  engine.server = engine.server.filter(
    (item) => item.path !== path && item.path !== '',
  );
  for (const [key, job] of engine.checks.jobs) {
    const isUnder = key.startsWith(`${path}.`) || key.startsWith(`${path}[`);
    if (key !== path && !isUnder) continue;
    if (!Object.is(job.value, getValue(engine.run, key)))
      closeCheck(engine.checks, key);
  }
}

/** Takes results away, all or those of a path and a source. */
export function closeErrors(
  engine: Engine,
  path?: string,
  source?: string,
): void {
  const isKept = (item: Item) =>
    (path !== undefined && item.path !== path) ||
    (source !== undefined && item.source !== source);
  engine.external = engine.external.filter((one) => isKept(one.item));
  engine.server = engine.server.filter(isKept);
  for (const [key, list] of engine.shown) {
    const left = list.filter(isKept);
    if (left.length) engine.shown.set(key, left);
    else engine.shown.delete(key);
  }
  for (const job of engine.checks.jobs.values())
    if (job.items) job.items = job.items.filter(isKept);
}
