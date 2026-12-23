/** Validation, form-library adapters and state restoration for WarMultiSelect (pure). */

export interface MultiSelectIssue {
  key: string;
  message: string;
}

/** The first error as `errorTemplate` receives it, with the numbers of its rule. */
export interface MultiSelectErrorDetail extends MultiSelectIssue {
  params: { count: number; min: number | undefined; max: number | undefined };
}

export interface MultiSelectValidationContext {
  options: readonly unknown[];
  /** The option objects of the selected values. */
  items?: readonly unknown[];
  siblings: Readonly<Record<string, unknown>>;
  /** The same values as `siblings`, frozen: the other fields of the form. */
  form?: Readonly<Record<string, unknown>>;
}

export type MultiSelectValidator = (
  values: readonly unknown[],
  ctx: MultiSelectValidationContext,
) => MultiSelectIssue | null | undefined;

export type MultiSelectAsyncValidator = (
  values: readonly unknown[],
  ctx: MultiSelectValidationContext,
  signal: AbortSignal,
) => Promise<MultiSelectIssue | null | undefined>;

export const MULTI_SELECT_ERROR_MESSAGES: Record<string, string> = {
  required: 'Please select at least one option.',
  min: 'Select at least {n} options.',
  max: 'Select at most {n} options.',
  orphan: 'Some selected values are no longer available.',
  pending: 'Checking…',
  failed: 'The selection could not be checked.',
};

/** Message of an error key with developer overrides and `{n}` tokens (A15-F05). */
export function multiSelectErrorMessage(
  key: string,
  overrides: Readonly<Record<string, string>> | undefined,
  params: Record<string, string | number> = {},
  fallback = '',
): string {
  const template =
    overrides?.[key] ?? MULTI_SELECT_ERROR_MESSAGES[key] ?? fallback;
  return template.replace(/\{(\w+)\}/g, (m, k: string) =>
    params[k] === undefined ? m : String(params[k]),
  );
}

export type MultiSelectValidateOn = 'change' | 'blur' | 'submit';

export interface MultiSelectFieldState {
  touched: boolean;
  dirty: boolean;
  submitted: boolean;
}

/** Whether errors are visible now (A15-F06). */
export function multiSelectErrorsVisible(
  validateOn: MultiSelectValidateOn,
  revalidateOn: MultiSelectValidateOn,
  state: MultiSelectFieldState,
  hasShownError: boolean,
): boolean {
  const mode = hasShownError ? revalidateOn : validateOn;
  if (state.submitted) return true;
  if (mode === 'change') return state.dirty || state.touched;
  if (mode === 'blur') return state.touched;
  return false;
}

/** Dirtiness: order-insensitive comparison with the initial value (A15-F07). */
export function multiSelectIsDirty(
  current: readonly unknown[],
  initial: readonly unknown[],
  orderSensitive = false,
): boolean {
  if (current.length !== initial.length) return true;
  if (orderSensitive) return current.some((v, i) => v !== initial[i]);
  const set = new Set(initial);
  return current.some((v) => !set.has(v));
}

/** A validator that answers with a `validator` issue instead of throwing. */
export function getSafeValidator(validate: MultiSelectValidator): MultiSelectValidator {
  return (values, ctx) => {
    try {
      const issue = validate(values, ctx);
      return issue ? { ...issue, message: String(issue.message) } : issue;
    } catch (error) {
      console.warn('war-multi-select: a validator threw', error);
      return { key: 'validator', message: '' };
    }
  };
}

/** Runs synchronous validators, collecting every issue in order (A15-F10). */
export function multiSelectRunValidators(
  validators: readonly MultiSelectValidator[],
  values: readonly unknown[],
  ctx: MultiSelectValidationContext,
): MultiSelectIssue[] {
  const out: MultiSelectIssue[] = [];
  for (const validate of validators) {
    const issue = validate(values, ctx);
    if (issue) out.push(issue);
  }
  return out;
}

/** Async validators; a newer run aborts the older one and its result is dropped (A15-F11). */
export class MultiSelectAsyncRunner {
  private controller: AbortController | undefined;
  private token = 0;
  pending = false;

  async run(
    validators: readonly MultiSelectAsyncValidator[],
    values: readonly unknown[],
    ctx: MultiSelectValidationContext,
  ): Promise<MultiSelectIssue[] | undefined> {
    this.controller?.abort();
    const controller = new AbortController();
    this.controller = controller;
    const mine = ++this.token;
    this.pending = validators.length > 0;
    try {
      const results = await Promise.all(
        validators.map((v) =>
          v(values, ctx, controller.signal).catch(() => ({
            key: 'failed',
            message: '',
          })),
        ),
      );
      if (mine !== this.token) return undefined;
      return results.filter((r): r is MultiSelectIssue => !!r);
    } finally {
      if (mine === this.token) this.pending = false;
    }
  }

