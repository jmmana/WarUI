/** The `validation` of a property and what a rule says (PROP-A12). */

export type WarValidationSeverity = 'error' | 'warning' | 'info';

export type WarValidationTrigger = 'change' | 'blur' | 'commit' | 'manual';

/** One thing a rule says about a property, or about the object. */
export interface WarValidationResult {
  readonly ruleId: string;
  readonly severity: WarValidationSeverity;
  readonly message: string;
  /** Dot and index notation of `pathSyntax`; `null` for the whole object. */
  readonly path: string | null;
  /** `local`, or what `setErrors` named. */
  readonly source: string;
  readonly relatedPaths?: readonly string[];
}

export interface WarValidationContext {
  readonly propertyPath: string;
  readonly object: object;
  readonly descriptor: object;
  /** What started the run: `change`, `blur`, `commit`, `manual`, `initial`. */
  readonly trigger: string;
  readonly locale: string;
  readonly signal?: AbortSignal | undefined;
}

/** What a validator answers; nothing means valid. */
export type WarValidationAnswer =
  | string
  | {
      readonly message: string;
      readonly severity?: WarValidationSeverity;
      readonly ruleId?: string;
      readonly path?: string | null;
      readonly relatedPaths?: readonly string[];
    }
  | readonly {
      readonly message: string;
      readonly severity?: WarValidationSeverity;
      readonly ruleId?: string;
      readonly path?: string | null;
      readonly relatedPaths?: readonly string[];
    }[]
  | null
  | undefined;

export type WarRuleValidator = (
  value: never,
  context: WarValidationContext,
) => WarValidationAnswer;

export type WarRuleAsyncValidator = (
  value: never,
  context: WarValidationContext,
  signal: AbortSignal,
) => PromiseLike<WarValidationAnswer>;

export interface WarMessageParams {
  readonly label: string;
  readonly min?: unknown;
  readonly max?: unknown;
  readonly actual?: unknown;
}

/** A template with `{label}`, `{min}`, `{max}` and `{actual}`, or a function. */
export type WarValidationMessage =
  string | ((params: WarMessageParams, locale: string) => string);

export interface WarPropertyValidation {
  readonly required?: boolean;
  readonly requiredMessage?: string;
  readonly requiredWhen?: (object: never) => boolean;
  /** What counts as empty: `null`, `undefined`, `''`, `[]`, `whitespace`. */
  readonly emptyValues?: readonly (
    'null' | 'undefined' | '' | '[]' | 'whitespace'
  )[];
  readonly min?: number | Date;
  readonly max?: number | Date;
  readonly exclusiveMin?: boolean;
  readonly exclusiveMax?: boolean;
  readonly compare?: (a: never, b: never) => number;
  /** Tolerance of number bounds, for `0.1 + 0.2`. */
  readonly epsilon?: number;
  /** Anchors are the author's: `^...$` checks the whole value. */
  readonly pattern?: string | RegExp;
  readonly patternFlags?: string;
  readonly patternMessage?: string;
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly lengthMode?: 'codeUnits' | 'graphemes';
  /** Stops the input at `maxLength` and says what was cut. */
  readonly hardLimit?: boolean;
  /** Items of a collection differ, or differ by this key. */
  readonly unique?: boolean | string;
  readonly validators?: readonly WarRuleValidator[];
  readonly asyncValidators?: readonly WarRuleAsyncValidator[];
  readonly asyncDebounceMs?: number;
  /** Validators run before the built-in rules. */
  readonly validatorsFirst?: boolean;
  /** The severity of a rule, by rule id; `error` unset. */
  readonly severity?: Readonly<Record<string, WarValidationSeverity>>;
  /** The message of a rule, by rule id. */
  readonly messages?: Readonly<Record<string, WarValidationMessage>>;
  /** While false, no rule of the property says anything. */
  readonly when?: (object: never) => boolean;
  /** The paths the predicates and validators read. */
  readonly dependsOn?: readonly string[];
  readonly whenDependsOn?: readonly string[];
}
