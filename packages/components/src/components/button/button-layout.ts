export const BUTTON_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
export const BUTTON_DENSITIES = ['compact', 'comfortable', 'spacious'] as const;
export const BUTTON_SHAPES = [
  'default',
  'square',
  'rounded',
  'pill',
  'circle',
] as const;
export const BUTTON_CONTENT_ALIGNS = [
  'start',
  'center',
  'end',
  'space-between',
] as const;
export const BUTTON_OVERFLOWS = ['visible', 'ellipsis', 'wrap', 'clip'] as const;
export const BUTTON_ICON_ALIGNS = ['center', 'top'] as const;
export const BUTTON_TEXT_ALIGNS = ['start', 'center', 'end'] as const;
export const BUTTON_SELF_ALIGNS = ['stretch', 'start', 'center', 'end'] as const;
export const BUTTON_RESPONSIVE_MODES = ['viewport', 'container'] as const;
export const BUTTON_HIT_AREAS = ['none', 'aa', 'aaa'] as const;
export const BUTTON_HIT_AREA_POINTERS = ['coarse', 'always'] as const;
export const BUTTON_BREAKPOINT_KEYS = ['base', 'sm', 'md', 'lg', 'xl'] as const;

export type WarButtonNamedSize = (typeof BUTTON_SIZES)[number];
export type WarButtonDensity = (typeof BUTTON_DENSITIES)[number];
export type WarButtonShape = (typeof BUTTON_SHAPES)[number];
export type WarButtonContentAlign = (typeof BUTTON_CONTENT_ALIGNS)[number];
export type WarButtonOverflow = (typeof BUTTON_OVERFLOWS)[number];
export type WarButtonIconAlign = (typeof BUTTON_ICON_ALIGNS)[number];
export type WarButtonTextAlign = (typeof BUTTON_TEXT_ALIGNS)[number];
export type WarButtonSelfAlign = (typeof BUTTON_SELF_ALIGNS)[number];
export type WarButtonResponsiveMode = (typeof BUTTON_RESPONSIVE_MODES)[number];
export type WarButtonHitArea = (typeof BUTTON_HIT_AREAS)[number] | (string & {}) | number;
export type WarButtonHitAreaPointer = (typeof BUTTON_HIT_AREA_POINTERS)[number];
export type WarButtonStableWidth = boolean | 'lock' | readonly string[];
export type WarButtonBreakpointKey = (typeof BUTTON_BREAKPOINT_KEYS)[number];
export type WarButtonBreakpointMap<T> = Partial<Record<WarButtonBreakpointKey, T>>;

export interface WarButtonCustomSize {
  height?: string | number;
  paddingInline?: string | number;
  fontSize?: string | number;
  iconSize?: string | number;
  gap?: string | number;
}

export type WarButtonSize =
  | WarButtonNamedSize
  | WarButtonCustomSize
  | WarButtonBreakpointMap<WarButtonNamedSize | WarButtonCustomSize>;

export interface WarButtonBreakpoints {
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
}

export const DEFAULT_BUTTON_BREAKPOINTS: Readonly<Required<WarButtonBreakpoints>> = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
};

export interface WarButtonSizeTokenEntry {
  readonly height: string;
  readonly heightPx: number;
  readonly paddingInline: string;
  readonly paddingInlinePx: number;
  readonly fontSize: string;
  readonly fontSizePx: number;
  readonly iconSize: string;
  readonly iconSizePx: number;
  readonly gap: string;
  readonly gapPx: number;
}

export const BUTTON_SIZE_TOKENS: Readonly<
  Record<WarButtonNamedSize, WarButtonSizeTokenEntry>
