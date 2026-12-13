/** Design tokens, parts, theme exchange and contrast checks (no DOM). */

export interface TransferToken {
  name: string;
  /** The global token it falls back to. */
  global: string;
  /** The last-resort value. */
  fallback: string;
  category: 'color' | 'size' | 'space' | 'radius' | 'motion' | 'type';
  description: string;
}

const t = (
  name: string,
  global: string,
  fallback: string,
  category: TransferToken['category'],
  description: string,
): TransferToken => ({
  name: `--war-transfer-${name}`,
  global,
  fallback,
  category,
  description,
});

export const transferTokenInventory: readonly TransferToken[] = [
  t('surface', '--war-color-surface', 'Canvas', 'color', 'Panel background.'),
  t('text', '--war-color-on-surface', 'CanvasText', 'color', 'Text colour.'),
  t(
    'muted',
    '--war-color-on-surface-muted',
    'GrayText',
    'color',
    'Secondary text.',
  ),
  t(
    'border',
    '--war-color-border',
    'ButtonBorder',
    'color',
    'Panel and control borders.',
  ),
  t(
    'accent',
    '--war-color-primary',
    'Highlight',
    'color',
    'Selected rows and drop marks.',
  ),
  t(
    'on-accent',
    '--war-color-on-primary',
    'HighlightText',
    'color',
    'Text on the accent.',
  ),
  t(
    'danger',
    '--war-color-danger',
    'CanvasText',
    'color',
    'Errors and invalid drops.',
  ),
  t(
    'focus-ring-color',
    '--war-color-focus-ring',
    'Highlight',
    'color',
    'Keyboard focus ring.',
  ),
  t('radius', '--war-radius-md', '0.375rem', 'radius', 'Panel corner radius.'),
  t('space-sm', '--war-space-sm', '0.5rem', 'space', 'Small gap.'),
  t('space-md', '--war-space-md', '1rem', 'space', 'Panel gap.'),
  t(
    'padding-inline',
    '--war-space-sm',
    '0.5rem',
    'space',
    'Inline padding of rows.',
  ),
  t(
    'padding-block',
    '--war-space-xs',
    '0.25rem',
    'space',
    'Block padding of rows.',
  ),
  t('font-size', '--war-font-size-md', '1rem', 'type', 'Base font size.'),
  t(
    'size-font',
    '--war-font-size-md',
    '1rem',
    'type',
    'Font size of the active size.',
  ),
  t(
    'size-item-height',
    '--war-space-xl',
    '2.25rem',
    'size',
    'Row height of the active size.',
  ),
  t(
    'size-icon',
    '--war-space-lg',
    '1rem',
    'size',
    'Icon size of the active size.',
  ),
  t(
    'size-button',
    '--war-space-xl',
    '2.25rem',
    'size',
    'Move button size of the active size.',
  ),
  t(
    'density-padding',
    '--war-space-sm',
    '0.5rem',
    'space',
    'Padding of the active density.',
  ),
  t(
    'density-gap',
    '--war-space-sm',
    '0.5rem',
    'space',
    'Gap of the active density.',
  ),
  t('pane-width', '--war-size-pane', '14rem', 'size', 'Panel width.'),
  t('pane-height', '--war-size-pane-height', '16rem', 'size', 'List height.'),
  t(
    'focus-ring-width',
    '--war-focus-ring-width',
    '3px',
    'size',
    'Focus ring thickness.',
  ),
  t(
    'focus-ring-offset',
    '--war-focus-ring-offset',
    '-3px',
    'size',
    'Focus ring offset.',
  ),
  t(
    'selected-indicator',
    '--war-selected-indicator',
    "'✓'",
    'type',
    'Mark shown on selected rows in high contrast.',
  ),
  t(
    'motion-duration',
    '--war-motion-duration',
    '150ms',
    'motion',
    'Transfer animation duration.',
  ),
  t(
    'motion-easing',
    '--war-motion-easing',
    'ease',
    'motion',
    'Transfer animation easing.',
  ),
  t(
    'motion-stagger',
    '--war-motion-stagger',
    '20ms',
    'motion',
    'Delay between rows.',
  ),
  t(
    'motion-reduced-duration',
    '--war-motion-reduced-duration',
    '0ms',
    'motion',
    'Duration under reduced motion.',
  ),
  t('icon-size', '--war-icon-size', '1em', 'size', 'Built-in icon size.'),
];

