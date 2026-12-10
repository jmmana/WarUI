export type WarStepperStatus =
  | 'pending'
  | 'active'
  | 'completed'
  | 'error'
  | 'warning'
  | 'disabled'
  | 'loading'
  | 'skipped'
  | (string & {});

export interface WarStepperIssue {
  field?: string;
  message: string;
}

export interface WarStepperResult {
  ok: boolean;
  errors: WarStepperIssue[];
  warnings: WarStepperIssue[];
}

export interface WarStepperContext {
  index: number;
  step: WarStepperStep;
  status: WarStepperStatus;
  /** Data of every step, keyed by step id. */
  values: Record<string, unknown>;
  active: boolean;
  count: number;
  next: () => void;
  back: () => void;
  goTo: (target: number | string) => void;
}

export type WarStepperValidation =
  | boolean
  | string
  | {
      errors?: (string | WarStepperIssue)[];
      warnings?: (string | WarStepperIssue)[];
    }
  | null
  | undefined;

export type WarStepperValidator = (
  context: WarStepperContext,
) => WarStepperValidation | Promise<WarStepperValidation>;

/** `false` stays; a string goes to that step instead. */
export type WarStepperGuard = (
  context: WarStepperContext & { to: number; direction: 'forward' | 'back' },
) => boolean | string | void | Promise<boolean | string | void>;

export type WarStepperTemplate = (context: WarStepperContext) => Node | string;

export interface WarStepperStep {
  id?: string;
  label?: string;
  sublabel?: string;
  description?: string;
  icon?: string;
  optional?: boolean;
  disabled?: boolean;
  hidden?: boolean;
  completed?: boolean;
  error?: string | boolean;
  warning?: string;
  loading?: boolean;
  /** 0 to 100, drawn as a ring and on the next connector. */
  progress?: number;
  badge?: string | number;
  tooltip?: string;
  status?: string;
  slug?: string;
  content?: string;
  data?: unknown;
  className?: string;
  style?: string;
  validate?: WarStepperValidator;
  beforeLeave?: WarStepperGuard;
  beforeEnter?: WarStepperGuard;
  /** The step exists only while this returns true. */
  when?: (values: Record<string, unknown>) => boolean;
  template?: WarStepperTemplate;
  render?: WarStepperTemplate;
}

export interface WarStepperSnapshot {
  version: number;
  at: number;
  active: string;
  completed: string[];
  visited: string[];
  skipped: string[];
  values: Record<string, unknown>;
}

const issue = (value: string | WarStepperIssue): WarStepperIssue =>
  typeof value === 'string' ? { message: value } : value;

/** One shape for every kind of validator answer. */
export function toResult(
  value: WarStepperValidation,
  fallback: string,
): WarStepperResult {
  if (value === false)
    return { ok: false, errors: [{ message: fallback }], warnings: [] };
  if (typeof value === 'string' && value)
    return { ok: false, errors: [{ message: value }], warnings: [] };
  if (value && typeof value === 'object') {
    const errors = (value.errors ?? []).map(issue);
    return {
      ok: !errors.length,
      errors,
      warnings: (value.warnings ?? []).map(issue),
    };
  }
  return { ok: true, errors: [], warnings: [] };
}

/** A validator from any schema with a Zod-like `safeParse`. */
export function warStepperSchemaAdapter(schema: {
  safeParse(value: unknown): {
    success: boolean;
    error?: { issues: { path: PropertyKey[]; message: string }[] };
  };
}): WarStepperValidator {
  return ({ values, step }) => {
    const result = schema.safeParse(values[step.id ?? ''] ?? {});
    if (result.success) return true;
    return {
      errors: (result.error?.issues ?? []).map((found) => ({
        field: found.path.map(String).join('.'),
        message: found.message,
      })),
    };
  };
}

