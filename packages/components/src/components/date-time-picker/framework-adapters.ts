/** Framework adapter contracts: naming, value model, handles, SSR, diagnostics, parity (pure). */

export type Framework = 'react' | 'vue' | 'angular' | 'svelte' | 'solid' | 'wc';

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Single API manifest: canonical camelCase option to its per-framework spelling. */
export function optionName(option: string, framework: Framework): string {
  switch (framework) {
    case 'vue':
    case 'wc':
      return kebab(option);
    case 'angular':
      return `[${option}]`;
    case 'svelte':
      return `bind:${option}`;
    default:
      return option;
  }
}
export function changeEventName(framework: Framework): string {
  return {
    react: 'onChange',
    vue: '@change',
    angular: '(dateChange)',
    svelte: 'onchange',
    solid: 'onChange',
    wc: 'war-change',
  }[framework];
}
export function apiManifest(
  options: string[],
): Record<string, Record<Framework, string>> {
  const frameworks: Framework[] = [
    'react',
    'vue',
    'angular',
    'svelte',
    'solid',
    'wc',
  ];
  return Object.fromEntries(
    options.map((o) => [
      o,
      Object.fromEntries(
        frameworks.map((f) => [f, optionName(o, f)]),
      ) as Record<Framework, string>,
    ]),
  );
}

export type ValueType = 'iso' | 'date' | 'temporal';
/** Time-zone-safe value contract: ISO date-only by default, Date at local noon-safe UTC midnight. */
export function normalizeValue(
  iso: string | null,
  valueType: ValueType = 'iso',
): string | Date | null {
  if (iso === null) return null;
  if (valueType === 'date') return new Date(`${iso}T00:00:00Z`);
  return iso;
}
export function parseValue(value: string | Date | null): string | null {
  if (value === null) return null;
  return value instanceof Date ? value.toISOString().slice(0, 10) : value;
}

export interface ChangePayload {
  value: string | null;
  previousValue: string | null;
  source: 'pointer' | 'keyboard' | 'input' | 'api';
  reason: 'select' | 'clear' | 'type' | 'reset';
}
export const changePayload = (p: ChangePayload): ChangePayload => ({ ...p });

/** Svelte bind:value / bind:open style cell. */
export function createBindable<T>(initial: T, onChange?: (v: T) => void) {
  let v = initial;
  return {
    get value() {
      return v;
    },
    set value(next: T) {
      v = next;
      onChange?.(next);
    },
  };
}
/** Solid: props may be accessors; read them lazily, never destructure. */
export const readProp = <T>(prop: T | (() => T)): T =>
  typeof prop === 'function' ? (prop as () => T)() : prop;
/** Angular model() signal shape: callable getter with set. */
export function createModelSignal<T>(initial: T) {
  let v = initial;
  const sig = (() => v) as (() => T) & { set(next: T): void };
  sig.set = (next: T) => {
    v = next;
  };
  return sig;
}

export interface PickerHandle {
  open(): void;
  close(): void;
  focus(): void;
  clear(): void;
  navigateTo(month: string): void;
}
/** Imperative handle exposed through each framework's ref mechanism. */
export function createHandle(target: {
  open: boolean;
  value: string | null;
  month: string;
  focused: boolean;
}): PickerHandle {
  return {
    open: () => {
      target.open = true;
    },
    close: () => {
      target.open = false;
    },
    focus: () => {
      target.focused = true;
    },
    clear: () => {
      target.value = null;
    },
    navigateTo: (m) => {
      target.month = m;
    },
  };
}

export type DayCell = {
  iso: string;
  day: number;
  selected: boolean;
  disabled: boolean;
};
/** Day cell templating through the framework's native composition model. */
export function dayTemplateKind(framework: Framework): string {
  return {
    react: 'renderDay render prop',
    vue: '#day scoped slot',
    angular: 'ng-template',
    svelte: 'snippet',
    solid: 'children function',
    wc: 'slot="day"',
  }[framework];
}
export function renderDay(
  cell: DayCell,
  template?: (c: DayCell) => string,
): string {
  return template ? template(cell) : String(cell.day);
}

