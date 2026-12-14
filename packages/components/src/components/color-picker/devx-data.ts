/**
 * Developer-experience data (area 14): pure catalogues and generators with no
 * DOM and no component imports, so docs, tests and tooling share one source.
 */
export const API_VERSION = '0.2.0';
export const SEMVER_POLICY_URL =
  'https://ui.warlockcode.com/color-picker/semver-policy';

/* ---- playground and snippets ---- */
export interface PlaygroundState {
  value: string;
  format: string;
  alpha: boolean;
  swatches: boolean;
  disabled: boolean;
  readOnly: boolean;
  size: 'small' | 'medium' | 'large';
  inline: boolean;
}
export const PLAYGROUND_DEFAULTS: Readonly<PlaygroundState> = {
  value: '#3366ff',
  format: 'hex',
  alpha: false,
  swatches: true,
  disabled: false,
  readOnly: false,
  size: 'medium',
  inline: true,
};
/** Control to option mapping used by the playground, the snippets and the tests. */
export const PLAYGROUND_MAPPING: Readonly<
  Record<keyof PlaygroundState, string>
> = {
  value: 'defaultValue',
  format: 'format',
  alpha: 'showAlpha',
  swatches: 'swatches',
  disabled: 'disabled',
  readOnly: 'readonly',
  size: 'size',
  inline: 'displayMode',
};
const SIZE: Record<PlaygroundState['size'], string | undefined> = {
  small: 'compact',
  medium: undefined,
  large: 'expanded',
};
const SWATCHES = [
  '#ff0000',
  '#ff8800',
  '#ffee00',
  '#00aa44',
  '#0088ff',
  '#6633cc',
  '#ff44aa',
  '#222222',
];
/** Applies a playground state to the element options (the single mapping). */
export function playgroundOptions(
  state: PlaygroundState,
): Record<string, unknown> {
  return {
    defaultValue: state.value,
    format: state.format,
    showAlpha: state.alpha,
    swatches: state.swatches ? SWATCHES : undefined,
    disabled: state.disabled,
    readonly: state.readOnly,
    size: SIZE[state.size] ?? 'comfortable',
    displayMode: state.inline ? 'inline' : 'popover',
  };
}
export type Framework =
  'vanilla' | 'web-component' | 'react' | 'vue' | 'angular';
export function generateSnippet(
  state: PlaygroundState,
  framework: Framework,
  options: { showDefaults?: boolean } = {},
): string {
  const D = PLAYGROUND_DEFAULTS;
  const changed = (k: keyof PlaygroundState) =>
    options.showDefaults || state[k] !== D[k];
  const props: [string, unknown][] = [['defaultValue', state.value]];
  if (changed('format')) props.push(['format', state.format]);
  if (changed('alpha')) props.push(['showAlpha', state.alpha]);
  if (changed('swatches'))
    props.push(['swatches', state.swatches ? 'SWATCHES' : false]);
  if (changed('disabled')) props.push(['disabled', state.disabled]);
  if (changed('readOnly')) props.push(['readonly', state.readOnly]);
  if (changed('size')) props.push(['size', SIZE[state.size] ?? 'comfortable']);
  if (changed('inline'))
    props.push(['displayMode', state.inline ? 'inline' : 'popover']);
  const lit = (v: unknown) =>
    typeof v === 'string' && v !== 'SWATCHES' ? JSON.stringify(v) : String(v);
  const kebab = (s: string) =>
    s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  if (framework === 'vanilla')
    return [
      "import '@warlockcode/warui';",
      "const picker = document.createElement('war-color-picker');",
      ...props.map(([k, v]) => `picker.${k} = ${lit(v)};`),
      "picker.addEventListener('valueChange', (e) => console.log(e.detail.value));",
      'document.body.append(picker);',
    ].join('\n');
  if (framework === 'web-component')
    return `<war-color-picker${props.map(([k, v]) => (typeof v === 'boolean' ? (v ? ` ${kebab(k)}` : '') : typeof v === 'string' && v !== 'SWATCHES' ? ` ${kebab(k)}=${JSON.stringify(v)}` : '')).join('')}></war-color-picker>\n<script type="module">\n  document.querySelector('war-color-picker').addEventListener('valueChange', (e) => console.log(e.detail.value));\n</script>`;
  if (framework === 'react')
    return `<WarColorPicker${props.map(([k, v]) => ` ${k}={${lit(v)}}`).join('')} onValueChange={(e) => console.log(e.detail.value)} />`;
  if (framework === 'vue')
    return `<WarColorPicker${props.map(([k, v]) => ` :${kebab(k)}="${lit(v).replace(/"/g, "'")}"`).join('')} @value-change="(e) => console.log(e.detail.value)" />`;
  return `<war-color-picker${props.map(([k, v]) => ` [${k}]="${lit(v).replace(/"/g, "'")}"`).join('')} (valueChange)="log($event.detail.value)"></war-color-picker>`;
}