const camel = (n: string): string =>
  n
    .replace(/^--war-transfer-/, '')
    .replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

type Camel<S extends string> = S extends `${infer A}-${infer B}`
  ? `${A}${Capitalize<Camel<B>>}`
  : S;
const TOKEN_KEYS = [
  'surface',
  'text',
  'muted',
  'border',
  'accent',
  'onAccent',
  'danger',
  'focusRingColor',
  'radius',
  'spaceSm',
  'spaceMd',
  'paddingInline',
  'paddingBlock',
  'fontSize',
  'sizeFont',
  'sizeItemHeight',
  'sizeIcon',
  'sizeButton',
  'densityPadding',
  'densityGap',
  'paneWidth',
  'paneHeight',
  'focusRingWidth',
  'focusRingOffset',
  'selectedIndicator',
  'motionDuration',
  'motionEasing',
  'motionStagger',
  'motionReducedDuration',
  'iconSize',
] as const;
export type WarTransferTokenKey = (typeof TOKEN_KEYS)[number];
export type WarTransferTokens = Record<WarTransferTokenKey, string>;
export type WarTransferTokenOverrides = Partial<
  Record<WarTransferTokenKey, string>
>;
export type { Camel as TransferCamel };

/** `var(--war-transfer-*)` references, keyed by camelCase token name. */
export const warTransferTokens = Object.fromEntries(
  transferTokenInventory.map((x) => [camel(x.name), `var(${x.name})`]),
) as WarTransferTokens;

