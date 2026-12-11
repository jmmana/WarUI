/** Documentation tooling: generated source, API tables, diagnostics, migration, permalinks. */

export interface SelectControl {
  name: string;
  type: 'boolean' | 'string' | 'number';
  default: unknown;
}

export const selectConfigAttributes = (
  controls: readonly SelectControl[],
  values: Record<string, unknown>,
) =>
  controls
    .filter((c) => values[c.name] !== undefined && values[c.name] !== c.default)
    .map((c) => [c.name, values[c.name]] as const);

/** Source that always matches the current control state. */
export function selectGenerateSource(
  props: Record<string, unknown>,
  options: readonly string[],
  tag = 'war-select',
): string {
  const attrs = Object.entries(props)
    .map(([k, v]) =>
      v === true
        ? k
        : v === false || v === undefined
          ? ''
          : `${k}="${JSON.stringify(v).replace(/^"|"$/g, '')}"`,
    )
    .filter(Boolean);
  const head = [tag, ...attrs].join(' ');
  const body = options
    .map((o) => `  <war-option value="${o}">${o}</war-option>`)
    .join('\n');
  return `<${head}>\n${body}\n</${tag}>`;
}

export function selectSnippetVariants(source: string, label = 'Example') {
  return {
    snippet: source,
    component: `export function ${label.replace(/\W+/g, '')}() {\n  return (\n${source
      .split('\n')
      .map((l) => `    ${l}`)
      .join('\n')}\n  );\n}`,
    withImports: `import '@warlockcode/warui';\n\n${source}`,
  };
}

export interface SelectApiRow {
  name: string;
  type: string;
  default: string;
  description: string;
  since: string;
  example: string;
}

/** Parses a JSDoc block into an API row; the docs cannot drift from the comment. */
export function selectParseJsdoc(
  name: string,
  type: string,
  comment: string,
): SelectApiRow {
  const tag = (t: string) =>
    new RegExp(`@${t}\\s+(.+)`).exec(comment)?.[1]?.trim() ?? '';
  const description = comment
    .replace(/\s*\*\/|\/\*\*|^\s*\*\s?/gm, '')
    .split('\n')
    .filter((l) => l.trim() && !l.trim().startsWith('@'))
    .join(' ')
    .trim();
  return {
    name,
    type,
    default: tag('default'),
    description,
    since: tag('since'),
    example: tag('example'),
  };
}

export interface SelectChecklistItem {
  statement: string;
  check: () => boolean;
}
export const selectRunChecklist = (items: readonly SelectChecklistItem[]) =>
  items.map((i) => ({ statement: i.statement, pass: i.check() }));

export function selectEventLog(
  target: EventTarget,
  names: readonly string[],
  now: () => number = () => Date.now(),
) {
  const entries: { time: number; name: string; detail: unknown }[] = [];
  names.forEach((name) =>
    target.addEventListener(name, (e) =>
      entries.push({
        time: now(),
        name,
        detail: (e as CustomEvent).detail as unknown,
      }),
    ),
  );
  return entries;
}

export function selectValidateOptions(
  options: readonly { value?: unknown; label?: string }[],
): string[] {
  const issues: string[] = [];
  const seen = new Map<string, number>();
  options.forEach((o, i) => {
    if (!o.label) issues.push(`Option ${i} has no label`);
    const t = typeof o.value;
    if (t === 'function' || t === 'symbol')
      issues.push(`Option ${i} value is not serialisable`);
    else {
      const key = JSON.stringify(o.value);
      if (seen.has(key))
        issues.push(`Option ${i} duplicates option ${seen.get(key)}`);
      else seen.set(key, i);
    }
  });
  return issues;
}

const text = (x: unknown): string =>
  typeof x === 'string' ? x : (JSON.stringify(x) ?? 'undefined');

export const selectValueNotFound = (
  value: unknown,
  options: readonly { value: unknown }[],
) => {
  if (value === undefined || options.some((o) => Object.is(o.value, value)))
    return undefined;
  const near = options.find((o) => text(o.value) === text(value));
  return near
    ? `Value ${JSON.stringify(value)} matches no option; ${JSON.stringify(near.value)} exists with another type. The trigger shows the placeholder.`
    : `Value ${JSON.stringify(value)} matches no option. The trigger shows the placeholder.`;
};

export const selectMissingName = (props: {
  label?: string;
  ariaLabel?: string;
  ariaLabelledby?: string;
}) =>
  props.label || props.ariaLabel || props.ariaLabelledby
    ? undefined
    : 'Missing accessible name: set label, aria-label or aria-labelledby';

/** Deprecated props still work; each warns once. */
export function selectDeprecations(
  table: Record<string, { use: string; removeIn: string; codemod: string }>,
) {
  const warned = new Set<string>();
  return (prop: string): string | undefined => {
    const d = table[prop];
    if (!d || warned.has(prop)) return undefined;
    warned.add(prop);
    return `"${prop}" is deprecated, use "${d.use}" (removed in ${d.removeIn}). Run: ${d.codemod}`;
  };
}

/** Reads a native select into WarSelect options. */
export function selectFromNative(select: HTMLSelectElement) {
  const read = (o: HTMLOptionElement) => ({
    value: o.value,
    label: o.text,
    disabled: o.disabled,
    selected: o.selected,
  });
  return {
    name: select.name,
    multiple: select.multiple,
    options: [...select.children].flatMap((child) =>
      child instanceof HTMLOptGroupElement
        ? [...child.children].map((o) => ({
            ...read(o as HTMLOptionElement),
            group: child.label,
          }))
        : [read(child as HTMLOptionElement)],
    ),
  };
}

