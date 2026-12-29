/** What the validation of one grid keeps: results, gating and pending checks. */
import type { Core } from './api-core.js';
import {
  applyCheck,
  closeCheck,
  closeChecks,
  type Checks,
} from './validation-async.js';
import { type External } from './validation-external.js';
import { computeFound, getRules } from './validation-run.js';
import {
  getRows,
  type Found,
  type Item,
  type Run,
  isTrue,
  getObject,
} from './validation-answers.js';
import { getTargets, getValue } from './validation-set-rules.js';
import { isEmptyValue } from './validation-rules.js';
import { type WarValidationOptions } from './validation-options.js';
import {
  type WarValidationResult,
  type WarValidationTrigger,
} from './validation-rule-types.js';
import { getState } from './grid-state.js';
import type { WarPropertyValidator } from './api-types.js';

export interface Engine {
  readonly core: Core;
  readonly options: WarValidationOptions;
  /** Checks by path that only `validate` runs. */
  readonly validators: Readonly<Record<string, WarPropertyValidator>>;
  readonly run: Run;
  readonly checks: Checks;
  readonly emit: (
    type: string,
    detail: Record<string, unknown>,
  ) => { defaultPrevented: boolean };
  /** Values typed or refused, by path. */
  readonly overrides: Map<string, unknown>;
  /** Paths whose refused draft is in the editor. */
  readonly blocked: Set<string>;
  /** What the last run of each path said. */
  readonly shown: Found;
  external: External[];
  /** Results of the async object check. */
  server: Item[];
  readonly touched: Set<string>;
  readonly initial: Map<string, unknown>;
  isSubmitted: boolean;
  /** Grows with each written value. */
  version: number;
  /** The draw of the messages, the banner and the summary. */
  redraw: () => void;
}

export const SEVERITY_ORDER = { error: 0, warning: 1, info: 2 } as const;

/** The severities that stop a value. */
export const getBlocking = ({ options }: Engine): readonly string[] =>
  options.blockingSeverities ?? ['error'];

/** True when the value differs from the first one. */
export const isDirtyPath = (engine: Engine, path: string): boolean =>
  engine.initial.has(path) &&
  !Object.is(engine.initial.get(path), getValue(engine.run, path));

/** The descriptor of the row of a path. */
export const getDescriptor = (engine: Engine, path: string) =>
  getRows(engine.core).find((row) => engine.core.format(row.path) === path)
    ?.descriptor;

/** The trigger of a path; after an error, `revalidateTrigger` takes over. */
export function getTrigger(engine: Engine, path: string): WarValidationTrigger {
  const trigger =
    getDescriptor(engine, path)?.validationTrigger ??
    engine.options.validationTrigger ??
    'commit';
  const hasShown = engine.shown.get(path)?.length;
  return hasShown && trigger !== 'manual'
    ? (engine.options.revalidateTrigger ?? trigger)
    : trigger;
}

/** True when the user may see the result now. */
export function isAllowed(engine: Engine, item: Item): boolean {
  if (item.severity === 'info' && engine.options.showInfo === false)
    return false;
  const when = engine.options.showErrorsWhen ?? 'always';
  if (
    when === 'always' ||
    engine.isSubmitted ||
    !['local', 'async'].includes(item.source)
  )
    return true;
  if (when === 'touched')
    return item.gate.some((path) => engine.touched.has(path));
  if (when === 'dirty')
    return item.gate.some((path) => isDirtyPath(engine, path));
  return false;
}

const getExternal = (engine: Engine): Item[] =>
  engine.external.map((one) => one.item);

/** Results by path: external, then async, then the rules, worst first. */
function createMerged(engine: Engine, local: Found): Found {
  const merged: Found = new Map();
  const add = (item: Item) =>
    merged.set(item.path, [...(merged.get(item.path) ?? []), item]);
  [...local.values()].flat().forEach(add);
  for (const job of engine.checks.jobs.values()) job.items?.forEach(add);
  [...engine.server, ...getExternal(engine)].forEach(add);
  for (const list of merged.values())
    list.sort(
      (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity],
    );
  return merged;
}

/** Puts the paths in the order of the grid, the object first. */
function createOrdered(engine: Engine, found: Found): Item[] {
  const order = [
    '',
    ...getRows(engine.core).map((row) => engine.core.format(row.path)),
  ];
  const rank = new Map(order.map((path, index) => [path, index]));
  return [...found.keys()]
    .sort(
      (a, b) => (rank.get(a) ?? order.length) - (rank.get(b) ?? order.length),
    )
    .flatMap((path) => found.get(path)!);
}

/** What is on screen, in grid order. */
export const getVisible = (engine: Engine): Item[] =>
  createOrdered(engine, createMerged(engine, engine.shown)).filter((item) =>
    isAllowed(engine, item),
  );

/** What holds now, shown or not. */
export const computeAll = (engine: Engine): Item[] =>
  createOrdered(engine, createMerged(engine, computeFound(engine.run)));

