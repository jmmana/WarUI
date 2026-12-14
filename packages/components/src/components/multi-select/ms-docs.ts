/** Documentation and developer-experience helpers for WarMultiSelect (pure). */

export type MultiSelectFramework =
  'react' | 'vue' | 'angular' | 'blazor' | 'js' | 'ts';

const pascal = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const kebab = (s: string): string =>
  s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Source for a configuration in each framework, as the docs tabs show it. */
export function multiSelectSnippet(
  framework: MultiSelectFramework,
  config: Readonly<Record<string, unknown>>,
  options: readonly string[] = [],
): string {
  const entries = Object.entries(config).filter(([k]) => k !== 'options');
  const list = JSON.stringify(options);
  switch (framework) {
    case 'react': {
      const props = entries.map(([k, v]) =>
        typeof v === 'string' ? `${k}="${v}"` : `${k}={${JSON.stringify(v)}}`,
      );
      return `<WarMultiSelect options={${list}} ${props.join(' ')} onChange={(e) => setValue(e.detail.value)} />`;
    }
    case 'vue': {
      const props = entries.map(([k, v]) =>
        typeof v === 'string'
          ? `${kebab(k)}="${v}"`
          : `:${kebab(k)}="${JSON.stringify(v)}"`,
      );
      return `<WarMultiSelect :options='${list}' ${props.join(' ')} @war-change="onChange" />`;
    }
    case 'angular': {
      const props = entries.map(([k, v]) =>
        typeof v === 'string' ? `${k}="${v}"` : `[${k}]="${JSON.stringify(v)}"`,
      );
      return `<war-multi-select [options]='${list}' ${props.join(' ')} (change)="onChange($event)"></war-multi-select>`;
    }
    case 'blazor': {
      const props = entries.map(([k, v]) =>
        typeof v === 'string'
          ? `${pascal(k)}="${v}"`
          : `${pascal(k)}="@${String(v)}"`,
      );
      return `<WarMultiSelect Options="@options" ${props.join(' ')} @bind-Value="selected" />`;
    }
    case 'ts':
      return `const el = document.querySelector<WarMultiSelect>('war-multi-select')!;\nel.options = ${list};\n${entries.map(([k, v]) => `el.${k} = ${JSON.stringify(v)};`).join('\n')}`;
    default:
      return `<war-multi-select ${entries.map(([k, v]) => (v === true ? kebab(k) : `${kebab(k)}="${String(v)}"`)).join(' ')}></war-multi-select>\n<script>document.querySelector('war-multi-select').options = ${list};</script>`;
  }
}

/** Encodes a playground state as a url-safe text with a version prefix. */
export function multiSelectPermalinkEncode(
  state: Readonly<Record<string, unknown>>,
): string {
  return `v1.${btoa(unescape(encodeURIComponent(JSON.stringify(state))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')}`;
}

/** Decodes a permalink; unknown versions or corrupt text give undefined instead of throwing. */
export function multiSelectPermalinkDecode(
  text: string,
): Record<string, unknown> | undefined {
  if (!text.startsWith('v1.')) return undefined;
  try {
    const b64 = text.slice(3).replace(/-/g, '+').replace(/_/g, '/');
    const v: unknown = JSON.parse(decodeURIComponent(escape(atob(b64))));
    return v && typeof v === 'object' && !Array.isArray(v)
      ? (v as Record<string, unknown>)
      : undefined;
  } catch {
    return undefined;
  }
}

/** Reads a native select multiple into options, value and name. */
export function multiSelectFromNativeSelect(
  html: string,
  doc: Document = document,
): {
  name: string;
  required: boolean;
  options: { value: string; label: string; disabled?: boolean }[];
  value: string[];
} {
  const host = doc.createElement('div');
  host.innerHTML = html;
  const select = host.querySelector('select');
  const options = [...(select?.querySelectorAll('option') ?? [])].map((o) => ({
    value: o.getAttribute('value') ?? o.textContent ?? '',
    label: o.textContent ?? '',
    ...(o.hasAttribute('disabled') ? { disabled: true } : {}),
  }));
  const value = [...(select?.querySelectorAll('option[selected]') ?? [])].map(
    (o) => o.getAttribute('value') ?? o.textContent ?? '',
  );
  return {
    name: select?.getAttribute('name') ?? '',
    required: select?.hasAttribute('required') ?? false,
    options,
    value,
  };
}

