import type { DiagramPoint, DiagramRect } from './model.js';

/** A path command normalized to absolute move, line, cubic curve or close. */
export type DiagramPathCommand =
  | { type: 'M' | 'L'; x: number; y: number }
  | {
      type: 'C';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      x: number;
      y: number;
    }
  | { type: 'Z' };

export class DiagramPathError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DiagramPathError';
  }
}

/** Longest path data accepted from untrusted input. */
export const DIAGRAM_PATH_MAX_LENGTH = 100_000;

const ARGUMENTS: Record<string, number> = {
  M: 2,
  L: 2,
  H: 1,
  V: 1,
  C: 6,
  S: 4,
  Q: 4,
  T: 2,
  A: 7,
  Z: 0,
};

const NUMBER = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/;

function arcToCubics(
  from: DiagramPoint,
  rx: number,
  ry: number,
  rotation: number,
  large: boolean,
  sweep: boolean,
  to: DiagramPoint,
): DiagramPathCommand[] {
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  if (rx === 0 || ry === 0 || (from.x === to.x && from.y === to.y))
    return [{ type: 'L', x: to.x, y: to.y }];
  const phi = (rotation * Math.PI) / 180;
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);
  const dx = (from.x - to.x) / 2;
  const dy = (from.y - to.y) / 2;
  const x1 = cos * dx + sin * dy;
  const y1 = -sin * dx + cos * dy;
  const scale = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
  if (scale > 1) {
    rx *= Math.sqrt(scale);
    ry *= Math.sqrt(scale);
  }
  const numerator = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
  const denominator = rx * rx * y1 * y1 + ry * ry * x1 * x1;
  const factor =
    (large === sweep ? -1 : 1) *
    Math.sqrt(Math.max(0, numerator / denominator));
  const cxp = (factor * rx * y1) / ry;
  const cyp = (-factor * ry * x1) / rx;
  const cx = cos * cxp - sin * cyp + (from.x + to.x) / 2;
  const cy = sin * cxp + cos * cyp + (from.y + to.y) / 2;
  const start = Math.atan2((y1 - cyp) / ry, (x1 - cxp) / rx);
  let delta = Math.atan2((-y1 - cyp) / ry, (-x1 - cxp) / rx) - start;
  if (sweep && delta < 0) delta += 2 * Math.PI;
  if (!sweep && delta > 0) delta -= 2 * Math.PI;
  const segments = Math.max(1, Math.ceil(Math.abs(delta) / (Math.PI / 2)));
  const step = delta / segments;
  const handle = (4 / 3) * Math.tan(step / 4);
  const point = (angle: number, offset: number): DiagramPoint => {
    const ex = rx * (Math.cos(angle) - offset * Math.sin(angle));
    const ey = ry * (Math.sin(angle) + offset * Math.cos(angle));
    return { x: cx + cos * ex - sin * ey, y: cy + sin * ex + cos * ey };
  };
  const commands: DiagramPathCommand[] = [];
  for (let index = 0; index < segments; index += 1) {
    const a = start + index * step;
    const b = a + step;
    const c1 = point(a, handle);
    const c2 = point(b, -handle);
    const end = index === segments - 1 ? to : point(b, 0);
    commands.push({
      type: 'C',
      x1: c1.x,
      y1: c1.y,
      x2: c2.x,
      y2: c2.y,
      x: end.x,
      y: end.y,
    });
  }
  return commands;
}

/**
 * Parses SVG path data into absolute move, line, cubic and close commands.
 * Arcs and quadratic curves become cubic curves, so the result can be scaled
 * on each axis independently.
 */
