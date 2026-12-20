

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

const handleT = (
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
  handleT('surface', '--war-color-surface', 'Canvas', 'color', 'Panel background.'),
  handleT('text', '--war-color-on-surface', 'CanvasText', 'color', 'Text colour.'),
  handleT(
    'muted',
    '--war-color-on-surface-muted',
    'GrayText',
    'color',
    'Secondary text.',
  ),
  handleT(
    'border',
    '--war-color-border',
    'ButtonBorder',
    'color',
    'Panel and control borders.',
  ),
  handleT(
    'accent',
    '--war-color-primary',
    'Highlight',
    'color',
    'Selected rows and drop marks.',
  ),
  handleT(
    'on-accent',
    '--war-color-on-primary',
    'HighlightText',
    'color',
    'Text on the accent.',
  ),
  handleT(
    'danger',
    '--war-color-danger',
    'CanvasText',
    'color',
    'Errors and invalid drops.',
  ),
  handleT(
    'focus-ring-color',
    '--war-color-focus-ring',
    'Highlight',
    'color',
    'Keyboard focus ring.',
  ),
  handleT('radius', '--war-radius-md', '0.375rem', 'radius', 'Panel corner radius.'),
  handleT('space-sm', '--war-space-sm', '0.5rem', 'space', 'Small gap.'),
  handleT('space-md', '--war-space-md', '1rem', 'space', 'Panel gap.'),
  handleT(
    'padding-inline',
    '--war-space-sm',
    '0.5rem',
    'space',
    'Inline padding of rows.',
  ),
  handleT(
    'padding-block',
    '--war-space-xs',
    '0.25rem',
    'space',
    'Block padding of rows.',
  ),
  handleT('font-size', '--war-font-size-md', '1rem', 'type', 'Base font size.'),
  handleT(
    'size-font',
    '--war-font-size-md',
    '1rem',
    'type',
    'Font size of the active size.',
  ),
  handleT(
    'size-item-height',
    '--war-space-xl',
    '2.25rem',
    'size',
    'Row height of the active size.',
  ),
  handleT(
    'size-icon',
    '--war-space-lg',
    '1rem',
    'size',
    'Icon size of the active size.',
  ),
  handleT(
    'size-button',
    '--war-space-xl',
    '2.25rem',
    'size',
    'Move button size of the active size.',
  ),
  handleT(
    'density-padding',
    '--war-space-sm',
    '0.5rem',
    'space',
    'Padding of the active density.',
  ),
  handleT(
    'density-gap',
    '--war-space-sm',
    '0.5rem',
    'space',
    'Gap of the active density.',
  ),
  handleT('pane-width', '--war-size-pane', '14rem', 'size', 'Panel width.'),
  handleT('pane-height', '--war-size-pane-height', '16rem', 'size', 'List height.'),
  handleT(
    'focus-ring-width',
    '--war-focus-ring-width',
    '3px',
    'size',
    'Focus ring thickness.',
  ),
  handleT(
    'focus-ring-offset',
    '--war-focus-ring-offset',
    '-3px',
    'size',
    'Focus ring offset.',
  ),
  handleT(
    'selected-indicator',
    '--war-selected-indicator',
    "'✓'",
    'type',
    'Mark shown on selected rows in high contrast.',
  ),
  handleT(
    'motion-duration',
    '--war-motion-duration',
    '150ms',
    'motion',
    'Transfer animation duration.',
  ),
  handleT(
    'motion-easing',
    '--war-motion-easing',
    'ease',
    'motion',
    'Transfer animation easing.',
  ),
  handleT(
    'motion-stagger',
    '--war-motion-stagger',
    '20ms',
    'motion',
    'Delay between rows.',
  ),
  handleT(
    'motion-reduced-duration',
    '--war-motion-reduced-duration',
    '0ms',
    'motion',
    'Duration under reduced motion.',
  ),
  handleT('icon-size', '--war-icon-size', '1em', 'size', 'Built-in icon size.'),
];

/** Handles camel. */
export const handleCamel = (n: string): string =>
  n
    .replace(/^--war-transfer-/, '')
    .replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

type Camel<S extends string> = S extends `${infer A}-${infer B}`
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

export type { Camel as TransferCamel };

/** `var(--war-transfer-*)` references, keyed by camelCase token name. */
export const warTransferTokens = Object.fromEntries(
  transferTokenInventory.map((x) => [handleCamel(x.name), `var(${x.name})`]),
) as WarTransferTokens;

/** Handles transfer token name. */
export const handleTransferTokenName = (key: WarTransferTokenKey): string =>
  `--war-transfer-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