const RENAMES: Readonly<Record<string, string>> = {
  isMulti: '(always multiple)',
  isClearable: 'clearable',
  isSearchable: 'filterable',
  isDisabled: 'disabled',
  isLoading: 'loading',
  closeMenuOnSelect: 'closeOnSelect',
  onInputChange: 'war-search',
  loadOptions: 'dataSource',
  noOptionsMessage: 'noResultsText',
  defaultValue: 'defaultValue',
  menuIsOpen: 'open',
  placeholder: 'placeholder',
  options: 'options',
  onChange: 'war-change',
};

/** Maps a common third-party select configuration onto WarMultiSelect names. */
export function multiSelectConvertConfig(
  config: Readonly<Record<string, unknown>>,
): {
  props: Record<string, unknown>;
  unmapped: string[];
} {
  const props: Record<string, unknown> = {};
  const unmapped: string[] = [];
  for (const [k, v] of Object.entries(config)) {
    const to = RENAMES[k];
    if (!to) unmapped.push(k);
    else if (!to.startsWith('(')) props[to] = v;
  }
  return { props, unmapped };
}

export interface MultiSelectDeprecation {
  name: string;
  since: string;
  replacement: string;
  code: string;
}

/** Names that are deprecated, with their replacement. */
export const MULTI_SELECT_DEPRECATIONS: readonly MultiSelectDeprecation[] = [
  {
    name: 'maxTags',
    since: '0.2',
    replacement: 'maxTagCount',
    code: 'WMS-D001',
  },
  {
    name: 'searchable',
    since: '0.2',
    replacement: 'filterable',
    code: 'WMS-D002',
  },
  {
    name: 'onChange',
    since: '0.1',
    replacement: 'war-change',
    code: 'WMS-D003',
  },
];

/** Deprecated names a configuration still uses. */
export function multiSelectDeprecationsIn(
  config: Readonly<Record<string, unknown>>,
): MultiSelectDeprecation[] {
  return MULTI_SELECT_DEPRECATIONS.filter((d) => d.name in config);
}

/** Files of a minimal standalone project for a framework. */
export function multiSelectExportFiles(
  framework: MultiSelectFramework,
  snippet: string,
  pm: 'npm' | 'pnpm' | 'yarn' = 'npm',
): Record<string, string> {
  const run = pm === 'npm' ? 'npm run' : pm;
  return {
    'package.json': JSON.stringify(
      {
        name: 'war-multi-select-example',
        private: true,
        type: 'module',
        scripts: { dev: 'vite' },
        dependencies: { '@warlockcode/warui': 'latest' },
      },
      null,
      2,
    ),
    [framework === 'react'
      ? 'src/App.tsx'
      : framework === 'vue'
        ? 'src/App.vue'
        : 'src/main.ts']: snippet,
    'README.md': `Run \`${pm} install\` then \`${run} dev\`.`,
  };
}

export interface MultiSelectWarning {
  code: string;
  message: string;
}

/** Development warnings for common misconfigurations. */
export function multiSelectDevWarnings(c: {
  options: readonly unknown[];
  keyOf: (o: unknown) => unknown;
  hasAccessibleName: boolean;
  controlled: boolean;
  hasDefault: boolean;
}): MultiSelectWarning[] {
  const out: MultiSelectWarning[] = [];
  const seen = new Set<unknown>();
  for (const o of c.options) {
    const k = c.keyOf(o);
    if (seen.has(k)) {
      out.push({
        code: 'WMS001',
        message: `duplicate option key ${String(k)}`,
      });
      break;
    }
    seen.add(k);
  }
  if (!c.hasAccessibleName)
    out.push({ code: 'WMS002', message: 'no label or aria-label' });
  if (c.controlled && c.hasDefault)
    out.push({
      code: 'WMS003',
      message: 'value and defaultValue are both set',
    });
  return out;
}

export interface MultiSelectKeyRow {
  keys: string;
  action: string;
}

/** Keyboard bindings as shown in the guidance table. */
export const MULTI_SELECT_KEY_TABLE: readonly MultiSelectKeyRow[] = [
  { keys: 'ArrowDown / ArrowUp', action: 'Move the highlight; opens the list' },
  { keys: 'Enter / Space', action: 'Toggle the highlighted option' },
  { keys: 'Escape', action: 'Close the list' },
  { keys: 'Home / End', action: 'First or last option' },
  { keys: 'Backspace', action: 'Remove the last chip when the input is empty' },
  { keys: 'Ctrl/Cmd + A', action: 'Select all visible options' },
];

/** Names declared by a custom element class through its static properties. */
export function multiSelectDescribeProps(ctor: {
  properties?: Record<string, unknown>;
}): string[] {
  return Object.keys(ctor.properties ?? {}).sort();
}
