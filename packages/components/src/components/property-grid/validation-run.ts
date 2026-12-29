/** One pass of the sync rules over the rows: property, cross and object. */
import { devWarn } from '../../base/dev-warn.js';
import type { Core } from './api-core.js';
import { getState } from './grid-state.js';
import { getPath } from './object-path.js';
import type { PropertyRow } from './property-row.js';
import { computeBroken, computeRepeats, isEmptyValue } from './validation-rules.js';
import { formatBroken, getWords, type TextSource } from './validation-text.js';
import type { WarCrossRule, WarValidationOptions } from './validation-options.js';
import type * as Rule from './validation-rule-types.js';

/** A result whose words are made when read, in the locale of then. */
export interface Item {
  readonly ruleId: string;
  readonly severity: Rule.WarValidationSeverity;
  /** `''` is the whole object. */
  readonly path: string;
  readonly source: string;
  readonly relatedPaths?: readonly string[];
  /** Touching or changing one of these lets it show. */
  readonly gate: readonly string[];
  readonly text: () => string;
}

export type Found = Map<string, Item[]>;

export interface Run {
  readonly core: Core;
  readonly options: WarValidationOptions;
  readonly source: TextSource;
  /** Values typed or refused, not in the object. */
  readonly overrides: ReadonlyMap<string, unknown>;
  readonly emitError: (path: string, error: unknown) => void;
}

/** The property rows of the grid, closed ones too. */
export const getRows = (core: Core): PropertyRow[] =>
  core.rows().filter((row): row is PropertyRow => row.kind === 'property');

/** The object the rules read. */
export const getObject = (core: Core): object => getState(core.grid).targets[0]!;

/** What a validator is told. */
export function createContext(
  { core, source }: Pick<Run, 'core' | 'source'>,
  path: string,
  descriptor: object,
  trigger: string,
): Rule.WarValidationContext {
  const locale = source.options.locale ?? source.locale();
  return { propertyPath: path, object: getObject(core), descriptor, trigger, locale };
}

/** A predicate of the app; one that throws counts as false. */
export function isTrue(predicate: ((object: never) => boolean) | undefined, object: object, unset: boolean): boolean {
  if (!predicate) return unset;
  try {
    return predicate(object as never);
  } catch (error) {
    devWarn('war-property-grid', `A validation predicate threw: ${String(error)}`, true);
    return false;
  }
}

/** The rules of a row; an item also takes its collection's `itemValidation`. */
export function getRules(row: PropertyRow, rows: readonly PropertyRow[]): Rule.WarPropertyValidation | undefined {
  const own = row.descriptor.validation;
  if (!row.item) return own;
  const id = JSON.stringify(row.path.slice(0, -1));
  const shared = rows.find((one) => one.id === id)?.descriptor.itemValidation;
  return shared ? { ...shared, ...own } : own;
}

/** True when the field has to be filled with the object as it is. */
export const isRequiredNow = (rules: Rule.WarPropertyValidation, object: object): boolean =>
  isTrue(rules.when, object, true) &&
  (Boolean(rules.required) || isTrue(rules.requiredWhen, object, false));

type Single = Exclude<Rule.WarValidationAnswer, string | readonly unknown[] | null | undefined>;

/** What a validator answered, as a list of results. */
export function formatAnswer(answer: Rule.WarValidationAnswer, ruleId: string): (Single & { ruleId: string })[] {
  if (!answer) return [];
  const list = typeof answer === 'string' ? [{ message: answer }] : [answer].flat();
  return (list as Single[]).map((one) => ({ ...one, ruleId: one.ruleId ?? ruleId }));
}

