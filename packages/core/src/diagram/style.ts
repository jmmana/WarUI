import type { DiagramCornerRadius } from './model.js';

/** One colour stop of a gradient; `offset` runs from 0 to 1. */
export interface DiagramGradientStop {
  offset: number;
  color: string;
  opacity?: number;
}

export interface DiagramGradientFill {
  type: 'linear' | 'radial';
  stops: DiagramGradientStop[];
  /** Direction of a linear gradient in degrees; 0 runs left to right. */
  angle?: number;
}

export interface DiagramPatternFill {
  type: 'pattern';
  /** Name of a registered pattern, for example `hatch`. */
  pattern: string;
  color?: string;
  background?: string;
  scale?: number;
}

export type DiagramFill = string | DiagramGradientFill | DiagramPatternFill;

export interface DiagramShadow {
  offsetX?: number;
  offsetY?: number;
  blur?: number;
  spread?: number;
  color?: string;
  opacity?: number;
}

export type DiagramNodeState =
  'hover' | 'focused' | 'highlighted' | 'selected' | 'disabled';

/** States from the weakest to the strongest; later ones win. */
export const DIAGRAM_NODE_STATES: readonly DiagramNodeState[] = [
  'hover',
  'focused',
  'highlighted',
  'selected',
  'disabled',
];

/** Appearance values shared by every layer of the cascade. */
export interface DiagramNodeAppearance {
  cornerRadius?: DiagramCornerRadius;
  /** A CSS colour, `none`, a gradient or a pattern. */
  fill?: DiagramFill;
  fillOpacity?: number;
  /** Opacity of the whole node, label included. */
  opacity?: number;
  /** Whether a node with fill `none` still reacts to the pointer inside its outline. */
  hitTestTransparentFill?: boolean;
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string | number[];
  strokeLinecap?: 'butt' | 'round' | 'square';
  strokeLinejoin?: 'miter' | 'round' | 'bevel';
  /** Side of the outline the stroke is drawn on. */
  strokeAlignment?: 'inside' | 'center' | 'outside';
  strokeOpacity?: number;
  /** A drop shadow that follows the outline, or `false` for none. */
  shadow?: DiagramShadow | false;
  /** Colour of the label. */
  color?: string;
}

/** Serializable appearance of one node. Unset values come from the cascade. */
export interface DiagramNodeStyle extends DiagramNodeAppearance {
  /** Overrides applied while the node is in a state. */
  states?: Partial<Record<DiagramNodeState, DiagramNodeAppearance>>;
}

/** Where a resolved value came from. */
export type DiagramStyleSource =
  | 'theme'
  | `shape:${string}`
  | `class:${string}`
  | 'node'
  | `state:${DiagramNodeState}`;

export interface DiagramStyleLayers {
  theme?: DiagramNodeStyle;
  /** Name of the node's shape, used to label the shape layers. */
  shape?: string;
  /** Default style that ships with the shape definition. */
  shapeDefinition?: DiagramNodeStyle;
  /** Default style set for the shape at runtime. */
  shapeDefaults?: DiagramNodeStyle;
  /** Named classes in the order the node lists them. */
  classes?: readonly (readonly [string, DiagramNodeStyle | undefined])[];
  node?: DiagramNodeStyle;
  /** States the node is in. */
  states?: readonly DiagramNodeState[];
}

export interface DiagramResolvedStyle {
  style: DiagramNodeAppearance;
  /** Layer that supplied each value in `style`. */
  sources: Partial<Record<keyof DiagramNodeAppearance, DiagramStyleSource>>;
}

/**
 * Resolves the style cascade: theme, shape defaults, named classes, node
 * style, then the state styles of those same layers in state order.
 */
export function resolveDiagramNodeStyle(
  layers: DiagramStyleLayers,
): DiagramResolvedStyle {
  const style: Record<string, unknown> = {};
  const sources: Record<string, DiagramStyleSource> = {};
  const ordered: [DiagramStyleSource, DiagramNodeStyle | undefined][] = [
    ['theme', layers.theme],
    [`shape:${layers.shape ?? ''}`, layers.shapeDefinition],
    [`shape:${layers.shape ?? ''}`, layers.shapeDefaults],
    ...(layers.classes ?? []).map(
      ([name, value]): [DiagramStyleSource, DiagramNodeStyle | undefined] => [
        `class:${name}`,
        value,
      ],
    ),
    ['node', layers.node],
  ];
  const apply = (
    values: DiagramNodeAppearance | undefined,
    source: DiagramStyleSource,
  ) => {
    for (const [key, value] of Object.entries(values ?? {})) {
      if (key === 'states' || value === undefined || value === null) continue;
      style[key] = value;
      sources[key] = source;
    }
  };
  for (const [source, layer] of ordered) apply(layer, source);
  const active = new Set(layers.states ?? []);
  for (const state of DIAGRAM_NODE_STATES) {
    if (!active.has(state)) continue;
    for (const [, layer] of ordered)
      apply(layer?.states?.[state], `state:${state}`);
  }
  return { style, sources };
}