/* ---- keyboard map ---- */
export interface KeyRow {
  id: string;
  key: string;
  target: 'area' | 'hue' | 'alpha';
  channel: 's' | 'v' | 'h' | 'a';
  /** Expected change as a function of the step settings; null means "set to the value". */
  delta(step: number, large: number): number | { to: number };
  description: string;
}
export const KEYBOARD_MAP: readonly KeyRow[] = [
  {
    id: 'K01',
    key: 'ArrowRight',
    target: 'area',
    channel: 's',
    delta: (s) => s,
    description: 'Raise saturation by one step',
  },
  {
    id: 'K02',
    key: 'ArrowLeft',
    target: 'area',
    channel: 's',
    delta: (s) => -s,
    description: 'Lower saturation by one step',
  },
  {
    id: 'K03',
    key: 'ArrowUp',
    target: 'area',
    channel: 'v',
    delta: (s) => s,
    description: 'Raise brightness by one step',
  },
  {
    id: 'K04',
    key: 'ArrowDown',
    target: 'area',
    channel: 'v',
    delta: (s) => -s,
    description: 'Lower brightness by one step',
  },
  {
    id: 'K05',
    key: 'PageUp',
    target: 'area',
    channel: 'v',
    delta: (_s, l) => l,
    description: 'Raise brightness by the large step',
  },
  {
    id: 'K06',
    key: 'Home',
    target: 'hue',
    channel: 'h',
    delta: () => ({ to: 0 }),
    description: 'Jump the hue to 0',
  },
  {
    id: 'K07',
    key: 'End',
    target: 'hue',
    channel: 'h',
    delta: () => ({ to: 0 }),
    description: 'Jump the hue to its end (360 normalises to 0)',
  },
  {
    id: 'K08',
    key: 'ArrowRight',
    target: 'hue',
    channel: 'h',
    delta: (s) => s,
    description: 'Raise hue by one step',
  },
  {
    id: 'K09',
    key: 'PageDown',
    target: 'hue',
    channel: 'h',
    delta: (_s, l) => -l,
    description: 'Lower hue by the large step',
  },
  {
    id: 'K10',
    key: 'ArrowRight',
    target: 'alpha',
    channel: 'a',
    delta: () => 0.01,
    description: 'Raise opacity by one percent',
  },
];
export const TAB_ORDER = ['area', 'hue', 'alpha'] as const;

/* ---- seeded property tests ---- */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const colorEquals = (
  a: readonly number[],
  b: readonly number[],
  tolerance = 0,
): boolean =>
  a.length === b.length && a.every((n, i) => Math.abs(n - b[i]!) <= tolerance);

/* ---- fuzz ---- */
export function fuzzString(rand: () => number): string {
  const alphabet =
    '#()%,./ -+0123456789abcdefghijklmnopqrstuvwxyzRGBHSLé\u0000\n\t;';
  const pieces = [
    'rgb(',
    'hsl(',
    'oklch(',
    '#',
    'var(--x)',
    'calc(1+1)',
    'none',
    'NaN',
    'Infinity',
    '1e999',
    '\u{1F308}',
  ];
  let s = '';
  const n = Math.floor(rand() * 24);
  for (let i = 0; i < n; i++)
    s +=
      rand() < 0.2
        ? pieces[Math.floor(rand() * pieces.length)]!
        : alphabet[Math.floor(rand() * alphabet.length)]!;
  return s;
}

/* ---- warnings catalogue ---- */
export interface WarningCode {
  code: string;
  match: RegExp;
  condition: string;
  fix: string;
}
export const WARNING_CODES: readonly WarningCode[] = [
  {
    code: 'WCP-W001',
    match: /Invalid adaptiveRules/,
    condition: 'adaptiveRules is not a valid rule list',
    fix: 'Pass an array of { query, mode } rules.',
  },
  {
    code: 'WCP-W002',
    match: /Custom trigger must render a focusable control/,
    condition: 'The custom trigger has no focusable element',
    fix: 'Render a button or anchor in the trigger slot.',
  },
  {
    code: 'WCP-W003',
    match: /Incompatible slider position/,
    condition: 'sliderPosition does not fit the orientation',
    fix: 'Use top/bottom for horizontal and start/end for vertical sliders.',
  },
  {
    code: 'WCP-W004',
    match: /Empty panels fall back/,
    condition: 'panels is an empty list',
    fix: 'List at least one panel.',
  },
  {
    code: 'WCP-W005',
    match: /Duplicate panels are ignored/,
    condition: 'panels contains the same panel twice',
    fix: 'Remove the duplicate entry.',
  },
  {
    code: 'WCP-W006',
    match: /Alpha is disabled/,
    condition: 'An alpha panel was requested while showAlpha is off',
    fix: 'Set showAlpha or remove the alpha panel.',
  },
  {
    code: 'WCP-W007',
    match: /stored custom swatch/,
    condition: 'A persisted custom swatch is not a valid color',
    fix: 'Clear the stored swatches or migrate them.',
  },
  {
    code: 'WCP-W008',
    match: /swatchSize below 12/,
    condition: 'swatchSize is smaller than the 12px minimum',
    fix: 'Use 12 or more.',
  },
  {
    code: 'WCP-W009',
    match: /Portal target .* was not found/,
    condition: 'portalTarget does not match an element',
    fix: 'Create the target before opening or use viewport.',
  },
  {
    code: 'WCP-W010',
    match: /No accessible name/,
    condition: 'The picker has no label or aria-label',
    fix: 'Add a label, aria-label or aria-labelledby.',
  },
  {
    code: 'WCP-W011',
    match: /Deprecated option/,
    condition: 'A deprecated option alias was used',
    fix: 'Use the replacement named in the message.',
  },
];
export function codeFor(message: string): string {
  return WARNING_CODES.find((w) => w.match.test(message))?.code ?? 'WCP-W000';
}