export const transferTokenName = (key: WarTransferTokenKey): string =>
  `--war-transfer-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

/** The documented part names. */
export const transferParts = [
  'select-all',
  'sort',
  'label',
  'root',
  'base',
  'panel',
  'panel-source',
  'panel-target',
  'pane',
  'header',
  'title',
  'count',
  'search',
  'search-input',
  'search-icon',
  'list',
  'item',
  'item-checkbox',
  'item-label',
  'item-icon',
  'item-check',
  'item-move',
  'actions',
  'buttons',
  'button',
  'button-move-right',
  'button-move-left',
  'button-move-all-right',
  'button-move-all-left',
  'button-forward',
  'button-back',
  'empty',
  'no-results',
  'footer',
  'live',
  'error',
  'history',
  'summary',
  'group-header',
  'order-buttons',
  'tabs',
  'hint',
  'remove',
  'history-button',
  'history-undo',
  'history-redo',
  'toolbar',
  'sort-direction',
  'item-main',
  'order-button',
  'bucket-button',
  'icon',
  'checkbox',
  'counter',
  'counts',
  'pending',
  'group-count',
  'empty-icon',
] as const;
export type WarTransferPart = (typeof transferParts)[number];
export interface TransferPartState {
  selected: boolean;
  disabled: boolean;
  focused: boolean;
  side: string;
}
export type TransferClassName =
  string | ((state: TransferPartState) => string | undefined);

/** The state attributes every themed row or panel can expose. */
export const transferStateAttributes = [
  'data-selected',
  'data-disabled',
  'data-focus-visible',
  'data-dragging',
  'data-drop-target',
  'data-side',
  'data-empty',
  'data-transferring',
] as const;

// ---- theme exchange ---------------------------------------------------------

export type TransferThemeFormat = 'css' | 'json' | 'ts';
export function transferThemeExport(
  tokens: WarTransferTokenOverrides,
  format: TransferThemeFormat = 'css',
  selector = 'war-transfer-list',
): string {
  const entries = Object.entries(tokens).filter(
    ([, v]) => v !== undefined,
  ) as Array<[WarTransferTokenKey, string]>;
  if (format === 'json') {
    const out: Record<string, { $value: string; $type: string }> = {};
    for (const [k, v] of entries) {
      const meta = transferTokenInventory.find((x) => camel(x.name) === k);
      out[k] = { $value: v, $type: meta?.category ?? 'color' };
    }
    return JSON.stringify({ transfer: out }, null, 2);
  }
  if (format === 'ts')
    return `export const theme = ${JSON.stringify(Object.fromEntries(entries), null, 2)} as const;\n`;
  return `${selector} {\n${entries.map(([k, v]) => `  ${transferTokenName(k)}: ${v};`).join('\n')}\n}\n`;
}
export function transferThemeImport(source: string): WarTransferTokenOverrides {
  const known = new Set<string>(TOKEN_KEYS);
  const out: Record<string, string> = {};
  const text = source.trim();
  if (text.startsWith('{')) {
    const data = JSON.parse(text) as {
      transfer?: Record<string, { $value?: string }>;
    };
    for (const [k, v] of Object.entries(data.transfer ?? {}))
      if (known.has(k) && typeof v.$value === 'string') out[k] = v.$value;
    return out;
  }
  for (const m of text.matchAll(/--war-transfer-([a-z-]+):\s*([^;]+);/g)) {
    const key = camel(`--war-transfer-${m[1] ?? ''}`);
    if (known.has(key)) out[key] = (m[2] ?? '').trim();
  }
  return out;
}
export const transferThemeToQuery = (
  tokens: WarTransferTokenOverrides,
): string => new URLSearchParams(Object.entries(tokens)).toString();
export function transferThemeFromQuery(
  query: string,
): WarTransferTokenOverrides {
  const known = new Set<string>(TOKEN_KEYS);
  const out: Record<string, string> = {};
  for (const [k, v] of new URLSearchParams(query)) if (known.has(k)) out[k] = v;
  return out;
}

// ---- contrast ---------------------------------------------------------------

export type TransferRgb = readonly [number, number, number];
const lin = (c: number): number => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
export const transferLuminance = (c: TransferRgb): number =>
  0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
/** WCAG 2.x contrast ratio between two colours. */
export function transferContrastRatio(a: TransferRgb, b: TransferRgb): number {
  const x = transferLuminance(a);
  const y = transferLuminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
/** The token pairs a theme must keep legible. */
export const transferContrastPairs: ReadonlyArray<{
  fg: WarTransferTokenKey;
  bg: WarTransferTokenKey;
  min: number;
  label: string;
}> = [
  { fg: 'text', bg: 'surface', min: 4.5, label: 'Text on panel' },
  { fg: 'muted', bg: 'surface', min: 4.5, label: 'Secondary text on panel' },
  { fg: 'onAccent', bg: 'accent', min: 4.5, label: 'Selected row text' },
  { fg: 'focusRingColor', bg: 'surface', min: 3, label: 'Focus ring on panel' },
  { fg: 'border', bg: 'surface', min: 3, label: 'Border on panel' },
  { fg: 'danger', bg: 'surface', min: 4.5, label: 'Error text on panel' },
];
export interface TransferContrastRow {
  label: string;
  fg: string;
  bg: string;
  ratio: number;
  min: number;
  pass: boolean;
}
export function transferContrastReport(
  resolve: (key: WarTransferTokenKey) => TransferRgb,
): TransferContrastRow[] {
  return transferContrastPairs.map((p) => {
    const ratio =
      Math.round(transferContrastRatio(resolve(p.fg), resolve(p.bg)) * 100) /
      100;
    return {
      label: p.label,
      fg: p.fg,
      bg: p.bg,
      ratio,
      min: p.min,
      pass: ratio >= p.min,
    };
  });
}
export const transferContrastCsv = (
  rows: readonly TransferContrastRow[],
): string =>
  [
    'label,fg,bg,ratio,min,pass',
    ...rows.map(
      (r) => `${r.label},${r.fg},${r.bg},${r.ratio},${r.min},${r.pass}`,
    ),
  ].join('\n');
/** Every theme x scheme x state combination of the preview matrix. */
export function transferPreviewMatrix(
  themes: readonly string[] = ['light', 'dark', 'high-contrast'],
  states: readonly string[] = [
    'default',
    'hover',
    'focus',
    'selected',
    'disabled',
  ],
): Array<{ theme: string; state: string }> {
  return themes.flatMap((theme) => states.map((state) => ({ theme, state })));
}

// ---- Tailwind ---------------------------------------------------------------

/** A Tailwind preset whose theme keys reference the CSS variables. */
export const warTransferTailwindPreset = {
  theme: {
    extend: {
      colors: Object.fromEntries(
        transferTokenInventory
          .filter((x) => x.category === 'color')
          .map((x) => [
            `war-transfer-${camel(x.name).replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`,
            `var(${x.name})`,
          ]),
      ),
      spacing: Object.fromEntries(
        transferTokenInventory
          .filter((x) => x.category === 'space')
          .map((x) => [
            x.name.replace('--war-transfer-', 'war-transfer-'),
            `var(${x.name})`,
          ]),
      ),
      borderRadius: { 'war-transfer': 'var(--war-transfer-radius)' },
    },
  },
} as const;