/** An item as the public result, in the locale of now. */
export const formatResult = (item: Item): WarValidationResult => ({
  ruleId: item.ruleId,
  severity: item.severity,
  path: item.path || null,
  source: item.source,
  message: item.text(),
  ...(item.relatedPaths && { relatedPaths: item.relatedPaths }),
});

const isRelated = (a: string, b: string): boolean =>
  a.startsWith(`${b}.`) || a.startsWith(`${b}[`);

/** The paths a run of `paths` also has to bring up to date. */
function computeAffected(
  engine: Engine,
  paths: readonly string[],
  found: Found,
): Set<string> {
  const all = new Set(['', ...paths]);
  for (const rule of engine.options.crossPropertyRules ?? [])
    if (rule.dependsOn.some((path) => paths.includes(path)))
      getTargets(rule).forEach((target) => all.add(target));
  for (const path of [...found.keys(), ...engine.shown.keys()]) {
    const gate = [
      ...(found.get(path) ?? []),
      ...(engine.shown.get(path) ?? []),
    ].flatMap((item) => item.gate);
    const isNear = paths.some(
      (one) => isRelated(one, path) || isRelated(path, one),
    );
    if (isNear || gate.some((one) => paths.includes(one))) all.add(path);
  }
  // A predicate reads the object: any change may turn it.
  const rows = getRows(engine.core);
  for (const row of rows) {
    const rules = getRules(row, rows);
    if (rules?.when || rules?.requiredWhen)
      all.add(engine.core.format(row.path));
  }
  return all;
}

/** The async validators of a path, and at submit those of the options. */
function getAsync(engine: Engine, path: string, isSubmit: boolean) {
  const rows = getRows(engine.core);
  const row = rows.find((one) => engine.core.format(one.path) === path);
  if (!row) return undefined;
  const rules = getRules(row, rows);
  const validators = [...(rules?.asyncValidators ?? [])];
  const own = isSubmit ? engine.validators[path] : undefined;
  if (own)
    validators.push((value, context, signal) =>
      Promise.resolve(own(value, context.object, { signal })),
    );
  return { rules, validators, descriptor: row.descriptor };
}

/** Starts, keeps or drops the slow check of a path. */
export function applyAsync(
  engine: Engine,
  path: string,
  found: Found,
  isSubmit = false,
): void {
  const asked = getAsync(engine, path, isSubmit);
  if (!asked?.validators.length) return;
  if (!isTrue(asked.rules?.when, getObject(engine.core), true))
    return closeCheck(engine.checks, path);
  const value = getValue(engine.run, path);
  const hasErrors = found
    .get(path)
    ?.some((item) => getBlocking(engine).includes(item.severity));
  const isSkipped = hasErrors && engine.options.asyncRunsAfterSync !== false;
  if (isSkipped || isEmptyValue(value, asked.rules ?? {}))
    return closeCheck(engine.checks, path);
  const debounce = isSubmit ? 0 : (asked.rules?.asyncDebounceMs ?? 0);
  void applyCheck(engine.checks, {
    path,
    value,
    validators: asked.validators,
    descriptor: asked.descriptor,
    debounce,
  });
}

/** Runs the rules and shows the answer on the paths asked for. */
export function applyRun(
  engine: Engine,
  paths: readonly string[] | 'all',
  reason: string,
): Found {
  engine.run.reason = reason;
  const found = computeFound(engine.run);
  engine.run.reason = undefined;
  const isAll = paths === 'all';
  if (isAll) engine.shown.clear();
  const affected = isAll
    ? new Set(found.keys())
    : computeAffected(engine, paths, found);
  for (const path of affected) {
    const list = found.get(path);
    if (list?.length) engine.shown.set(path, list);
    else engine.shown.delete(path);
  }
  const asked = isAll
    ? getRows(engine.core).map((row) => engine.core.format(row.path))
    : paths;
  if (reason !== 'initial')
    for (const path of asked)
      applyAsync(engine, path, found, reason === 'submit');
  engine.emit('validationRun', { path: isAll ? '' : (paths[0] ?? ''), reason });
  engine.redraw();
  return found;
}

/** Forgets what belongs to the object that was there before. */
export function applyReset(engine: Engine): void {
  // A commit that waits for the old object is dropped with it.
  closeChecks(engine.checks);
  engine.shown.clear();
  engine.server = [];
  engine.external = [];
  engine.touched.clear();
  engine.initial.clear();
  engine.overrides.clear();
  engine.blocked.clear();
  engine.isSubmitted = false;
  for (const row of getRows(engine.core))
    engine.initial.set(engine.core.format(row.path), row.value);
}

/** Drops refused values whose draft is gone. */
export function applyPruned(engine: Engine): void {
  const { drafts } = getState(engine.core.grid);
  for (const path of [...engine.blocked]) {
    if (drafts.has(JSON.stringify(engine.core.getKeys(path)))) continue;
    engine.blocked.delete(path);
    engine.overrides.delete(path);
    if (engine.shown.has(path)) applyRun(engine, [path], 'cancel');
  }
}