function getBuiltins(run: Run, row: PropertyRow, path: string, value: unknown, rules: Rule.WarPropertyValidation): Item[] {
  const object = getObject(run.core);
  const isRequired = isRequiredNow(rules, object);
  return computeBroken(value, rules, isRequired).map(({ ruleId, key, params }) => {
    const own =
      (ruleId === 'required' ? rules.requiredMessage : ruleId === 'pattern' ? rules.patternMessage : undefined) ??
      rules.messages?.[ruleId];
    const values = { label: row.label, min: rules.min, max: rules.max, ...params };
    return {
      ruleId,
      path,
      source: 'local',
      severity: rules.severity?.[ruleId] ?? 'error',
      gate: [path, ...(rules.dependsOn ?? []), ...(rules.whenDependsOn ?? [])],
      text: () => formatBroken(run.source, key, values, own, ruleId),
    };
  });
}

/** Runs one function of the app and words what it says. */
export function applyValidator(
  run: Run,
  path: string,
  severity: Rule.WarValidationSeverity | undefined,
  validator: () => Rule.WarValidationAnswer,
): Item[] {
  const failed = (error: unknown): Item[] => {
    run.emitError(path, error);
    const own = run.options.validatorExceptionMessage;
    const text = () => own ?? getWords(run.source, 'Failed');
    return [{ ruleId: 'validatorException', severity: 'error', path, source: 'local', gate: [path], text }];
  };
  try {
    const answer = validator();
    if (typeof (answer as unknown as PromiseLike<unknown> | undefined)?.then === 'function') {
      (answer as unknown as Promise<unknown>).catch(() => undefined);
      return failed(new TypeError('A validator returned a Promise: use asyncValidators.'));
    }
    return formatAnswer(answer, 'custom').map((one) => ({
      ruleId: one.ruleId,
      severity: one.severity ?? severity ?? 'error',
      path: one.path === undefined ? path : (one.path ?? ''),
      source: 'local',
      ...(one.relatedPaths && { relatedPaths: one.relatedPaths }),
      gate: [path],
      text: () => one.message,
    }));
  } catch (error) {
    return failed(error);
  }
}

/** The grid's own message of the row, as one result. */
function getOwn(row: PropertyRow, path: string): Item[] {
  if (!row.message) return [];
  const message = row.message;
  return [{ ruleId: 'constraint', severity: 'error', path, source: 'local', gate: [path], text: () => message }];
}

function getRowItems(run: Run, row: PropertyRow, rows: readonly PropertyRow[]): Item[] {
  const path = run.core.format(row.path);
  const rules = getRules(row, rows);
  const isRefused = run.overrides.has(path);
  if (!rules) return getOwn(row, path);
  const object = getObject(run.core);
  if (!isTrue(rules.when, object, true)) return isRefused ? [] : getOwn(row, path);
  const value = isRefused ? run.overrides.get(path) : row.value;
  const builtins = getBuiltins(run, row, path, value, rules);
  const own = (rules.validators ?? []).flatMap((validator, index) =>
    applyValidator(run, path, rules.severity?.[`custom${index}`] ?? rules.severity?.['custom'], () =>
      validator(value as never, createContext(run, path, row.descriptor, 'validate')),
    ),
  );
  const list = rules.validatorsFirst ? [...own, ...builtins] : [...builtins, ...own];
  // Refused text is already the message of the row.
  return [...(isRefused ? [] : getOwn(row, path)), ...list];
}

const applyItem = (found: Found, item: Item): void => {
  const list = found.get(item.path);
  if (list) list.push(item);
  else found.set(item.path, [item]);
};

/** The value of a path, typed or written. */
export const getValue = (run: Run, path: string): unknown =>
  run.overrides.has(path)
    ? run.overrides.get(path)
    : getPath(getObject(run.core), run.core.getKeys(path) ?? []);

/** The paths that show the message of a cross rule. */
export function getTargets({ dependsOn, targets = 'all' }: WarCrossRule): readonly string[] {
  if (targets === 'first') return dependsOn.slice(0, 1);
  if (targets === 'last') return dependsOn.slice(-1);
  return targets === 'all' ? dependsOn : targets;
}

