/** The built-in rules of a field (`fields[path].rules`) and what a check answers. */
export type WarFormSeverity = 'error' | 'warning' | 'info';

/** A message, or a function that writes it from the parameters. */
export type WarFormMessage =
  | string
  | ((
      params: Readonly<Record<string, unknown>>,
      at?: { path: string; locale: string },
    ) => string)
  /** A plural or select, as the built-in catalog writes them. */
  | {
      type: 'plural' | 'select';
      argument: string;
      variants: Readonly<Record<string, string>> & { other: string };
    };

/** Your own texts: undefined leaves the built-in one. */
export type WarFormMessageResolver = (
  key: string,
  params: Readonly<Record<string, unknown>>,
  field: string,
) => string | undefined;

/** One thing a check says about a field. */
export interface WarFormResult {
  /** The rule that answered, like `required`, or the key a validator gave. */
  key: string;
  message: string;
  /** What the message was built from, like `min`, `max` and `actual`. */
  params?: Readonly<Record<string, unknown>>;
  severity: WarFormSeverity;
}

/** What a validator may return for one problem. */
export type WarFormResultInput = string | Partial<WarFormResult>;

/** What a `when` reads. */
export interface WarFormConditionContext {
  values: Readonly<Record<string, unknown>>;
  path: string;
  getValue: (path: string) => unknown;
}

/** True while a rule or a validator is on; `validator.when` takes one too. */
export type WarFormCondition = (context: WarFormConditionContext) => boolean;

export interface WarFormRuleOptions {
  /** The rule is on only while this answers true. */
  when?: WarFormCondition;
  /** Replaces the built-in message; `{min}` and other parameters are filled in. */
  message?: WarFormMessage;
  /** `error` (default) blocks the submit; see `submitBlockingSeverities`. */
  severity?: WarFormSeverity;
  /** Where the rule runs among the others; its declared place when absent. */
  order?: number;
}

/** A limit: a value, or a function read at each check. */
export type WarFormBound =
  number | string | Date | (() => number | string | Date);

export interface WarFormRules {
  /** A text is the message. */
  required?:
    boolean | string | (WarFormRuleOptions & { trimWhitespace?: boolean });
  minLength?: number | (WarFormRuleOptions & { value: number });
  maxLength?: number | (WarFormRuleOptions & { value: number });
  length?: {
    when?: WarFormCondition;
    /** `code-units` (default) or `graphemes`, which counts an emoji as one. */
    countMode?: 'code-units' | 'graphemes';
    /** True by default: an empty value is left to `required`. */
    skipEmpty?: boolean;
    /** True by default: shows the count beside the field. */
    showCount?: boolean;
  };
  pattern?:
    | RegExp
    | string
    | (WarFormRuleOptions & {
        /** A regex, or its source (read with the `u` flag). */
        regex: RegExp | string;
        /** What the format is, in words; also shown as a hint. */
        description?: string;
        /** True by default: the whole value has to match. */
        fullMatch?: boolean;
      });
  min?: WarFormBound | (WarFormRuleOptions & { value: WarFormBound });
  max?: WarFormBound | (WarFormRuleOptions & { value: WarFormBound });
  range?: {
    when?: WarFormCondition;
    /** True makes the limits themselves invalid. */
    exclusive?: boolean;
    /** Read from the field and the limits when not given. */
    valueType?: 'number' | 'date';
    /** `day` by default. */
    granularity?: 'day' | 'minute' | 'second' | 'millisecond';
  };
  email?: boolean | (WarFormRuleOptions & { allowInternational?: boolean });
  url?:
    | boolean
    | (WarFormRuleOptions & {
        /** `http` and `https` by default; `javascript` is never accepted. */
        protocols?: readonly string[];
        /** True by default. */
        requireTld?: boolean;
      });
  /** For a list of rows: the fewest and the most it may have. */
  minItems?: number | (WarFormRuleOptions & { value: number });
  maxItems?: number | (WarFormRuleOptions & { value: number });
  /** The name inside a row that no two rows may share; true for plain rows. */
  unique?: boolean | string | (WarFormRuleOptions & { field?: string });
  /** The path of the field this one has to equal. */
  match?:
    | string
    | (WarFormRuleOptions & {
        field: string;
        comparator?: (value: unknown, other: unknown) => boolean;
        /** Shows the message on the other field too. */
        reportOnBoth?: boolean;
      });
}

/** The messages of a form by path (`''` for the form), by severity. */
export interface WarFormReport {
  /** False while there is a message that stops a submit. */
  valid: boolean;
  errors: Record<string, string[]>;
  warnings: Record<string, string[]>;
  infos: Record<string, string[]>;
}
