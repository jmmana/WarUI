import { mulberry32 as seededRandom } from '../../base/reliability-kit.js';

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


/* ---- seeded property tests ---- */
export function mulberry32(seed: number): () => number {
  return seededRandom(seed);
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
export type { KeyRow } from './devx-keyboard-map.js';
export { KEYBOARD_MAP, TAB_ORDER } from './devx-keyboard-map.js';
export type { WarningCode, Deprecation, ChangelogEntry, DocsVersion } from './devx-warnings.js';
export { WARNING_CODES, codeFor, DEPRECATIONS, EXPERIMENTAL, CHANGELOG, DOCS_VERSIONS, isSupported, versionedPath } from './devx-warnings.js';