export function classProp(framework: Framework): string {
  return {
    react: 'className',
    solid: 'class',
    vue: 'class',
    svelte: 'class',
    angular: 'styleClass',
    wc: 'class',
  }[framework];
}
export const STYLE_PARTS = [
  'input',
  'popup',
  'header',
  'grid',
  'day',
  'footer',
] as const;
export const cssPart = (part: (typeof STYLE_PARTS)[number]): string =>
  `::part(${part})`;

/** Form-associated participation: submit value, reset to default, constraint validity. */
export function createFormParticipant(
  name: string,
  defaultValue: string | null,
  required: boolean,
) {
  let value = defaultValue;
  return {
    set: (v: string | null) => {
      value = v;
    },
    reset: () => {
      value = defaultValue;
    },
    get value() {
      return value;
    },
    get formData(): Array<[string, string]> {
      return value ? [[name, value]] : [];
    },
    get validity() {
      return { valueMissing: required && !value, valid: !(required && !value) };
    },
  };
}

export type DateErrors = Record<string, unknown> | null;
export const warDateMin =
  (min: string) =>
  (v: string | null): DateErrors =>
    v && v < min ? { warDateMin: { min, actual: v } } : null;
export const warDateMax =
  (max: string) =>
  (v: string | null): DateErrors =>
    v && v > max ? { warDateMax: { max, actual: v } } : null;
export const warDateDisabledDays =
  (days: number[]) =>
  (v: string | null): DateErrors =>
    v && days.includes(new Date(`${v}T00:00:00Z`).getUTCDay())
      ? { warDateDisabledDays: { day: new Date(`${v}T00:00:00Z`).getUTCDay() } }
      : null;

/** Deterministic closed-state markup: depends only on props, never on window, clock or system zone. */
export function renderClosedMarkup(props: {
  value?: string | null;
  locale: string;
  placeholder?: string;
  name?: string;
}): string {
  const text = props.value
    ? new Intl.DateTimeFormat(props.locale, {
        timeZone: 'UTC',
        dateStyle: 'medium',
      }).format(new Date(`${props.value}T00:00:00Z`))
    : '';
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return `<div part="input" data-state="closed"><input name="${esc(props.name ?? '')}" value="${esc(text)}" placeholder="${esc(props.placeholder ?? '')}" readonly></div>`;
}
/** Today in an explicit zone, or the server-provided reference date. */
export function todayIn(zone: string, referenceInstant: number): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(referenceInstant));
}
/** Hydration-safe today: without a server reference the highlight is empty until after mount. */
export function todayHighlight(
  referenceDate: string | undefined,
  mounted: boolean,
  clientToday: string,
): string | null {
  return referenceDate ?? (mounted ? clientToday : null);
}
/** Hydration consistency: server and client must agree on locale, week start and labels. */
export function hydrationSnapshot(
  locale: string,
  firstDayOfWeek: number,
): { locale: string; weekStart: number; weekdays: string[] } {
  const f = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    timeZone: 'UTC',
  });
  return {
    locale,
    weekStart: firstDayOfWeek,
    weekdays: Array.from({ length: 7 }, (_, i) =>
      f.format(new Date(Date.UTC(2024, 0, 7 + ((firstDayOfWeek + i) % 7)))),
    ),
  };
}
/** RSC boundary: only serializable props may cross from a Server Component. */
export function serializableProps(props: Record<string, unknown>): string[] {
  const bad: string[] = [];
  for (const [k, v] of Object.entries(props)) {
    if (
      typeof v === 'function' ||
      v instanceof Date ||
      typeof v === 'symbol' ||
      typeof v === 'bigint'
    )
      bad.push(k);
  }
  return bad;
}
/** Declarative Shadow DOM output plus a native date input fallback in light DOM. */
export function renderDeclarativeShadow(
  tag: string,
  shadowHtml: string,
  css: string,
  fallbackValue = '',
): string {
  return `<${tag}><template shadowrootmode="open"><style>${css}</style>${shadowHtml}</template><input type="date" value="${fallbackValue}" data-fallback></${tag}>`;
}
/** Preload intent: which events trigger loading the calendar chunk. */
export function shouldPreload(
  mode: 'none' | 'intent' | 'visible' | 'idle',
  event: 'hover' | 'focus' | 'visible' | 'idle' | 'open',
): boolean {
  if (event === 'open') return true;
  if (mode === 'intent') return event === 'hover' || event === 'focus';
  return mode === event;
}

