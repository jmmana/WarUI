/** What a validator of the app answers, as results. */
import { devWarn } from '../../base/dev-warn.js';
import type { Core } from './api-core.js';
import { getState } from './grid-state.js';
import type { PropertyRow } from './property-row.js';
import { getWords, type TextSource } from './validation-text.js';
import { type WarValidationOptions } from './validation-options.js';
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
  /** What started the run that is being made. */
  reason?: string;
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
export const getObject = (core: Core): object =>
  getState(core.grid).targets[0]!;

/** What a validator is told. */
export function createContext(
  { core, source }: Pick<Run, 'core' | 'source'>,
  path: string,
  descriptor: object,
  trigger: string,
): Rule.WarValidationContext {
  const locale = source.options.locale ?? source.locale();
  return {
    propertyPath: path,
    object: getObject(core),
    descriptor,
    trigger,
    locale,
  };
}

/** A predicate of the app; one that throws counts as false. */
export function isTrue(
  predicate: ((object: never) => boolean) | undefined,
  object: object,
  unset: boolean,
): boolean {
  if (!predicate) return unset;
  try {
    return predicate(object as never);
  } catch (error) {
    devWarn(
      'war-property-grid',
      `A validation predicate threw: ${String(error)}`,
      true,
    );
    return false;
  }
}

type Single = Exclude<
  Rule.WarValidationAnswer,
  string | readonly unknown[] | null | undefined
>;

/** What a validator answered, as a list of results. */
export function formatAnswer(
  answer: Rule.WarValidationAnswer,
  ruleId: string,
): (Single & { ruleId: string })[] {
  if (!answer) return [];
  const list =
    typeof answer === 'string' ? [{ message: answer }] : [answer].flat();
  return (list as Single[]).map((one) => ({
    ...one,
    ruleId: one.ruleId ?? ruleId,
  }));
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
    return [
      {
        ruleId: 'validatorException',
        severity: 'error',
        path,
        source: 'local',
        gate: [path],
        text,
      },
    ];
  };
  try {
    const answer = validator();
    if (
      typeof (answer as unknown as PromiseLike<unknown> | undefined)?.then ===
      'function'
    ) {
      (answer as unknown as Promise<unknown>).catch(() => undefined);
      return failed(
        new TypeError('A validator returned a Promise: use asyncValidators.'),
      );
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
export function getOwn(row: PropertyRow, path: string): Item[] {
  if (!row.message) return [];
  const message = row.message;
  return [
    {
      ruleId: 'constraint',
      severity: 'error',
      path,
      source: 'local',
      gate: [path],
      text: () => message,
    },
  ];
}

/** Puts an item with those of its path. */
export const applyItem = (found: Found, item: Item): void => {
  const list = found.get(item.path);
  if (list) list.push(item);
  else found.set(item.path, [item]);
};