/**
 * Returns a CSS paint value that is safe to apply from untrusted data, or
 * `undefined`. Values that load resources or break out of the declaration are
 * rejected.
 */
export function sanitizeDiagramPaint(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (!text || text.length > 200) return undefined;
  if (/[;{}<>\\]|url\s*\(|image\s*\(|expression\s*\(|@import/i.test(text))
    return undefined;
  return text;
}

const unit = (value: unknown, fallback: number, min = 0, max = Infinity) =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.max(min, Math.min(max, value))
    : fallback;

/** A gradient with safe colours and stops ordered from 0 to 1, or `undefined`. */
export function normalizeDiagramGradient(
  fill: DiagramGradientFill,
): DiagramGradientFill | undefined {
  if (!Array.isArray(fill.stops)) return undefined;
  const stops = fill.stops
    .slice(0, 32)
    .map((stop) => ({
      offset: unit(stop?.offset, 0, 0, 1),
      color: sanitizeDiagramPaint(stop?.color),
      opacity: unit(stop?.opacity, 1, 0, 1),
    }))
    .filter((stop): stop is Required<DiagramGradientStop> => !!stop.color)
    .sort((a, b) => a.offset - b.offset);
  if (stops.length === 0) return undefined;
  return {
    type: fill.type === 'radial' ? 'radial' : 'linear',
    stops,
    angle: unit(fill.angle, 0, -3600, 3600),
  };
}

/** A repeating tile: path data drawn inside a square of `size` units. */
export interface DiagramPatternDefinition {
  size: number;
  path: string;
  /** Fills the path instead of stroking it. */
  filled?: boolean;
  description?: string;
}

export class DiagramPatternRegistry {
  private readonly patterns = new Map<string, DiagramPatternDefinition>();

  constructor(
    patterns: Readonly<Record<string, DiagramPatternDefinition>> = {},
  ) {
    for (const [name, pattern] of Object.entries(patterns))
      this.patterns.set(name, pattern);
  }

  register(name: string, pattern: DiagramPatternDefinition): void {
    const key = name.trim().toLowerCase();
    if (!key) throw new Error('A pattern needs a name.');
    if (!(pattern?.size > 0) || typeof pattern.path !== 'string')
      throw new Error(`Pattern ${key} needs a size and path data.`);
    this.patterns.set(key, pattern);
  }

  unregister(name: string): boolean {
    return this.patterns.delete(name.trim().toLowerCase());
  }

  get(name: unknown): DiagramPatternDefinition | undefined {
    return typeof name === 'string'
      ? this.patterns.get(name.trim().toLowerCase())
      : undefined;
  }

  list(): string[] {
    return [...this.patterns.keys()];
  }
}

/** Patterns shared by every diagram: hatch, cross-hatch, dots, grid, horizontal and vertical. */
export const diagramPatterns = new DiagramPatternRegistry({
  hatch: {
    size: 8,
    path: 'M-2 2L2 -2M0 8L8 0M6 10L10 6',
    description: 'Diagonal lines.',
  },
  'cross-hatch': {
    size: 8,
    path: 'M-2 2L2 -2M0 8L8 0M6 10L10 6M-2 6L2 10M0 0L8 8M6 -2L10 2',
    description: 'Crossed diagonal lines.',
  },
  dots: {
    size: 8,
    path: 'M4 2.6A1.4 1.4 0 1 1 4 5.4A1.4 1.4 0 1 1 4 2.6Z',
    filled: true,
    description: 'Dots.',
  },
  grid: { size: 8, path: 'M0 0L8 0M0 0L0 8', description: 'Square grid.' },
  horizontal: { size: 8, path: 'M0 4L8 4', description: 'Horizontal lines.' },
  vertical: { size: 8, path: 'M4 0L4 8', description: 'Vertical lines.' },
});

/** Shadow values with defaults applied, or `undefined` when there is none. */
export function normalizeDiagramShadow(
  shadow: DiagramShadow | false | undefined,
): Required<DiagramShadow> | undefined {
  if (!shadow || typeof shadow !== 'object') return undefined;
  return {
    offsetX: unit(shadow.offsetX, 0, -200, 200),
    offsetY: unit(shadow.offsetY, 2, -200, 200),
    blur: unit(shadow.blur, 6, 0, 200),
    spread: unit(shadow.spread, 0, 0, 100),
    color: sanitizeDiagramPaint(shadow.color) ?? '#000',
    opacity: unit(shadow.opacity, 0.25, 0, 1),
  };
}

/** Dash pattern as an SVG `stroke-dasharray` value, or `undefined`. */
export function normalizeDiagramDashArray(value: unknown): string | undefined {
  const parts = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(/[\s,]+/).filter(Boolean)
      : [];
  const numbers = parts.slice(0, 16).map(Number);
  if (numbers.length === 0) return undefined;
  if (numbers.some((part) => !Number.isFinite(part) || part < 0))
    return undefined;
  if (numbers.every((part) => part === 0)) return undefined;
  return numbers.join(' ');
}
