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


export const camel = (n: string): string =>
  n
    .replace(/^--war-transfer-/, '')
    .replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());


export type Camel<S extends string> = S extends `${infer A}-${infer B}`
  ? `${A}${Capitalize<Camel<B>>}`
  : S;

export const TOKEN_KEYS = [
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


/** `var(--war-transfer-*)` references, keyed by camelCase token name. */
export const warTransferTokens = Object.fromEntries(
  transferTokenInventory.map((x) => [camel(x.name), `var(${x.name})`]),
) as WarTransferTokens;


export const transferTokenName = (key: WarTransferTokenKey): string =>
  `--war-transfer-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