export function parseDiagramPath(data: string): DiagramPathCommand[] {
  if (typeof data !== 'string')
    throw new DiagramPathError('Path data must be a string.');
  if (data.length > DIAGRAM_PATH_MAX_LENGTH)
    throw new DiagramPathError('Path data is too long.');
  const commands: DiagramPathCommand[] = [];
  let rest = data;
  let command = '';
  let current: DiagramPoint = { x: 0, y: 0 };
  let start: DiagramPoint = { x: 0, y: 0 };
  let control: DiagramPoint | undefined;
  let previous = '';
  const skip = () => {
    rest = rest.replace(/^[\s,]+/, '');
  };
  const number = (flag = false): number => {
    skip();
    if (flag) {
      const char = rest[0];
      if (char !== '0' && char !== '1')
        throw new DiagramPathError('Arc flags must be 0 or 1.');
      rest = rest.slice(1);
      return Number(char);
    }
    const match = NUMBER.exec(rest);
    if (!match)
      throw new DiagramPathError(
        `Expected a number near "${rest.slice(0, 12)}".`,
      );
    rest = rest.slice(match[0].length);
    const value = Number(match[0]);
    if (!Number.isFinite(value))
      throw new DiagramPathError('Path numbers must be finite.');
    return value;
  };
  skip();
  while (rest.length > 0) {
    const char = rest[0]!;
    if (/[a-zA-Z]/.test(char)) {
      if (ARGUMENTS[char.toUpperCase()] === undefined)
        throw new DiagramPathError(`Unknown path command "${char}".`);
      command = char;
      rest = rest.slice(1);
    } else if (!command || command.toUpperCase() === 'Z') {
      throw new DiagramPathError('Path data must start with a move command.');
    } else if (command === 'M') command = 'L';
    else if (command === 'm') command = 'l';
    const type = command.toUpperCase();
    if (commands.length === 0 && type !== 'M')
      throw new DiagramPathError('Path data must start with a move command.');
    const relative = command !== type;
    const ox = relative ? current.x : 0;
    const oy = relative ? current.y : 0;
    let nextControl: DiagramPoint | undefined;
    if (type === 'Z') {
      commands.push({ type: 'Z' });
      current = { ...start };
    } else if (type === 'M' || type === 'L') {
      current = { x: number() + ox, y: number() + oy };
      if (type === 'M') start = { ...current };
      commands.push({ type, ...current });
    } else if (type === 'H') {
      current = { x: number() + ox, y: current.y };
      commands.push({ type: 'L', ...current });
    } else if (type === 'V') {
      current = { x: current.x, y: number() + oy };
      commands.push({ type: 'L', ...current });
    } else if (type === 'C' || type === 'S') {
      const reflected =
        control && (previous === 'C' || previous === 'S')
          ? { x: 2 * current.x - control.x, y: 2 * current.y - control.y }
          : { ...current };
      const c1 =
        type === 'C' ? { x: number() + ox, y: number() + oy } : reflected;
      const c2 = { x: number() + ox, y: number() + oy };
      current = { x: number() + ox, y: number() + oy };
      commands.push({
        type: 'C',
        x1: c1.x,
        y1: c1.y,
        x2: c2.x,
        y2: c2.y,
        ...current,
      });
      nextControl = c2;
    } else if (type === 'Q' || type === 'T') {
      const reflected =
        control && (previous === 'Q' || previous === 'T')
          ? { x: 2 * current.x - control.x, y: 2 * current.y - control.y }
          : { ...current };
      const q =
        type === 'Q' ? { x: number() + ox, y: number() + oy } : reflected;
      const end = { x: number() + ox, y: number() + oy };
      commands.push({
        type: 'C',
        x1: current.x + (2 / 3) * (q.x - current.x),
        y1: current.y + (2 / 3) * (q.y - current.y),
        x2: end.x + (2 / 3) * (q.x - end.x),
        y2: end.y + (2 / 3) * (q.y - end.y),
        ...end,
      });
      current = end;
      nextControl = q;
    } else {
      const rx = number();
      const ry = number();
      const rotation = number();
      const large = number(true) === 1;
      const sweep = number(true) === 1;
      const end = { x: number() + ox, y: number() + oy };
      commands.push(
        ...arcToCubics(current, rx, ry, rotation, large, sweep, end),
      );
      current = end;
    }
    control = nextControl;
    previous = type;
    skip();
  }
  return commands;
}

