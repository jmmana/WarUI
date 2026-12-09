import type {
  DiagramCornerRadius,
  DiagramNode,
  DiagramPoint,
  DiagramRect,
} from './model.js';
import type { DiagramNodeStyle } from './style.js';
import {
  flattenDiagramPath,
  getDiagramPathBounds,
  scaleDiagramPath,
  validateDiagramPath,
} from './path.js';
import {
  ellipsePath,
  intersectRayWithPolyline,
  n,
  polygonPath,
  roundedRectPath,
} from './shape-helpers.js';

/** A named numeric parameter of a shape, for example the sides of a polygon. */
export interface DiagramShapeParam {
  default: number;
  min: number;
  max: number;
  step?: number;
  description?: string;
}

export interface DiagramShapeMeta {
  category: string;
  keywords?: readonly string[];
  description?: string;
}

/** What a shape receives to draw itself. Coordinates are node-local. */
export interface DiagramShapeContext {
  width: number;
  height: number;
  /** Parameter values, already defaulted and clamped to their range. */
  params: Readonly<Record<string, number>>;
  /** Resolved radii clockwise from the top-left, already capped. */
  cornerRadius: readonly [number, number, number, number];
  node: Readonly<DiagramNode>;
}

export interface DiagramShapeAnchor extends DiagramPoint {
  id: string;
}

/** Everything the diagram needs to treat a name as a shape. */
export interface DiagramShapeDefinition {
  /** Closed outline as SVG path data inside a `width` by `height` box. */
  geometry(context: DiagramShapeContext): string;
  /** Inner lines drawn with the stroke and never filled. */
  decoration?(context: DiagramShapeContext): string;
  /** Area where labels and templates fit inside the outline. */
  textRegion?(context: DiagramShapeContext): DiagramRect;
  /** Connection points. Defaults to the four sides of the outline. */
  anchors?(context: DiagramShapeContext): DiagramShapeAnchor[];
  /**
   * Point of the outline met by a line from the centre towards `toward`.
   * Defaults to an intersection with the flattened geometry.
   */
  intersect?(
    context: DiagramShapeContext,
    toward: DiagramPoint,
  ): DiagramPoint | null;
  params?: Readonly<Record<string, DiagramShapeParam>>;
  /** Whether `style.cornerRadius` applies to this shape. */
  cornerRadius?: boolean;
  /** Style every node of this shape starts from. */
  defaultStyle?: DiagramNodeStyle;
  meta?: DiagramShapeMeta;
}

export type DiagramShapeSet = Readonly<Record<string, DiagramShapeDefinition>>;

/** A registered shape together with its normalized name. */
export interface DiagramShapeInfo extends DiagramShapeDefinition {
  name: string;
}

export class DiagramShapeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DiagramShapeError';
  }
}

/** Shape drawn when a node names no shape or an unknown one. */
export const DIAGRAM_DEFAULT_SHAPE = 'rectangle';

const rect = (x: number, y: number, width: number, height: number) => ({
  x,
  y,
  width: Math.max(0, width),
  height: Math.max(0, height),
});

const inscribed = ({ width, height }: DiagramShapeContext): DiagramRect => {
  const inset = (1 - Math.SQRT1_2) / 2;
  return rect(
    width * inset,
    height * inset,
    width * Math.SQRT1_2,
    height * Math.SQRT1_2,
  );
};

const rectangle: DiagramShapeDefinition = {
  geometry: ({ width, height, cornerRadius }) =>
    roundedRectPath(width, height, cornerRadius),
  cornerRadius: true,
  meta: {
    category: 'basic',
    keywords: ['box', 'square'],
    description: 'Rectangle with optional corner radii.',
  },
};

function customPath(context: DiagramShapeContext): string | null {
  const path = context.node.path;
  if (!path || !validateDiagramPath(path.d).valid) return null;
  const box = path.viewBox ?? getDiagramPathBounds(path.d);
  if (!(box.width > 0) || !(box.height > 0)) return null;
  return scaleDiagramPath(
    path.d,
    box,
    context.width,
    context.height,
    path.preserveAspectRatio === true,
  );
}