const romans: [number, string][] = [
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

/** The marker text of a step number in a numbering scheme. */
export function marker(
  value: number,
  scheme: 'decimal' | 'alpha' | 'roman' | 'cjk' | 'none',
  format: (value: number) => string,
): string {
  if (scheme === 'none') return '';
  if (scheme === 'alpha') {
    let n = value;
    let out = '';
    while (n > 0) {
      out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
      n = Math.floor((n - 1) / 26);
    }
    return out;
  }
  if (scheme === 'roman') {
    let n = value;
    let out = '';
    for (const [amount, symbol] of romans)
      while (n >= amount) {
        out += symbol;
        n -= amount;
      }
    return out;
  }
  if (scheme === 'cjk') {
    const digits = '一二三四五六七八九';
    if (value < 10) return digits[value - 1] ?? String(value);
    if (value < 100)
      return `${value >= 20 ? digits[Math.floor(value / 10) - 1] : ''}十${value % 10 ? digits[(value % 10) - 1] : ''}`;
    return String(value);
  }
  return format(value);
}

/** Which headers to draw when only some fit; -1 marks a gap. */
export function collapseSteps(
  count: number,
  active: number,
  max: number,
): number[] {
  if (!max || count <= max) return Array.from({ length: count }, (_, i) => i);
  const keep = new Set([0, count - 1, active]);
  for (let d = 1; keep.size < Math.max(3, max) && d < count; d++) {
    if (active + d < count) keep.add(active + d);
    if (keep.size < max && active - d >= 0) keep.add(active - d);
  }
  const out: number[] = [];
  let last = -1;
  for (const index of [...keep].sort((a, b) => a - b)) {
    if (index > last + 1) out.push(-1);
    out.push(index);
    last = index;
  }
  return out;
}

export interface WarStepperRouter {
  read(): string | null;
  write(slug: string, mode: 'push' | 'replace'): void;
  subscribe?(listener: () => void): () => void;
}

export interface WarStepperStorage {
  get(key: string): string | null | Promise<string | null>;
  set(key: string, value: string): void | Promise<void>;
  remove(key: string): void | Promise<void>;
}

/** Reads and writes the step in the query, the hash or the last path segment. */
export function urlRouter(
  view: Window,
  mode: 'query' | 'hash' | 'path',
  param: string,
): WarStepperRouter {
  return {
    read() {
      const { location } = view;
      if (mode === 'query')
        return new URLSearchParams(location.search).get(param);
      if (mode === 'hash') return location.hash.slice(1) || null;
      const match = new RegExp(`/${param}/([^/]+)/?$`).exec(location.pathname);
      return match?.[1] ?? null;
    },
    write(slug, history) {
      const url = new URL(view.location.href);
      if (mode === 'query') url.searchParams.set(param, slug);
      else if (mode === 'hash') url.hash = slug;
      else {
        const base = url.pathname.replace(new RegExp(`/${param}/[^/]+/?$`), '');
        url.pathname = `${base.replace(/\/$/, '')}/${param}/${slug}`;
      }
      if (history === 'push') view.history.pushState(null, '', url);
      else view.history.replaceState(null, '', url);
    },
    subscribe(listener) {
      view.addEventListener('popstate', listener);
      view.addEventListener('hashchange', listener);
      return () => {
        view.removeEventListener('popstate', listener);
        view.removeEventListener('hashchange', listener);
      };
    },
  };
}

/** Reads the step from a request URL on a server, where there is no window. Writing does nothing. */
export function serverUrlRouter(
  url: string,
  mode: 'query' | 'hash' | 'path',
  param: string,
): WarStepperRouter {
  const parsed = new URL(url, 'http://localhost');
  return {
    read() {
      if (mode === 'query') return parsed.searchParams.get(param);
      if (mode === 'hash') return parsed.hash.slice(1) || null;
      const match = new RegExp(`/${param}/([^/]+)/?$`).exec(parsed.pathname);
      return match?.[1] ?? null;
    },
    write() {},
  };
}

/** Turns data rows with any of the common key names into steps. */
export function warStepperRowsAdapter(rows: unknown): WarStepperStep[] {
  return (rows as Record<string, unknown>[]).map((row) => {
    const pick = (...keys: string[]) => {
      const value = keys.map((key) => row[key]).find((found) => found != null);
      return typeof value === 'string' || typeof value === 'number'
        ? String(value)
        : undefined;
    };
    return {
      id: pick('id', 'key'),
      label: pick('label', 'name', 'title'),
      content: pick('content', 'body', 'description'),
    };
  });
}