function applyCrossRules(run: Run, found: Found): void {
  for (const rule of run.options.crossPropertyRules ?? []) {
    const isSkipped = !rule.runWithEmpty && rule.dependsOn.some((path) => isEmptyValue(getValue(run, path), {}));
    if (isSkipped) continue;
    const object = { ...getObject(run.core) } as Record<string, unknown>;
    for (const [path, value] of run.overrides) if (path in object) object[path] = value;
    const items = applyValidator(run, '', rule.severity, () =>
      rule.validate(object as never, createContext(run, '', {}, 'cross')),
    );
    for (const target of getTargets(rule))
      for (const item of items)
        applyItem(found, { ...item, ruleId: rule.ruleId ?? 'cross', path: target, gate: rule.dependsOn });
  }
}

/** Items that repeat are flagged one by one too. */
function applyRepeats(run: Run, found: Found, rows: readonly PropertyRow[]): void {
  for (const row of rows) {
    const key = getRules(row, rows)?.unique;
    if (!key) continue;
    const path = run.core.format(row.path);
    const unique = found.get(path)?.find((one) => one.ruleId === 'unique');
    if (!unique) continue;
    for (const index of computeRepeats(row.value, key)) {
      const item = run.core.format([...row.path, String(index)]);
      applyItem(found, { ...unique, path: item, gate: [item, path] });
    }
  }
}

function applyObjectRules(run: Run, found: Found): void {
  const { objectValidators = [], objectRulesAlways, blockingSeverities = ['error'] } = run.options;
  const isBroken = [...found.values()].flat().some((one) => blockingSeverities.includes(one.severity));
  if (isBroken && !objectRulesAlways) return;
  for (const validator of objectValidators)
    for (const item of applyValidator(run, '', undefined, () =>
      validator(getObject(run.core) as never, createContext(run, '', {}, 'object')),
    ))
      applyItem(found, item);
}

/** All the sync rules say now, by path. */
export function computeFound(run: Run): Found {
  const found: Found = new Map();
  const rows = getRows(run.core);
  for (const row of rows) {
    if (row.hidden && !run.options.validateHidden) continue;
    for (const item of getRowItems(run, row, rows)) applyItem(found, item);
  }
  applyRepeats(run, found, rows);
  applyCrossRules(run, found);
  applyObjectRules(run, found);
  return found;
}

/** The paths that are part of a circle of dependencies, if there is one. */
export function computeCycle(graph: ReadonlyMap<string, readonly string[]>): string[] | undefined {
  const done = new Set<string>();
  const handleNode = (node: string, trail: string[]): string[] | undefined => {
    if (trail.includes(node)) return [...trail.slice(trail.indexOf(node)), node];
    if (done.has(node)) return undefined;
    for (const next of graph.get(node) ?? []) {
      const cycle = handleNode(next, [...trail, node]);
      if (cycle) return cycle;
    }
    done.add(node);
    return undefined;
  };
  for (const node of graph.keys()) {
    const cycle = handleNode(node, []);
    if (cycle) return cycle;
  }
  return undefined;
}

/** Warns of rules that depend on each other. */
export function emitCycles(run: Run): void {
  const rows = getRows(run.core);
  const graph = new Map<string, string[]>();
  const add = (from: string, to: readonly string[]) =>
    graph.set(from, [...(graph.get(from) ?? []), ...to.filter((one) => one !== from)]);
  for (const row of rows) {
    const rules = getRules(row, rows);
    const depends = [...(rules?.dependsOn ?? []), ...(rules?.whenDependsOn ?? [])];
    if (depends.length) add(run.core.format(row.path), depends);
  }
  for (const rule of run.options.crossPropertyRules ?? []) {
    const targets = getTargets(rule);
    const read = rule.dependsOn.filter((path) => !targets.includes(path));
    for (const target of targets) add(target, read);
  }
  const cycle = computeCycle(graph);
  if (cycle) devWarn('war-property-grid', `Validation rules depend on each other: ${cycle.join(' -> ')}.`, true);
}