/** Shapes that are always available. */
export const basicDiagramShapes: DiagramShapeSet = {
  rectangle,
  'rounded-rectangle': {
    geometry: ({ width, height, cornerRadius }) =>
      roundedRectPath(
        width,
        height,
        cornerRadius.some((radius) => radius > 0)
          ? cornerRadius
          : (Array(4).fill(Math.min(12, width / 4, height / 4)) as [
              number,
              number,
              number,
              number,
            ]),
      ),
    cornerRadius: true,
    meta: {
      category: 'basic',
      keywords: ['card', 'soft'],
      description: 'Rectangle that is rounded even without a corner radius.',
    },
  },
  ellipse: {
    geometry: ({ width, height }) =>
      ellipsePath(width / 2, height / 2, width / 2, height / 2),
    textRegion: inscribed,
    meta: {
      category: 'basic',
      keywords: ['oval'],
      description: 'Ellipse filling the node.',
    },
  },
  circle: {
    geometry: ({ width, height }) => {
      const radius = Math.min(width, height) / 2;
      return ellipsePath(width / 2, height / 2, radius, radius);
    },
    textRegion: ({ width, height }) => {
      const side = Math.min(width, height) * Math.SQRT1_2;
      return rect((width - side) / 2, (height - side) / 2, side, side);
    },
    meta: {
      category: 'basic',
      keywords: ['round', 'dot'],
      description: 'Circle centred in the node, as wide as its shorter side.',
    },
  },
  triangle: {
    geometry: ({ width, height }) =>
      polygonPath([
        [width / 2, 0],
        [width, height],
        [0, height],
      ]),
    textRegion: ({ width, height }) =>
      rect(width / 4, height / 2, width / 2, height / 2),
    meta: {
      category: 'basic',
      keywords: ['warning'],
      description: 'Triangle pointing up.',
    },
  },
  diamond: {
    geometry: ({ width, height }) =>
      polygonPath([
        [width / 2, 0],
        [width, height / 2],
        [width / 2, height],
        [0, height / 2],
      ]),
    textRegion: ({ width, height }) =>
      rect(width / 4, height / 4, width / 2, height / 2),
    meta: {
      category: 'basic',
      keywords: ['rhombus'],
      description: 'Diamond touching the middle of each side.',
    },
  },
  'line-box': {
    geometry: ({ width, height, cornerRadius }) =>
      roundedRectPath(width, height, cornerRadius),
    decoration: ({ width, height }) => {
      const y = n(Math.min(height * 0.3, 28));
      return `M0 ${y}L${n(width)} ${y}`;
    },
    textRegion: ({ width, height }) => {
      const y = Math.min(height * 0.3, 28);
      return rect(0, y, width, height - y);
    },
    cornerRadius: true,
    meta: {
      category: 'basic',
      keywords: ['header', 'titled'],
      description: 'Rectangle with a header line across the top.',
    },
  },
  path: {
    geometry: (context) =>
      customPath(context) ?? roundedRectPath(context.width, context.height),
    meta: {
      category: 'basic',
      keywords: ['custom', 'svg'],
      description:
        'Outline taken from the node path data and scaled to the node.',
    },
  },
};

const lazySets: Record<string, () => Promise<DiagramShapeSet>> = {
  flowchart: () =>
    import('./shapes-flowchart.js').then(
      (module) => module.flowchartDiagramShapes,
    ),
  geometric: () =>
    import('./shapes-geometric.js').then(
      (module) => module.geometricDiagramShapes,
    ),
  bpmn: () =>
    import('./shapes-notation.js').then((module) => module.bpmnDiagramShapes),
  uml: () =>
    import('./shapes-notation.js').then((module) => module.umlDiagramShapes),
  network: () =>
    import('./shapes-notation.js').then(
      (module) => module.networkDiagramShapes,
    ),
};
const lazyPrefixes: Record<string, string> = {
  'bpmn.': 'bpmn',
  'uml.': 'uml',
  'net.': 'network',
  'flow.': 'flowchart',
  'geo.': 'geometric',
};

export type DiagramLazyShapeSet =
  'flowchart' | 'geometric' | 'bpmn' | 'uml' | 'network';

function normalizeName(name: unknown): string {
  return typeof name === 'string' ? name.trim().toLowerCase() : '';
}

export interface DiagramResolvedShape {
  name: string;
  definition: DiagramShapeDefinition;
  /** The requested name was unknown and the default shape is drawn. */
  fallback: boolean;
  /** Set that still has to load before the requested shape can be drawn. */
  pending?: DiagramLazyShapeSet;
}

/**
 * Names shapes and resolves them for rendering. Built-in flowchart and
 * geometric sets load on demand so they stay out of the base bundle.
 */