/** Reports whether path data can be parsed, with the reason when it cannot. */
export function validateDiagramPath(data: unknown): {
  valid: boolean;
  error?: string;
} {
  try {
    if (parseDiagramPath(data as string).length === 0)
      return { valid: false, error: 'Path data is empty.' };
    return { valid: true };
  } catch (error) {
    return { valid: false, error: (error as Error).message };
  }
}

/** Converts path data into one polyline per subpath. */
export function flattenDiagramPath(
  data: string | readonly DiagramPathCommand[],
  segments = 12,
): DiagramPoint[][] {
  const commands = typeof data === 'string' ? parseDiagramPath(data) : data;
  const subpaths: DiagramPoint[][] = [];
  let points: DiagramPoint[] = [];
  let current: DiagramPoint = { x: 0, y: 0 };
  for (const command of commands) {
    if (command.type === 'M') {
      if (points.length > 1) subpaths.push(points);
      current = { x: command.x, y: command.y };
      points = [current];
    } else if (command.type === 'L') {
      current = { x: command.x, y: command.y };
      points.push(current);
    } else if (command.type === 'C') {
      const from = current;
      for (let index = 1; index <= segments; index += 1) {
        const t = index / segments;
        const u = 1 - t;
        points.push({
          x:
            u * u * u * from.x +
            3 * u * u * t * command.x1 +
            3 * u * t * t * command.x2 +
            t * t * t * command.x,
          y:
            u * u * u * from.y +
            3 * u * u * t * command.y1 +
            3 * u * t * t * command.y2 +
            t * t * t * command.y,
        });
      }
      current = { x: command.x, y: command.y };
    } else if (points.length > 0) {
      points.push({ ...points[0]! });
      current = points[0]!;
    }
  }
  if (points.length > 1) subpaths.push(points);
  return subpaths;
}

/** Bounding box of the path's anchor and control points. */
export function getDiagramPathBounds(
  data: string | readonly DiagramPathCommand[],
): DiagramRect {
  const points = flattenDiagramPath(data).flat();
  if (points.length === 0) return { x: 0, y: 0, width: 0, height: 0 };
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

const round = (value: number) => Math.round(value * 1000) / 1000;

/** Writes commands back as compact absolute path data. */
export function formatDiagramPath(
  commands: readonly DiagramPathCommand[],
): string {
  return commands
    .map((command) =>
      command.type === 'Z'
        ? 'Z'
        : command.type === 'C'
          ? `C${round(command.x1)} ${round(command.y1)} ${round(command.x2)} ${round(command.y2)} ${round(command.x)} ${round(command.y)}`
          : `${command.type}${round(command.x)} ${round(command.y)}`,
    )
    .join('');
}

/**
 * Maps path data drawn in `viewBox` onto a `width` by `height` box.
 * `preserveAspectRatio` keeps the proportions and centres the outline.
 */
export function scaleDiagramPath(
  data: string,
  viewBox: DiagramRect,
  width: number,
  height: number,
  preserveAspectRatio = false,
): string {
  let sx = viewBox.width > 0 ? width / viewBox.width : 1;
  let sy = viewBox.height > 0 ? height / viewBox.height : 1;
  let tx = 0;
  let ty = 0;
  if (preserveAspectRatio) {
    sx = sy = Math.min(sx, sy);
    tx = (width - viewBox.width * sx) / 2;
    ty = (height - viewBox.height * sy) / 2;
  }
  const px = (value: number) => (value - viewBox.x) * sx + tx;
  const py = (value: number) => (value - viewBox.y) * sy + ty;
  return formatDiagramPath(
    parseDiagramPath(data).map((command) =>
      command.type === 'Z'
        ? command
        : command.type === 'C'
          ? {
              type: 'C',
              x1: px(command.x1),
              y1: py(command.y1),
              x2: px(command.x2),
              y2: py(command.y2),
              x: px(command.x),
              y: py(command.y),
            }
          : { type: command.type, x: px(command.x), y: py(command.y) },
    ),
  );
}
