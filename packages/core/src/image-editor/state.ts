/** Edit state of an image editor: plain JSON, replayed on the original pixels. */

export interface EditSize {
  width: number;
  height: number;
}
export interface EditRect extends EditSize {
  x: number;
  y: number;
}
export type AnnotationType =
  | 'text'
  | 'arrow'
  | 'line'
  | 'rect'
  | 'ellipse'
  | 'freehand'
  | 'highlight'
  | 'redact';

/** One editable object; coordinates are pixels of the original image, after EXIF orientation. */
export interface EditAnnotation {
  id: string;
  type: AnnotationType;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  width: number;
  /** Freehand points as `[x, y]`. */
  points?: [number, number][];
  text?: string;
  fontSize?: number;
  mode?: 'solid' | 'pixelate';
}

export interface EditAdjustments {
  brightness: number;
  contrast: number;
  saturation: number;
  grayscale: number;
  blur: number;
  sharpen: number;
}

export interface ImageEditState {
  version: 1;
  /** Kept region of the rotated frame; `null` keeps all of it. */
  crop: EditRect | null;
  rotate: 0 | 90 | 180 | 270;
  /** Fine rotation in degrees, -45 to 45. */
  straighten: number;
  /** Mirrored left to right before rotating. */
  flip: boolean;
  /** Output size; `null` keeps the size of the crop. */
  resize: EditSize | null;
  adjust: EditAdjustments;
  annotations: EditAnnotation[];
}

export const ADJUST_RANGES: Readonly<
  Record<keyof EditAdjustments, readonly [number, number]>
> = {
  brightness: [-100, 100],
  contrast: [-100, 100],
  saturation: [-100, 100],
  grayscale: [0, 100],
  blur: [0, 20],
  sharpen: [0, 100],
};

export const ADJUST_PRESETS: Readonly<
  Record<string, Partial<EditAdjustments>>
> = {
  original: {},
  vivid: { saturation: 30, contrast: 10 },
  bright: { brightness: 12, contrast: 5 },
  soft: { contrast: -15, brightness: 6, saturation: -10 },
  mono: { grayscale: 100 },
  noir: { grayscale: 100, contrast: 35, brightness: -8 },
  document: { grayscale: 100, contrast: 35, brightness: 8, sharpen: 30 },
};

/** Colours painted into the picture itself; content, not theme. */
export const ANNOTATION_COLORS = {
  stroke: '#e11d48',
  redact: '#000000',
  highlight: '#facc15',
  /** Behind transparent pixels in formats without them. */
  paper: '#ffffff',
} as const;

const TYPES: readonly AnnotationType[] = [
  'text',
  'arrow',
  'line',
  'rect',
  'ellipse',
  'freehand',
  'highlight',
  'redact',
];
const MAX_ANNOTATIONS = 500;
const MAX_POINTS = 5000;
const MAX_TEXT = 2000;
const LIMIT = 1_000_000;

/** Adjustments that change nothing. */
export function neutralAdjustments(): EditAdjustments {
  return {
    brightness: 0,
    contrast: 0,
    saturation: 0,
    grayscale: 0,
    blur: 0,
    sharpen: 0,
  };
}

/** The state of an untouched image. */
export function createEditState(): ImageEditState {
  return {
    version: 1,
    crop: null,
    rotate: 0,
    straighten: 0,
    flip: false,
    resize: null,
    adjust: neutralAdjustments(),
    annotations: [],
  };
}

const bound = (value: unknown, min: number, max: number, fallback = 0) =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;

const coordinate = (value: unknown) => bound(value, -LIMIT, LIMIT);

const record = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)
    : {};

/** A colour safe to give to a canvas: `#rgb`, `#rrggbb` or `#rrggbbaa`. */
export function safeColor(
  value: unknown,
  fallback: string = ANNOTATION_COLORS.stroke,
): string {
  return typeof value === 'string' &&
    /^#(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.test(value)
    ? value
    : fallback;
}

function parsePoints(value: unknown): [number, number][] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, MAX_POINTS)
    .filter(Array.isArray)
    .map((p) => [coordinate(p[0]), coordinate(p[1])]);
}

function parseAnnotation(value: unknown, index: number): EditAnnotation | null {
  const source = record(value);
  const type = source.type as AnnotationType;
  if (!TYPES.includes(type)) return null;
  const result: EditAnnotation = {
    id: typeof source.id === 'string' ? source.id.slice(0, 40) : `a${index}`,
    type,
    x1: coordinate(source.x1),
    y1: coordinate(source.y1),
    x2: coordinate(source.x2),
    y2: coordinate(source.y2),
    color: safeColor(
      source.color,
      type === 'redact' ? ANNOTATION_COLORS.redact : undefined,
    ),
    width: bound(source.width, 1, 1000, 4),
  };
  if (type === 'freehand') result.points = parsePoints(source.points);
  if (type === 'text') {
    result.text = (typeof source.text === 'string' ? source.text : '').slice(
      0,
      MAX_TEXT,
    );
    result.fontSize = bound(source.fontSize, 4, 2000, 32);
  }
  if (type === 'redact')
    result.mode = source.mode === 'pixelate' ? 'pixelate' : 'solid';
  return result;
}

function parseRect(value: unknown): EditRect | null {
  const source = record(value);
  if (!(Number(source.width) >= 1 && Number(source.height) >= 1)) return null;
  return {
    x: bound(source.x, 0, LIMIT),
    y: bound(source.y, 0, LIMIT),
    width: bound(source.width, 1, LIMIT),
    height: bound(source.height, 1, LIMIT),
  };
}

function parseAdjust(value: unknown): EditAdjustments {
  const source = record(value);
  const result = neutralAdjustments();
  for (const key of Object.keys(result) as (keyof EditAdjustments)[])
    result[key] = bound(source[key], ...ADJUST_RANGES[key]);
  return result;
}

/**
 * Reads a saved state, which may come from anywhere: unknown values are
 * dropped or clamped. Returns `null` when it is not a state at all.
 */
export function parseEditState(value: unknown): ImageEditState | null {
  let data = value;
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data);
    } catch {
      return null;
    }
  }
  const source = record(data);
  if (source.version !== 1) return null;
  const size = parseRect({ ...record(source.resize), x: 0, y: 0 });
  const list = Array.isArray(source.annotations) ? source.annotations : [];
  return {
    version: 1,
    crop: parseRect(source.crop),
    rotate: ([0, 90, 180, 270] as const).find((q) => q === source.rotate) ?? 0,
    straighten: bound(source.straighten, -45, 45),
    flip: source.flip === true,
    resize: size && { width: size.width, height: size.height },
    adjust: parseAdjust(source.adjust),
    annotations: list
      .slice(0, MAX_ANNOTATIONS)
      .map(parseAnnotation)
      .filter((a) => a !== null),
  };
}