/* ---- lifecycle ---- */
export interface Deprecation {
  name: string;
  replacement: string;
  since: string;
  removeIn: string;
}
export const DEPRECATIONS: readonly Deprecation[] = [
  {
    name: 'usePointerCapture',
    replacement: 'capturePointer',
    since: '0.2.0',
    removeIn: '1.0.0',
  },
  {
    name: 'wheelEnabled',
    replacement: 'wheelAdjust',
    since: '0.2.0',
    removeIn: '1.0.0',
  },
];
export const EXPERIMENTAL: readonly string[] = [
  'prewarm',
  'geometryCache',
  'instrumentation',
  'cloneState',
];
export interface ChangelogEntry {
  version: string;
  date: string;
  category: 'added' | 'changed' | 'deprecated' | 'removed' | 'fixed';
  breaking: boolean;
  text: string;
  link?: string;
}
export const CHANGELOG: readonly ChangelogEntry[] = [
  {
    version: '0.2.0',
    date: '2026-12-13',
    category: 'added',
    breaking: false,
    text: 'Pointer interaction, popover positioning, render strategies and integration helpers.',
    link: 'https://github.com/jmmana/warui/pull/3766',
  },
  {
    version: '0.2.0',
    date: '2026-12-13',
    category: 'deprecated',
    breaking: false,
    text: 'usePointerCapture and wheelEnabled are deprecated aliases.',
    link: 'https://github.com/jmmana/warui/pull/3766',
  },
  {
    version: '0.1.0',
    date: '2026-11-30',
    category: 'added',
    breaking: false,
    text: 'First release of the color picker foundation.',
  },
];
export interface DocsVersion {
  version: string;
  supportedUntil: string;
}
export const DOCS_VERSIONS: readonly DocsVersion[] = [
  { version: '0.2.0', supportedUntil: '2027-12-31' },
  { version: '0.1.0', supportedUntil: '2027-03-31' },
];
export function isSupported(version: string, now: Date): boolean {
  const v = DOCS_VERSIONS.find((d) => d.version === version);
  return !!v && now.getTime() <= new Date(v.supportedUntil).getTime();
}
export const versionedPath = (version: string, path: string): string =>
  `/v${version}${path}`;

/* ---- gallery ---- */
export interface GalleryState {
  id: string;
  size: 'compact' | 'comfortable' | 'expanded';
  theme: 'light' | 'dark';
  state: 'default' | 'disabled' | 'readonly' | 'alpha';
}
export function galleryMatrix(): GalleryState[] {
  const out: GalleryState[] = [];
  for (const size of ['compact', 'comfortable', 'expanded'] as const)
    for (const theme of ['light', 'dark'] as const)
      for (const state of ['default', 'disabled', 'readonly', 'alpha'] as const)
        out.push({ id: `${size}-${theme}-${state}`, size, theme, state });
  for (const theme of ['light', 'dark'] as const)
    for (const state of [
      'rtl',
      'reduced-motion',
      'forced-colors',
      'popover',
    ] as const)
      out.push({
        id: `comfortable-${theme}-${state}`,
        size: 'comfortable',
        theme,
        state: state as GalleryState['state'],
      });
  return out;
}

/* ---- migration ---- */
export type LegacySource = 'native-input' | 'callback-picker';
export interface MigrationResult {
  props: Record<string, unknown>;
  unmapped: { option: string; reason: string }[];
  events: Record<string, string>;
}
const NATIVE: Record<string, string | null> = {
  value: 'defaultValue',
  name: 'name',
  required: 'required',
  disabled: 'disabled',
  oninput: null,
  onchange: null,
  list: 'swatches',
};
const CALLBACK: Record<string, string | null> = {
  color: 'defaultValue',
  onChange: null,
  onChangeComplete: null,
  disableAlpha: null,
  presetColors: 'swatches',
};
export function mapLegacyOptions(
  source: LegacySource,
  config: Record<string, unknown>,
): MigrationResult {
  const table = source === 'native-input' ? NATIVE : CALLBACK;
  const out: MigrationResult = { props: {}, unmapped: [], events: {} };
  for (const [key, value] of Object.entries(config)) {
    if (!(key in table))
      out.unmapped.push({
        option: key,
        reason: 'No equivalent option exists.',
      });
    else if (table[key] === null) {
      if (key === 'disableAlpha') out.props.showAlpha = !value;
      else
        out.events[key] =
          key === 'oninput' || key === 'onChange'
            ? 'valueInput'
            : 'valueChange';
    } else out.props[table[key]!] = value;
  }
  if (source === 'native-input') out.props.format = 'hex';
  return out;
}