export interface DiagnosticContext {
  ssr?: boolean;
  timeZone?: string;
  wasControlled?: boolean;
  isControlled?: boolean;
  propsFromRsc?: Record<string, unknown>;
  nestedInteractive?: boolean;
}
export function diagnose(
  ctx: DiagnosticContext,
): Array<{ code: string; message: string }> {
  const out: Array<{ code: string; message: string }> = [];
  if (ctx.ssr && !ctx.timeZone)
    out.push({
      code: 'ssr-missing-timezone',
      message: 'Set timeZone when rendering on the server.',
    });
  if (
    ctx.wasControlled !== undefined &&
    ctx.isControlled !== undefined &&
    ctx.wasControlled !== ctx.isControlled
  )
    out.push({
      code: 'controlled-switch',
      message: 'Do not switch between controlled and uncontrolled.',
    });
  if (ctx.propsFromRsc)
    for (const k of serializableProps(ctx.propsFromRsc))
      out.push({
        code: 'rsc-unserializable',
        message: `Prop ${k} cannot cross the server boundary.`,
      });
  if (ctx.nestedInteractive)
    out.push({
      code: 'nested-interactive',
      message: 'Day templates must not contain interactive elements.',
    });
  return out;
}

export type ParityStatus = 'pass' | 'fail' | 'untested';
/** Parity matrix from conformance results; gaps list the failing or untested cells. */
export function parityMatrix(
  results: Record<string, Partial<Record<Framework, boolean>>>,
) {
  const frameworks: Framework[] = [
    'react',
    'vue',
    'angular',
    'svelte',
    'solid',
    'wc',
  ];
  const rows = Object.entries(results).map(([feature, r]) => ({
    feature,
    status: Object.fromEntries(
      frameworks.map((f) => [
        f,
        r[f] === undefined ? 'untested' : r[f] ? 'pass' : 'fail',
      ]),
    ) as Record<Framework, ParityStatus>,
  }));
  return {
    rows,
    gaps: rows.flatMap((r) =>
      frameworks
        .filter((f) => r.status[f] !== 'pass')
        .map((f) => `${r.feature}:${f}`),
    ),
  };
}
/** Runs one scenario against several adapters and compares their outputs. */
export function runScenario(
  adapters: Record<string, (step: string) => string>,
  steps: string[],
) {
  const outputs = Object.fromEntries(
    Object.entries(adapters).map(([k, a]) => [k, steps.map(a)]),
  );
  const reference = JSON.stringify(Object.values(outputs)[0]);
  const mismatched = Object.keys(outputs).filter(
    (k) => JSON.stringify(outputs[k]) !== reference,
  );
  return { outputs, mismatched, equal: mismatched.length === 0 };
}
/** Tag prefixes let two versions or micro-frontends coexist on one page. */
export function createRegistry() {
  const defined = new Map<string, string>();
  return {
    define(prefix: string, version: string): string {
      const tag = `${prefix}-date-picker`;
      const existing = defined.get(tag);
      if (existing && existing !== version)
        throw new Error(`${tag} already defined by ${existing}`);
      defined.set(tag, version);
      return tag;
    },
    get tags(): string[] {
      return [...defined.keys()];
    },
  };
}
