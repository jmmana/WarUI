import { GridConfigError } from './create-grid.js';
import type { ValidationError, ValidatorFn } from './cell-validation.js';

/** Plain-object description of a built-in rule. `message` overrides the text for this column. */
export type ValidationRule =
  | {
      readonly rule: 'required';
      readonly trim?: boolean;
      readonly message?: string;
    }
  | { readonly rule: 'min'; readonly value: number; readonly message?: string }
  | { readonly rule: 'max'; readonly value: number; readonly message?: string }
  | {
      readonly rule: 'minLength';
      readonly value: number;
      readonly message?: string;
    }
  | {
      readonly rule: 'maxLength';
      readonly value: number;
      readonly message?: string;
    }
  | {
      readonly rule: 'pattern';
      readonly pattern: string | RegExp;
      readonly flags?: string;
      readonly message?: string;
    }
  | { readonly rule: 'email'; readonly message?: string }
  | { readonly rule: 'integer'; readonly message?: string }
  | {
      readonly rule: 'oneOf';
      readonly values: readonly (string | number)[];
      readonly ignoreCase?: boolean;
      readonly message?: string;
    };

/** Error keys of the built-in rules. */
export const validationRuleKeys = [
  'required',
  'min',
  'max',
  'minLength',
  'maxLength',
  'pattern',
  'email',
  'integer',
  'oneOf',
] as const;

/**
 * Default message templates per language. Placeholders: `{field}` and the
 * rule parameters (`{min}`, `{max}`, `{values}`).
 */
export const defaultValidationMessages: Readonly<
  Record<string, Readonly<Record<string, string>>>
> = {
  en: {
    required: '{field} is required',
    min: '{field} must be at least {min}',
    max: '{field} must be at most {max}',
    minLength: '{field} must be at least {min} characters',
    maxLength: '{field} must be at most {max} characters',
    pattern: '{field} has an invalid format',
    email: '{field} must be a valid email address',
    integer: '{field} must be a whole number',
    oneOf: '{field} must be one of: {values}',
  },
  es: {
    required: '{field} es obligatorio',
    min: '{field} debe ser como mínimo {min}',
    max: '{field} debe ser como máximo {max}',
    minLength: '{field} debe tener al menos {min} caracteres',
    maxLength: '{field} debe tener como máximo {max} caracteres',
    pattern: '{field} tiene un formato no válido',
    email: '{field} debe ser un correo electrónico válido',
    integer: '{field} debe ser un número entero',
    oneOf: '{field} debe ser uno de estos valores: {values}',
  },
  de: {
    required: '{field} ist erforderlich',
    min: '{field} muss mindestens {min} sein',
    max: '{field} darf höchstens {max} sein',
    minLength: '{field} muss mindestens {min} Zeichen lang sein',
    maxLength: '{field} darf höchstens {max} Zeichen lang sein',
    pattern: '{field} hat ein ungültiges Format',
    email: '{field} muss eine gültige E-Mail-Adresse sein',
    integer: '{field} muss eine ganze Zahl sein',
    oneOf: '{field} muss einer von diesen Werten sein: {values}',
  },
  ar: {
    required: '{field} مطلوب',
    min: 'يجب أن يكون {field} {min} على الأقل',
    max: 'يجب ألا يتجاوز {field} {max}',
    minLength: 'يجب أن يحتوي {field} على {min} أحرف على الأقل',
    maxLength: 'يجب ألا يتجاوز {field} {max} حرفًا',
    pattern: 'تنسيق {field} غير صالح',
    email: 'يجب أن يكون {field} عنوان بريد إلكتروني صالحًا',
    integer: 'يجب أن يكون {field} عددًا صحيحًا',
    oneOf: 'يجب أن يكون {field} واحدًا من: {values}',
  },
};

export interface RuleMessageSources {
  /** Column-level message of the rule. Highest priority. */
  readonly override?: string | undefined;
  /** Grid-level `validationMessages` by rule key. */
  readonly messages?: Readonly<Record<string, string>> | undefined;
  readonly locale: string;
}

/** Resolves a message: column override, then grid messages, then the locale default. */
export function resolveRuleMessage(
  key: string,
  params: Readonly<Record<string, unknown>>,
  fallback: string,
  sources: RuleMessageSources,
): string {
  const language = sources.locale.split(/[-_]/)[0]?.toLowerCase() ?? 'en';
  const defaults = Object.hasOwn(defaultValidationMessages, language)
    ? defaultValidationMessages[language]
    : defaultValidationMessages.en;
  const template =
    sources.override ??
    (sources.messages && Object.hasOwn(sources.messages, key)
      ? sources.messages[key]
      : undefined) ??
    (defaults && Object.hasOwn(defaults, key) ? defaults[key] : undefined) ??
    defaultValidationMessages.en?.[key] ??
    fallback;
  return template.replace(/\{([\w-]+)\}/g, (match, name: string) =>
    Object.hasOwn(params, name) ? String(params[name]) : match,
  );
}

const isEmpty = (value: unknown) =>
  value === null || value === undefined || value === '';