  cancel(): void {
    this.token++;
    this.controller?.abort();
    this.pending = false;
  }
}

export type MultiSelectServerErrors =
  readonly string[] | Readonly<Record<string, string | readonly string[]>>;

/** Normalises server-side errors into issues (A15-F14). */
export function multiSelectServerIssues(
  errors: MultiSelectServerErrors | null | undefined,
): MultiSelectIssue[] {
  if (!errors) return [];
  if (Array.isArray(errors))
    return (errors as readonly string[]).map((message) => ({
      key: 'server',
      message,
    }));
  const out: MultiSelectIssue[] = [];
  for (const [key, v] of Object.entries(errors)) {
    for (const message of typeof v === 'string' ? [v] : v)
      out.push({ key, message });
  }
  return out;
}

/** Server errors clear when the value changes (A15-F14). */
export function multiSelectClearsServerErrors(
  before: readonly unknown[],
  after: readonly unknown[],
): boolean {
  return multiSelectIsDirty(after, before);
}

/** Restores a saved form-state string/FormData to values (A15-F23). */
export function multiSelectRestoreValues(
  state: unknown,
  known: readonly unknown[] | undefined,
): unknown[] {
  let raw: unknown[] = [];
  if (typeof state === 'string') {
    try {
      const parsed: unknown = JSON.parse(state);
      raw = Array.isArray(parsed) ? parsed : [state];
    } catch {
      raw = state === '' ? [] : [state];
    }
  } else if (Array.isArray(state)) raw = [...(state as unknown[])];
  else if (typeof FormData !== 'undefined' && state instanceof FormData)
    raw = [...state.values()];
  if (!known) return raw;
  const set = new Set(known.map(String));
  return raw.filter((v) => set.has(String(v)));
}

export interface MultiSelectFieldLike {
  value: unknown;
  addEventListener(type: string, fn: (e: Event) => void): void;
  removeEventListener(type: string, fn: (e: Event) => void): void;
}

/** Same items in the same order. */
function isSameValue(a: unknown, b: unknown): boolean {
  return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
}

/** react-hook-form style props for a controller (A15-F18). */
export function multiSelectRhfProps(
  field: {
    value: unknown;
    onChange: (v: unknown) => void;
    onBlur: () => void;
    name: string;
    ref?: (element: never) => void;
  },
  fieldState?: { invalid?: boolean },
) {
  return {
    ...(field.ref ? { ref: field.ref } : {}),
    ...(fieldState ? { invalid: !!fieldState.invalid } : {}),
    name: field.name,
    value: Array.isArray(field.value) ? field.value : [],
    onChange: (e: { detail?: { value?: unknown; reason?: string } }) => {
      const next = e.detail?.value ?? [];
      // A controlled wrapper puts the old value back until the next render; reporting
      // that write would undo the change the user has just made.
      if (e.detail?.reason === 'api' && isSameValue(next, field.value)) return;
      field.onChange(next);
    },
    onBlur: field.onBlur,
  };
}

/** Control adapter for form libraries: writeValue / registerOnChange / registerOnTouched (A15-F19). */
export function getMultiSelectControlAdapter(el: MultiSelectFieldLike) {
  return {
    writeValue(v: unknown) {
      el.value = Array.isArray(v) ? v : [];
    },
    registerOnChange(fn: (v: unknown) => void) {
      // The element fires war-change; `change` serves other field-like objects.
      const h = () => fn(el.value);
      for (const type of ['war-change', 'change']) el.addEventListener(type, h);
      return () => {
        for (const type of ['war-change', 'change']) el.removeEventListener(type, h);
      };
    },
    registerOnTouched(fn: () => void) {
      el.addEventListener('blur', fn);
      return () => el.removeEventListener('blur', fn);
    },
  };
}
export { getMultiSelectControlAdapter as multiSelectControlAdapter };

export type MultiSelectSchemaResult =
  | { success: true }
  | {
      success: false;
      error: { issues: readonly { message: string; code?: string }[] };
    };

/** Wraps any `safeParse`-style schema (Zod, Valibot, ...) as a validator (A15-F25). */
export function multiSelectSchemaValidator(schema: {
  safeParse(value: unknown): MultiSelectSchemaResult;
}): MultiSelectValidator {
  return (values) => {
    const r = schema.safeParse([...values]);
    if (r.success) return null;
    const first = r.error.issues[0];
    return first
      ? { key: first.code ?? 'schema', message: first.message }
      : { key: 'schema', message: '' };
  };
}

export interface MultiSelectSummaryEntry {
  field: string;
  message: string;
}

/** Error summary entries for a set of fields, first invalid field first (A15-F16). */
export function multiSelectErrorSummary(
  fields: readonly { name: string; errors: readonly MultiSelectIssue[] }[],
): MultiSelectSummaryEntry[] {
  return fields.flatMap((f) =>
    f.errors.slice(0, 1).map((e) => ({ field: f.name, message: e.message })),
  );
}