> = {
  xs: {
    height: '1.75rem',
    heightPx: 28,
    paddingInline: '0.5rem',
    paddingInlinePx: 8,
    fontSize: '0.75rem',
    fontSizePx: 12,
    iconSize: '0.875rem',
    iconSizePx: 14,
    gap: '0.25rem',
    gapPx: 4,
  },
  sm: {
    height: '2rem',
    heightPx: 32,
    paddingInline: '0.625rem',
    paddingInlinePx: 10,
    fontSize: '0.875rem',
    fontSizePx: 14,
    iconSize: '1rem',
    iconSizePx: 16,
    gap: '0.375rem',
    gapPx: 6,
  },
  md: {
    height: '2.25rem',
    heightPx: 36,
    paddingInline: '0.75rem',
    paddingInlinePx: 12,
    fontSize: '1rem',
    fontSizePx: 16,
    iconSize: '1.125rem',
    iconSizePx: 18,
    gap: '0.5rem',
    gapPx: 8,
  },
  lg: {
    height: '2.75rem',
    heightPx: 44,
    paddingInline: '1rem',
    paddingInlinePx: 16,
    fontSize: '1.125rem',
    fontSizePx: 18,
    iconSize: '1.25rem',
    iconSizePx: 20,
    gap: '0.5rem',
    gapPx: 8,
  },
  xl: {
    height: '3.25rem',
    heightPx: 52,
    paddingInline: '1.25rem',
    paddingInlinePx: 20,
    fontSize: '1.25rem',
    fontSizePx: 20,
    iconSize: '1.5rem',
    iconSizePx: 24,
    gap: '0.625rem',
    gapPx: 10,
  },
};

export interface WarButtonDensityDelta {
  readonly heightDelta: string;
  readonly heightDeltaPx: number;
  readonly gapDelta: string;
  readonly gapDeltaPx: number;
  readonly paddingBlock: string;
  readonly scale: string;
}

export const BUTTON_DENSITY_DELTAS: Readonly<
  Record<WarButtonDensity, WarButtonDensityDelta>
> = {
  compact: {
    heightDelta: '-0.25rem',
    heightDeltaPx: -4,
    gapDelta: '-0.125rem',
    gapDeltaPx: -2,
    paddingBlock: '0.0625rem',
    scale: '0.88',
  },
  comfortable: {
    heightDelta: '0rem',
    heightDeltaPx: 0,
    gapDelta: '0rem',
    gapDeltaPx: 0,
    paddingBlock: 'var(--war-space-2xs)',
    scale: '1',
  },
  spacious: {
    heightDelta: '0.375rem',
    heightDeltaPx: 6,
    gapDelta: '0.125rem',
    gapDeltaPx: 2,
    paddingBlock: 'var(--war-space-xs)',
    scale: '1.15',
  },
};

export interface NormalizedCssLength {
  readonly value?: string;
  readonly isNegative: boolean;
}

const CSS_LENGTH_PATTERN =
  /^(?:0|-?\d+(?:\.\d+)?(?:px|rem|em|ch|ex|vw|vh|vmin|vmax|cqw|cqh|cqi|cqb|%)?|calc\(.+\)|min\(.+\)|max\(.+\)|clamp\(.+\))$/i;

export function normalizeCssLength(input: unknown): NormalizedCssLength {
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) return { isNegative: false };
    if (input < 0) return { isNegative: true };
    return { value: `${input}px`, isNegative: false };
  }
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return { isNegative: false };
    if (/^-\s*\d/.test(trimmed)) return { isNegative: true };
    if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
      return { value: `${trimmed}px`, isNegative: false };
    }
    if (CSS_LENGTH_PATTERN.test(trimmed)) {
      return { value: trimmed, isNegative: false };
    }
  }
  return { isNegative: false };
}

export function parseLengthApproxPx(input: string | number | undefined): number | undefined {
  if (typeof input === 'number') {
    return Number.isFinite(input) ? input : undefined;
  }
  if (typeof input !== 'string') return undefined;
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return undefined;
  if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) return Number(trimmed);
  const pxMatch = /^(-?\d+(?:\.\d+)?)px$/.exec(trimmed);
  if (pxMatch) return Number(pxMatch[1]);
  const remMatch = /^(-?\d+(?:\.\d+)?)(?:rem|em)$/.exec(trimmed);
  if (remMatch) return Number(remMatch[1]) * 16;
  const chMatch = /^(-?\d+(?:\.\d+)?)ch$/.exec(trimmed);
  if (chMatch) return Number(chMatch[1]) * 8;
  return undefined;
}