function toNumber(value: unknown): number | undefined {
  if (typeof value === 'number')
    return Number.isFinite(value) ? value : undefined;
  if (typeof value === 'string' && value.trim()) {
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (value: unknown): string =>
  typeof value === 'string'
    ? value
    : typeof value === 'number' ||
        typeof value === 'boolean' ||
        typeof value === 'bigint'
      ? String(value)
      : (JSON.stringify(value) ?? '');

/** Compiles a rule into a validator. Rule errors carry `params`, so their message resolves lazily. */
export function compileRule(rule: ValidationRule, path = 'rule'): ValidatorFn {
  const kind: unknown = (rule as { rule?: unknown } | null)?.rule;
  if (
    typeof kind !== 'string' ||
    !(validationRuleKeys as readonly string[]).includes(kind)
  )
    throw new GridConfigError(`${path}.rule`, 'unknown rule');
  const fail =
    (
      key: string,
      field: string,
      params: Record<string, string | number> = {},
    ) =>
    (): ValidationError => ({ key, message: '', params: { field, ...params } });
  const count = (r: { value?: unknown }) => {
    if (typeof r.value !== 'number' || !Number.isFinite(r.value))
      throw new GridConfigError(`${path}.value`, 'expected a finite number');
    return r.value;
  };
  switch (rule.rule) {
    case 'required': {
      const trim = rule.trim === true;
      return (value, { field }) =>
        isEmpty(value) || (trim && typeof value === 'string' && !value.trim())
          ? fail('required', field)()
          : null;
    }
    case 'min': {
      const limit = count(rule);
      return (value, { field }) => {
        if (isEmpty(value)) return null;
        const n = toNumber(value);
        return n === undefined || n < limit
          ? fail('min', field, { min: limit })()
          : null;
      };
    }
    case 'max': {
      const limit = count(rule);
      return (value, { field }) => {
        if (isEmpty(value)) return null;
        const n = toNumber(value);
        return n === undefined || n > limit
          ? fail('max', field, { max: limit })()
          : null;
      };
    }
    case 'minLength': {
      const limit = count(rule);
      return (value, { field }) =>
        !isEmpty(value) && Array.from(text(value)).length < limit
          ? fail('minLength', field, { min: limit })()
          : null;
    }
    case 'maxLength': {
      const limit = count(rule);
      return (value, { field }) =>
        !isEmpty(value) && Array.from(text(value)).length > limit
          ? fail('maxLength', field, { max: limit })()
          : null;
    }
    case 'pattern': {
      let regex: RegExp;
      try {
        const source = rule.pattern;
        const flags = (
          rule.flags ?? (source instanceof RegExp ? source.flags : '')
        ).replace(/[gy]/g, '');
        regex = new RegExp(
          source instanceof RegExp ? source.source : source,
          flags,
        );
      } catch {
        throw new GridConfigError(
          `${path}.pattern`,
          'invalid regular expression',
        );
      }
      return (value, { field }) =>
        !isEmpty(value) && !regex.test(text(value))
          ? fail('pattern', field)()
          : null;
    }
    case 'email':
      return (value, { field }) =>
        !isEmpty(value) && !emailPattern.test(text(value).trim())
          ? fail('email', field)()
          : null;
    case 'integer':
      return (value, { field }) => {
        if (isEmpty(value)) return null;
        const n = toNumber(value);
        return n === undefined || !Number.isInteger(n)
          ? fail('integer', field)()
          : null;
      };
    case 'oneOf': {
      const values: unknown = rule.values;
      if (!Array.isArray(values) || values.length === 0)
        throw new GridConfigError(
          `${path}.values`,
          'expected a non-empty array',
        );
      const fold = rule.ignoreCase === true;
      const norm = (v: unknown) => (fold ? String(v).toLowerCase() : String(v));
      const allowed = new Set((values as unknown[]).map(norm));
      const text = (values as unknown[]).join(', ');
      return (value, { field }) =>
        !isEmpty(value) && !allowed.has(norm(value))
          ? fail('oneOf', field, { values: text })()
          : null;
    }
  }
}

/** Factories for plain rule objects. */
export const WarValidators = {
  required: (
    options: { trim?: boolean; message?: string } = {},
  ): ValidationRule => ({
    rule: 'required',
    ...options,
  }),
  min: (value: number, message?: string): ValidationRule => ({
    rule: 'min',
    value,
    ...(message !== undefined && { message }),
  }),
  max: (value: number, message?: string): ValidationRule => ({
    rule: 'max',
    value,
    ...(message !== undefined && { message }),
  }),
  minLength: (value: number, message?: string): ValidationRule => ({
    rule: 'minLength',
    value,
    ...(message !== undefined && { message }),
  }),
  maxLength: (value: number, message?: string): ValidationRule => ({
    rule: 'maxLength',
    value,
    ...(message !== undefined && { message }),
  }),
  pattern: (
    pattern: string | RegExp,
    options: { flags?: string; message?: string } = {},
  ): ValidationRule => ({ rule: 'pattern', pattern, ...options }),
  email: (message?: string): ValidationRule => ({
    rule: 'email',
    ...(message !== undefined && { message }),
  }),
  integer: (message?: string): ValidationRule => ({
    rule: 'integer',
    ...(message !== undefined && { message }),
  }),
  oneOf: (
    values: readonly (string | number)[],
    options: { ignoreCase?: boolean; message?: string } = {},
  ): ValidationRule => ({ rule: 'oneOf', values, ...options }),
};