export const selectMigrationMaps: Record<string, Record<string, string>> = {
  'react-select': {
    isMulti: 'multiple',
    isDisabled: 'disabled',
    isClearable: 'clearable',
    isSearchable: 'searchable',
    placeholder: 'placeholder',
  },
  downshift: {
    items: 'options',
    selectedItem: 'value',
    onSelectedItemChange: 'change',
  },
};

/** Converts a foreign config and warns about keys it cannot map. */
export function selectConvertConfig(
  library: string,
  config: Record<string, unknown>,
) {
  const map = selectMigrationMaps[library] ?? {};
  const props: Record<string, unknown> = {};
  const warnings: string[] = [];
  for (const [key, value] of Object.entries(config)) {
    if (map[key]) props[map[key]] = value;
    else warnings.push(`No equivalent for "${key}"`);
  }
  return { props, warnings };
}

const b64 = (s: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const unb64 = (s: string) =>
  new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));
export const selectEncodeState = (state: Record<string, unknown>) =>
  `#s=${encodeURIComponent(b64(JSON.stringify(state)))}`;
export const selectDecodeState = (hash: string): Record<string, unknown> => {
  const raw = /s=([^&]+)/.exec(hash)?.[1];
  if (!raw) return {};
  try {
    return JSON.parse(unb64(decodeURIComponent(raw))) as Record<
      string,
      unknown
    >;
  } catch {
    return {};
  }
};

export const selectPlaygroundProject = (source: string, version: string) => ({
  files: {
    'index.html': `<script type="module" src="./main.js"></script>\n${source}`,
    'main.js': "import '@warlockcode/warui';",
  },
  dependencies: { '@warlockcode/warui': version },
});

const tabs = [
  {
    tab: 'Web Component',
    prop: (k: string) => k,
    event: (e: string) => `@${e}`,
  },
  {
    tab: 'React',
    prop: (k: string) => k.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()),
    event: (e: string) => `on${e[0]?.toUpperCase() ?? ''}${e.slice(1)}`,
  },
  { tab: 'Vue', prop: (k: string) => k, event: (e: string) => `@${e}` },
  {
    tab: 'Angular',
    prop: (k: string) => `[${k}]`,
    event: (e: string) => `(${e})`,
  },
];
export const selectWrapperTabs = (prop: string, event: string) =>
  tabs.map((t) => ({ tab: t.tab, prop: t.prop(prop), event: t.event(event) }));

export const selectInspectState = (
  s: { isOpen: boolean; highlightedIndex: number; inputValue: string },
  total: number,
  filtered: number,
  focus: string,
) => ({
  open: s.isOpen,
  highlighted: s.highlightedIndex,
  query: s.inputValue,
  filtered: `${filtered}/${total}`,
  focus,
});

export interface SelectPropRule {
  type: 'number' | 'string' | 'boolean';
  min?: number;
  max?: number;
  conflictsWith?: string[];
}
export function selectValidateProps(
  schema: Record<string, SelectPropRule>,
  props: Record<string, unknown>,
): string[] {
  const issues: string[] = [];
  for (const [k, v] of Object.entries(props)) {
    const rule = schema[k];
    if (!rule) {
      issues.push(`Unknown prop "${k}"`);
      continue;
    }
    if (typeof v !== rule.type) issues.push(`"${k}" must be a ${rule.type}`);
    else if (
      typeof v === 'number' &&
      ((rule.min !== undefined && v < rule.min) ||
        (rule.max !== undefined && v > rule.max))
    )
      issues.push(`"${k}" out of range ${rule.min ?? '-'}..${rule.max ?? '-'}`);
    rule.conflictsWith?.forEach((o) => {
      if (o in props) issues.push(`"${k}" conflicts with "${o}"`);
    });
  }
  return issues;
}

/** Counts network calls made while a function runs. */
export async function selectCountRequests(
  run: () => Promise<void> | void,
  scope: { fetch?: typeof fetch } = globalThis,
) {
  const original = scope.fetch;
  let calls = 0;
  scope.fetch = (...args: Parameters<typeof fetch>) => {
    calls += 1;
    return original?.(...args) ?? Promise.reject(new Error('no fetch'));
  };
  try {
    await run();
  } finally {
    scope.fetch = original;
  }
  return calls;
}

export interface SelectPropChange {
  prop: string;
  added: string;
  deprecated?: string;
  removed?: string;
}
const semver = (v: string) => v.split('.').map(Number);
const gte = (a: string, b: string) => {
  const [x, y] = [semver(a), semver(b)];
  for (let i = 0; i < 3; i += 1)
    if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  return true;
};
export const selectPropsAt = (
  changelog: readonly SelectPropChange[],
  version: string,
) =>
  changelog
    .filter(
      (c) => gte(version, c.added) && !(c.removed && gte(version, c.removed)),
    )
    .map((c) => ({
      prop: c.prop,
      deprecated: Boolean(c.deprecated && gte(version, c.deprecated)),
    }));

/** Marks an example verified when it builds markup and its checks pass. */
export function selectVerifyExample(
  render: () => string,
  checks: readonly (() => boolean)[],
) {
  try {
    const markup = render();
    const failed = checks.map((c, i) => (c() ? -1 : i)).filter((i) => i >= 0);
    return { verified: markup.length > 0 && failed.length === 0, failed };
  } catch (error) {
    return { verified: false, failed: [], error: (error as Error).message };
  }
}