export function parseJsonAttr(raw: string | null): unknown {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return undefined;
  try {
    return JSON.parse(trimmed) as unknown;
  } catch {
    return undefined;
  }
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const CUSTOM_SIZE_KEYS = new Set([
  'height',
  'paddingInline',
  'fontSize',
  'iconSize',
  'gap',
]);

const BREAKPOINT_KEY_SET = new Set<string>(BUTTON_BREAKPOINT_KEYS);

export function isBreakpointMap(value: unknown): value is WarButtonBreakpointMap<unknown> {
  if (!isPlainObject(value)) return false;
  const keys = Object.keys(value);
  if (keys.length === 0) return false;
  if (keys.some((key) => CUSTOM_SIZE_KEYS.has(key))) return false;
  return keys.some((key) => BREAKPOINT_KEY_SET.has(key)) || keys.length > 0;
}

export function isCustomSizeObject(value: unknown): value is WarButtonCustomSize {
  if (!isPlainObject(value)) return false;
  const keys = Object.keys(value);
  return keys.length > 0 && keys.every((key) => CUSTOM_SIZE_KEYS.has(key));
}

export function collectUnknownBreakpointKeys(value: unknown): string[] {
  if (!isPlainObject(value)) return [];
  return Object.keys(value).filter((key) => !BREAKPOINT_KEY_SET.has(key));
}

export function resolveBreakpointSeries<T>(
  input: T | WarButtonBreakpointMap<T> | undefined,
  fallbackBase: T,
  normalizeValue: (val: unknown) => T | undefined,
): Record<WarButtonBreakpointKey, T> {
  if (!isPlainObject(input) || isCustomSizeObject(input)) {
    const resolved = normalizeValue(input) ?? fallbackBase;
    return {
      base: resolved,
      sm: resolved,
      md: resolved,
      lg: resolved,
      xl: resolved,
    };
  }
  const map = input as Partial<Record<WarButtonBreakpointKey, unknown>>;
  const baseVal =
    map.base !== undefined ? (normalizeValue(map.base) ?? fallbackBase) : fallbackBase;
  const smVal = map.sm !== undefined ? (normalizeValue(map.sm) ?? baseVal) : baseVal;
  const mdVal = map.md !== undefined ? (normalizeValue(map.md) ?? smVal) : smVal;
  const lgVal = map.lg !== undefined ? (normalizeValue(map.lg) ?? mdVal) : mdVal;
  const xlVal = map.xl !== undefined ? (normalizeValue(map.xl) ?? lgVal) : lgVal;
  return {
    base: baseVal,
    sm: smVal,
    md: mdVal,
    lg: lgVal,
    xl: xlVal,
  };
}

export function resolveHitAreaLength(hitArea: unknown): string | undefined {
  if (hitArea === undefined || hitArea === null || hitArea === 'none' || hitArea === '') {
    return undefined;
  }
  if (hitArea === 'aa') return '24px';
  if (hitArea === 'aaa') return '44px';
  const normalized = normalizeCssLength(hitArea);
  if (normalized.isNegative || !normalized.value || normalized.value === '0px') {
    return undefined;
  }
  return normalized.value;
}

export interface ResponsiveRuleInput {
  readonly size: WarButtonNamedSize | WarButtonCustomSize;
  readonly density: WarButtonDensity;
  readonly shape: WarButtonShape;
  readonly fullWidth: boolean;
  readonly contentAlign: WarButtonContentAlign;
  readonly overflow: WarButtonOverflow;
  readonly hasEndSlot: boolean;
}

function customSizeVars(custom: WarButtonCustomSize): string[] {
  const md = BUTTON_SIZE_TOKENS.md;
  const h = normalizeCssLength(custom.height).value;
  const pi = normalizeCssLength(custom.paddingInline).value;
  const fs = normalizeCssLength(custom.fontSize).value;
  const is = normalizeCssLength(custom.iconSize).value;
  const g = normalizeCssLength(custom.gap).value;
  const lines = [
    `--_btn-size-height: ${h ?? md.height};`,
    `--_btn-size-padding-inline: ${pi ?? md.paddingInline};`,
    `--_btn-size-font-size: ${fs ?? md.fontSize};`,
    `--_btn-size-icon-size: ${is ?? md.iconSize};`,
    `--_btn-size-gap: ${g ?? md.gap};`,
  ];
  if (h) {
    lines.push(`--war-button-height: ${h};`);
  }
  if (pi) {
    lines.push(`--war-button-padding-inline: ${pi};`);
  }
  if (fs) {
    lines.push(`--war-button-font-size: ${fs};`);
  }
  if (is) {
    lines.push(`--war-button-icon-size: ${is};`);
  }
  if (g) {
    lines.push(`--war-button-gap: ${g};`);
  }
  return lines;
}

function namedSizeVars(size: WarButtonNamedSize): string[] {
  const tok = BUTTON_SIZE_TOKENS[size];
  return [
    `--_btn-size-height: ${tok.height};`,
    `--_btn-size-padding-inline: ${tok.paddingInline};`,
    `--_btn-size-font-size: ${tok.fontSize};`,
    `--_btn-size-icon-size: ${tok.iconSize};`,
    `--_btn-size-gap: ${tok.gap};`,
  ];
}

function buildBreakpointBlock(input: ResponsiveRuleInput): string {
  const densityDelta = BUTTON_DENSITY_DELTAS[input.density];
  const isCircle = input.shape === 'circle';
  const effectiveFullWidth = input.fullWidth && !isCircle;

  const sizeLines =
    typeof input.size === 'string'
      ? namedSizeVars(input.size)
      : customSizeVars(input.size);

  let radiusLine = 'border-radius: var(--war-button-radius, var(--war-radius-md));';
  if (input.shape === 'square') radiusLine = 'border-radius: 0;';
  else if (input.shape === 'rounded')
    radiusLine =
      'border-radius: var(--war-button-radius-rounded, var(--war-radius-lg, 0.75rem));';
  else if (input.shape === 'pill') {
    radiusLine =
      input.overflow === 'wrap'
        ? 'border-radius: calc(var(--war-button-height, var(--_btn-size-height, 2.25rem)) / 2);'
        : 'border-radius: var(--war-radius-full, 9999px);';
  } else if (input.shape === 'circle') {
    radiusLine = 'border-radius: var(--war-radius-full, 9999px);';
  }

  const justify =
    input.contentAlign === 'start' || input.contentAlign === 'space-between'
      ? 'flex-start'
      : input.contentAlign === 'end'
        ? 'flex-end'
        : 'center';

  let labelRules = '';
  if (input.overflow === 'ellipsis') {
    labelRules =
      "[part='label'] { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }";
  } else if (input.overflow === 'clip') {
    labelRules =
      "[part='label'] { min-inline-size: 0; overflow: hidden; text-overflow: clip; white-space: nowrap; }";
  } else if (input.overflow === 'wrap') {
    labelRules =
      "[part='label'] { white-space: normal; overflow-wrap: anywhere; overflow: visible; text-overflow: clip; }";
  } else {
    labelRules =
      "[part='label'] { white-space: var(--war-button-label-white-space, normal); overflow: var(--war-button-label-overflow, visible); text-overflow: var(--war-button-label-text-overflow, clip); }";
  }

  const circleLabelRule = isCircle
    ? "[part='label'] { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; white-space: nowrap; clip-path: inset(50%); }"
    : '';

  const endRule =
    input.contentAlign === 'space-between' && input.hasEndSlot && !isCircle
      ? "[part='end'] { display: inline-flex; align-items: center; margin-inline-start: auto; flex-shrink: 0; }"
      : "[part='end'] { display: contents; margin-inline-start: 0; }";

  const hostRules = effectiveFullWidth
    ? ':host { display: block; inline-size: 100%; }'
    : isCircle
      ? ':host { display: inline-block; inline-size: auto; flex-shrink: 0; place-self: center; }'
      : ':host { display: inline-block; inline-size: auto; }';

  const circleBoxLines = isCircle
    ? [
        'inline-size: calc(var(--war-button-height, var(--_btn-size-height, var(--war-control-block-size))) + var(--_btn-density-height-delta, 0rem));',
        'block-size: calc(var(--war-button-height, var(--_btn-size-height, var(--war-control-block-size))) + var(--_btn-density-height-delta, 0rem));',
        'min-inline-size: 0;',
        'padding-inline: 0;',
        'padding-block: 0;',
        'flex-shrink: 0;',
        'justify-content: center;',
      ]
    : [
        effectiveFullWidth ? 'inline-size: 100%;' : 'inline-size: auto;',
        `justify-content: ${justify};`,
      ];

  const baseRules = `[part='base']:not([data-variant='link']) {
    ${sizeLines.join('\n    ')}
    --_btn-density-height-delta: ${densityDelta.heightDelta};
    --_btn-density-gap-delta: ${densityDelta.gapDelta};
    --war-button-density-scale: ${densityDelta.scale};
    padding-block: var(--war-button-padding-block, ${densityDelta.paddingBlock});
    ${radiusLine}
    ${circleBoxLines.join('\n    ')}
  }`;

  return [hostRules, baseRules, labelRules, circleLabelRule, endRule]
    .filter(Boolean)
    .join('\n  ');
}

export function buildResponsiveCss(
  series: Readonly<Record<WarButtonBreakpointKey, ResponsiveRuleInput>>,
  mode: WarButtonResponsiveMode,
  breakpoints: WarButtonBreakpoints,
  containerBreakpoints: WarButtonBreakpoints,
  containerName: string | undefined,
  hasContainerAncestor: boolean,
): string {
  const useContainer = mode === 'container' && hasContainerAncestor;
  const bpSource = useContainer ? containerBreakpoints : breakpoints;
  const resolvedBp: Required<WarButtonBreakpoints> = {
    sm: bpSource.sm ?? DEFAULT_BUTTON_BREAKPOINTS.sm,
    md: bpSource.md ?? DEFAULT_BUTTON_BREAKPOINTS.md,
    lg: bpSource.lg ?? DEFAULT_BUTTON_BREAKPOINTS.lg,
    xl: bpSource.xl ?? DEFAULT_BUTTON_BREAKPOINTS.xl,
  };

  const parts: string[] = [buildBreakpointBlock(series.base)];
  const steps: readonly Exclude<WarButtonBreakpointKey, 'base'>[] = [
    'sm',
    'md',
    'lg',
    'xl',
  ];

  if (useContainer) {
    const safeName = containerName?.trim()
      ? `${containerName.trim().replace(/[^\w-]/g, '')} `
      : '';
    const containerRules = steps
      .map(
        (key) =>
          `@container ${safeName}(min-width: ${resolvedBp[key]}px) {\n  ${buildBreakpointBlock(series[key])}\n}`,
      )
      .join('\n');
    const mediaFallback = steps
      .map(
        (key) =>
          `@media (min-width: ${resolvedBp[key]}px) {\n  ${buildBreakpointBlock(series[key])}\n}`,
      )
      .join('\n');
    parts.push(`@supports (container-type: inline-size) {\n${containerRules}\n}`);
    parts.push(`@supports not (container-type: inline-size) {\n${mediaFallback}\n}`);
  } else {
    for (const key of steps) {
      parts.push(
        `@media (min-width: ${resolvedBp[key]}px) {\n  ${buildBreakpointBlock(series[key])}\n}`,
      );
    }
  }

  return parts.join('\n');
}

export function findContainerAncestor(
  host: HTMLElement,
  containerName?: string,
): HTMLElement | null {
  const view = host.ownerDocument.defaultView;
  let node: Element | null = host.parentElement;
  if (!node) {
    const root = host.getRootNode();
    node = root instanceof ShadowRoot ? root.host : null;
  }
  const targetName = containerName?.trim();
  while (node) {
    if (node instanceof HTMLElement) {
      const inlineType = node.style.containerType;
      const computed = view?.getComputedStyle(node);
      const cType = inlineType || computed?.getPropertyValue('container-type') || '';
      const hasType = cType.includes('inline-size') || cType.includes('size');
      if (hasType) {
        if (!targetName) return node;
        const inlineName = node.style.containerName;
        const cName = inlineName || computed?.getPropertyValue('container-name') || '';
        if (cName.split(/\s+/).includes(targetName)) return node;
      }
    }
    if (node.parentElement) {
      node = node.parentElement;
    } else {
      const root = node.getRootNode();
      node = root instanceof ShadowRoot ? root.host : null;
    }
  }
  return null;
}