export class DiagramShapeRegistry {
  private readonly definitions = new Map<string, DiagramShapeDefinition>();
  private readonly warned = new Set<string>();
  private readonly loading = new Map<string, Promise<void>>();
  private readonly loaded = new Set<string>();
  /** Bumped on every change; lets callers invalidate cached geometry. */
  version = 0;
  /** Receives one message per unknown shape name. */
  onWarning: (message: string) => void = (message) => console.warn(message);

  constructor(shapes: DiagramShapeSet = basicDiagramShapes) {
    for (const [name, definition] of Object.entries(shapes))
      this.definitions.set(name, definition);
  }

  /** Adds a shape. An existing name is only replaced with `replace: true`. */
  register(
    name: string,
    definition: DiagramShapeDefinition,
    options: { replace?: boolean } = {},
  ): void {
    const key = normalizeName(name);
    if (!key) throw new DiagramShapeError('A shape needs a name.');
    if (typeof definition?.geometry !== 'function')
      throw new DiagramShapeError(`Shape ${key} needs a geometry function.`);
    if (this.definitions.has(key) && !options.replace)
      throw new DiagramShapeError(`Shape ${key} is already registered.`);
    this.definitions.set(key, definition);
    this.warned.delete(key);
    this.version += 1;
  }

  unregister(name: string): boolean {
    const removed = this.definitions.delete(normalizeName(name));
    if (removed) this.version += 1;
    return removed;
  }

  has(name: string): boolean {
    return this.definitions.has(normalizeName(name));
  }

  get(name: string): DiagramShapeInfo | undefined {
    const key = normalizeName(name);
    const definition = this.definitions.get(key);
    return definition ? { ...definition, name: key } : undefined;
  }

  /** Registered names, optionally of one category, in registration order. */
  list(category?: string): string[] {
    return [...this.definitions]
      .filter(
        ([, definition]) => !category || definition.meta?.category === category,
      )
      .map(([name]) => name);
  }

  /** Loads a built-in set. Resolves at once when it is already registered. */
  load(set: DiagramLazyShapeSet): Promise<void> {
    const loader = lazySets[set];
    if (!loader)
      return Promise.reject(
        new DiagramShapeError(`Unknown shape set ${String(set)}.`),
      );
    let pending = this.loading.get(set);
    if (!pending) {
      pending = loader().then((shapes) => {
        for (const [name, definition] of Object.entries(shapes))
          if (!this.definitions.has(name))
            this.definitions.set(name, definition);
        this.loaded.add(set);
        this.version += 1;
      });
      this.loading.set(set, pending);
    }
    return pending;
  }

  /** Finds the shape to draw for a node's `shape` value. */
  resolve(name: unknown): DiagramResolvedShape {
    const key = normalizeName(name);
    const definition = key ? this.definitions.get(key) : undefined;
    if (definition) return { name: key, definition, fallback: false };
    const fallback = {
      name: DIAGRAM_DEFAULT_SHAPE,
      definition: this.definitions.get(DIAGRAM_DEFAULT_SHAPE) ?? rectangle,
    };
    if (!key) return { ...fallback, fallback: false };
    const prefix = Object.keys(lazyPrefixes).find((item) =>
      key.startsWith(item),
    );
    const set = prefix
      ? (lazyPrefixes[prefix] as DiagramLazyShapeSet)
      : undefined;
    if (set && !this.loaded.has(set))
      return { ...fallback, fallback: false, pending: set };
    if (!this.warned.has(key)) {
      this.warned.add(key);
      this.onWarning(
        `Unknown diagram shape "${key}"; drawing a ${DIAGRAM_DEFAULT_SHAPE} instead.`,
      );
    }
    return { ...fallback, fallback: true };
  }
}

/** Registry shared by every diagram unless one is given explicitly. */
export const diagramShapes = new DiagramShapeRegistry();

function percent(value: unknown, shorter: number): number {
  const number =
    typeof value === 'string' && value.trim().endsWith('%')
      ? (Number.parseFloat(value) / 100) * shorter
      : Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
}

/**
 * Resolves a corner radius to four values clockwise from the top-left.
 * Percentages use the shorter side; one to three values expand like the CSS
 * shorthand; radii shrink together so neighbouring corners never overlap.
 */
