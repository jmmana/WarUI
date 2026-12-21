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


const getT = (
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
  getT('surface', '--war-color-surface', 'Canvas', 'color', 'Panel background.'),
  getT('text', '--war-color-on-surface', 'CanvasText', 'color', 'Text colour.'),
  getT(
    'muted',
    '--war-color-on-surface-muted',
    'GrayText',
    'color',
    'Secondary text.',
  ),
  getT(
    'border',
    '--war-color-border',
    'ButtonBorder',
    'color',
    'Panel and control borders.',
  ),
  getT(
    'accent',
    '--war-color-primary',
    'Highlight',
    'color',
    'Selected rows and drop marks.',
  ),
  getT(
    'on-accent',
    '--war-color-on-primary',
    'HighlightText',
    'color',
    'Text on the accent.',
  ),
  getT(
    'danger',
    '--war-color-danger',
    'CanvasText',
    'color',
    'Errors and invalid drops.',
  ),
  getT(
    'focus-ring-color',
    '--war-color-focus-ring',
    'Highlight',
    'color',
    'Keyboard focus ring.',
  ),
  getT('radius', '--war-radius-md', '0.375rem', 'radius', 'Panel corner radius.'),
  getT('space-sm', '--war-space-sm', '0.5rem', 'space', 'Small gap.'),
  getT('space-md', '--war-space-md', '1rem', 'space', 'Panel gap.'),
  getT(
    'padding-inline',
    '--war-space-sm',
    '0.5rem',
    'space',
    'Inline padding of rows.',
  ),
  getT(
    'padding-block',
    '--war-space-xs',
    '0.25rem',
    'space',
    'Block padding of rows.',
  ),
  getT('font-size', '--war-font-size-md', '1rem', 'type', 'Base font size.'),
  getT(
    'size-font',
    '--war-font-size-md',
    '1rem',
    'type',
    'Font size of the active size.',
  ),
  getT(
    'size-item-height',
    '--war-space-xl',
    '2.25rem',
    'size',
    'Row height of the active size.',
  ),
  getT(
    'size-icon',
    '--war-space-lg',
    '1rem',
    'size',
    'Icon size of the active size.',
  ),
  getT(
    'size-button',
    '--war-space-xl',
    '2.25rem',
    'size',
    'Move button size of the active size.',
  ),
  getT(
    'density-padding',
    '--war-space-sm',
    '0.5rem',
    'space',
    'Padding of the active density.',
  ),
  getT(
    'density-gap',
    '--war-space-sm',
    '0.5rem',
    'space',
    'Gap of the active density.',
  ),
  getT('pane-width', '--war-size-pane', '14rem', 'size', 'Panel width.'),
  getT('pane-height', '--war-size-pane-height', '16rem', 'size', 'List height.'),
  getT(
    'focus-ring-width',
    '--war-focus-ring-width',
    '3px',
    'size',
    'Focus ring thickness.',
  ),
  getT(
    'focus-ring-offset',
    '--war-focus-ring-offset',
    '-3px',
    'size',
    'Focus ring offset.',
  ),
  getT(
    'selected-indicator',
    '--war-selected-indicator',
    "'✓'",
    'type',
    'Mark shown on selected rows in high contrast.',
  ),
  getT(
    'motion-duration',
    '--war-motion-duration',
    '150ms',
    'motion',
    'Transfer animation duration.',
  ),
  getT(
    'motion-easing',
    '--war-motion-easing',
    'ease',
    'motion',
    'Transfer animation easing.',
  ),
  getT(
    'motion-stagger',
    '--war-motion-stagger',
    '20ms',
    'motion',
    'Delay between rows.',
  ),
  getT(
    'motion-reduced-duration',
    '--war-motion-reduced-duration',
    '0ms',
    'motion',
    'Duration under reduced motion.',
  ),
  getT('icon-size', '--war-icon-size', '1em', 'size', 'Built-in icon size.'),
];


/** Gets camel. */
export const getCamel = (n: string): string =>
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
  transferTokenInventory.map((x) => [getCamel(x.name), `var(${x.name})`]),
) as WarTransferTokens;


/** Gets transfer token name. */
export const getTransferTokenName = (key: WarTransferTokenKey): string =>
  `--war-transfer-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