export function resolveDiagramCornerRadius(
  value: DiagramCornerRadius | null | undefined,
  width: number,
  height: number,
): [number, number, number, number] {
  const list = (Array.isArray(value) ? value : [value]).slice(0, 4);
  const shorter = Math.min(width, height);
  const [a, b = a, c = a, d = b] = list.map((item) => percent(item, shorter));
  const radii = [a ?? 0, b ?? 0, c ?? 0, d ?? 0];
  const [tl, tr, br, bl] = radii as [number, number, number, number];
  const scale = Math.min(
    1,
    ...[
      [width, tl + tr],
      [height, tr + br],
      [width, br + bl],
      [height, bl + tl],
    ].map(([side, sum]) => (sum! > 0 ? side! / sum! : 1)),
  );
  return radii.map((radius) => radius * Math.max(0, scale)) as [
    number,
    number,
    number,
    number,
  ];
}

export interface DiagramNodeSize {
  width: number;
  height: number;
  /** A limit changed the requested size. */
  clamped: boolean;
  /** A minimum is greater than its maximum; the minimum wins. */
  conflict: boolean;
}

/** Size used when a node gives none. */
export const DIAGRAM_DEFAULT_NODE_SIZE = { width: 120, height: 64 } as const;

/**
 * Applies a node's minimum and maximum limits to a requested size.
 * Missing or non-numeric sizes use `fallback`; negative sizes become 0.
 */
export function resolveDiagramNodeSize(
  node: Partial<
    Pick<
      DiagramNode,
      'width' | 'height' | 'minWidth' | 'minHeight' | 'maxWidth' | 'maxHeight'
    >
  >,
  requested: { width?: unknown; height?: unknown } = {},
  fallback: { width: number; height: number } = DIAGRAM_DEFAULT_NODE_SIZE,
): DiagramNodeSize {
  let conflict = false;
  const axis = (
    value: unknown,
    current: unknown,
    base: number,
    min: unknown,
    max: unknown,
  ): [number, boolean] => {
    const wanted = [value, current]
      .map((item) =>
        typeof item === 'string' && item.trim() ? Number(item) : item,
      )
      .find(
        (item): item is number =>
          typeof item === 'number' && Number.isFinite(item),
      );
    const size = Math.max(0, wanted ?? base);
    const low =
      typeof min === 'number' && Number.isFinite(min) ? Math.max(0, min) : 0;
    const high =
      typeof max === 'number' && Number.isFinite(max) ? max : Infinity;
    if (low > high) conflict = true;
    const next = Math.max(low, Math.min(high, size));
    return [next, next !== size];
  };
  const [width, widthClamped] = axis(
    requested.width,
    node.width,
    fallback.width,
    node.minWidth,
    node.maxWidth,
  );
  const [height, heightClamped] = axis(
    requested.height,
    node.height,
    fallback.height,
    node.minHeight,
    node.maxHeight,
  );
  return { width, height, clamped: widthClamped || heightClamped, conflict };
}

/** A node as applications write it: only the id is required. */
export type DiagramNodeInput = Omit<
  DiagramNode,
  'type' | 'x' | 'y' | 'width' | 'height'
> &
  Partial<Pick<DiagramNode, 'type' | 'x' | 'y' | 'width' | 'height'>>;

/**
 * Completes a declared node: the type defaults to `node`, the position to the
 * origin and the size to the default size, within the node's limits.
 */
export function normalizeDiagramNode(
  input: DiagramNodeInput,
  fallback: { width: number; height: number } = DIAGRAM_DEFAULT_NODE_SIZE,
): DiagramNode {
  const { width, height } = resolveDiagramNodeSize(input, {}, fallback);
  const position = (value: unknown) =>
    typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return {
    ...input,
    type:
      typeof input.type === 'string' && input.type.trim() ? input.type : 'node',
    x: position(input.x),
    y: position(input.y),
    width,
    height,
  };
}

/** Parameter values of a node, defaulted and clamped to the shape's ranges. */
export function resolveDiagramShapeParams(
  definition: DiagramShapeDefinition,
  values: Readonly<Record<string, unknown>> | undefined,
): Record<string, number> {
  const params: Record<string, number> = {};
  for (const [name, schema] of Object.entries(definition.params ?? {})) {
    const value = Number(values?.[name] ?? schema.default);
    params[name] = Number.isFinite(value)
      ? Math.max(schema.min, Math.min(schema.max, value))
      : schema.default;
  }
  return params;
}

/** Drawing instructions of one node, in node-local coordinates. */
export interface DiagramNodeGeometry {
  /** Name of the shape that is drawn. */
  shape: string;
  fallback: boolean;
  pending?: DiagramLazyShapeSet;
  path: string;
  decoration: string;
  textRegion: DiagramRect;
  anchors: DiagramShapeAnchor[];
  /** First subpath as a closed polyline, used for intersections. */
  outline: DiagramPoint[];
  context: DiagramShapeContext;
  definition: DiagramShapeDefinition;
}

const geometryCache = new Map<string, DiagramNodeGeometry>();
const GEOMETRY_CACHE_LIMIT = 2000;

/**
 * Resolves a node's shape, parameters and corner radius into path data, text
 * region, anchors and outline. Results are shared between nodes that draw the
 * same shape at the same size.
 */
export function getDiagramNodeGeometry(
  node: Readonly<DiagramNode>,
  registry: DiagramShapeRegistry = diagramShapes,
): DiagramNodeGeometry {
  const resolved = registry.resolve(node.shape);
  const { definition } = resolved;
  const params = resolveDiagramShapeParams(definition, node.shapeParams);
  const cornerRadius: [number, number, number, number] = definition.cornerRadius
    ? resolveDiagramCornerRadius(
        node.style?.cornerRadius,
        node.width,
        node.height,
      )
    : [0, 0, 0, 0];
  const key = [
    registry === diagramShapes ? '' : 'own',
    registry.version,
    resolved.name,
    node.width,
    node.height,
    Object.values(params).join(','),
    cornerRadius.join(','),
    node.path ? JSON.stringify(node.path) : '',
  ].join('|');
  const cached =
    registry === diagramShapes ? geometryCache.get(key) : undefined;
  if (cached)
    return {
      ...cached,
      fallback: resolved.fallback,
      pending: resolved.pending,
    };
  const context: DiagramShapeContext = {
    width: node.width,
    height: node.height,
    params,
    cornerRadius,
    node,
  };
  const path = definition.geometry(context);
  const outline = flattenDiagramPath(path)[0] ?? [];
  const partial = { context, definition, outline };
  const sides: DiagramShapeAnchor[] = [
    { id: 'top', x: node.width / 2, y: -1 },
    { id: 'right', x: node.width + 1, y: node.height / 2 },
    { id: 'bottom', x: node.width / 2, y: node.height + 1 },
    { id: 'left', x: -1, y: node.height / 2 },
  ];
  const geometry: DiagramNodeGeometry = {
    ...partial,
    shape: resolved.name,
    fallback: resolved.fallback,
    pending: resolved.pending,
    path,
    decoration: definition.decoration?.(context) ?? '',
    textRegion:
      definition.textRegion?.(context) ?? rect(0, 0, node.width, node.height),
    anchors:
      definition.anchors?.(context) ??
      sides.map((side) => ({ id: side.id, ...intersectLocal(partial, side) })),
  };
  if (registry === diagramShapes) {
    if (geometryCache.size >= GEOMETRY_CACHE_LIMIT) geometryCache.clear();
    geometryCache.set(key, geometry);
  }
  return geometry;
}

function intersectLocal(
  geometry: Pick<DiagramNodeGeometry, 'context' | 'definition' | 'outline'>,
  toward: DiagramPoint,
): DiagramPoint {
  const { context, definition, outline } = geometry;
  const centre = { x: context.width / 2, y: context.height / 2 };
  const point =
    definition.intersect?.(context, toward) ??
    intersectRayWithPolyline(outline, centre, toward) ??
    intersectRayWithPolyline(
      [
        { x: 0, y: 0 },
        { x: context.width, y: 0 },
        { x: context.width, y: context.height },
        { x: 0, y: context.height },
      ],
      centre,
      toward,
    );
  return point ? { x: n(point.x), y: n(point.y) } : centre;
}

/** Connection points of a node in model coordinates. */
export function getDiagramShapeAnchors(
  node: Readonly<DiagramNode>,
  registry: DiagramShapeRegistry = diagramShapes,
): DiagramShapeAnchor[] {
  return getDiagramNodeGeometry(node, registry).anchors.map((anchor) => ({
    id: anchor.id,
    x: node.x + anchor.x,
    y: node.y + anchor.y,
  }));
}

/**
 * Point in model coordinates where a line from the node's centre towards
 * `toward` leaves the visible outline of its shape.
 */
export function intersectDiagramShapeOutline(
  node: Readonly<DiagramNode>,
  toward: DiagramPoint,
  registry: DiagramShapeRegistry = diagramShapes,
): DiagramPoint {
  const local = intersectLocal(getDiagramNodeGeometry(node, registry), {
    x: toward.x - node.x,
    y: toward.y - node.y,
  });
  return { x: node.x + local.x, y: node.y + local.y };
}
