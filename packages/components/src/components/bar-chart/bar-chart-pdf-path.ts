/** SVG path and transform conversion of the `war-bar-chart` PDF writer. */
import { formatNumber } from './bar-chart-pdf-text.js';

interface PathState {
  index: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
  command: string;
  out: string[];
  tokens: string[];
}

/** Reads the next number token of a path. */
const readNext = (state: PathState) => Number(state.tokens[state.index++]);

/** Moves to a point and starts a sub-path. */
function applyMove(state: PathState, isRelative: boolean): void {
  const nx = readNext(state) + (isRelative ? state.x : 0);
  const ny = readNext(state) + (isRelative ? state.y : 0);
  state.out.push(`${formatNumber(nx)} ${formatNumber(ny)} m`);
  [state.x, state.y, state.startX, state.startY] = [nx, ny, nx, ny];
  state.command = isRelative ? 'l' : 'L';
}

/** Draws a line to a point. */
function applyLine(state: PathState, isRelative: boolean): void {
  state.x = readNext(state) + (isRelative ? state.x : 0);
  state.y = readNext(state) + (isRelative ? state.y : 0);
  state.out.push(`${formatNumber(state.x)} ${formatNumber(state.y)} l`);
}

/** Draws a horizontal or vertical line. */
function applyAxisLine(state: PathState, isRelative: boolean, axis: 'x' | 'y') {
  state[axis] = readNext(state) + (isRelative ? state[axis] : 0);
  state.out.push(`${formatNumber(state.x)} ${formatNumber(state.y)} l`);
}

/** Draws a cubic curve. */
function applyCubic(state: PathState, isRelative: boolean): void {
  const p = [0, 1, 2, 3, 4, 5].map(
    (k) => readNext(state) + (isRelative ? (k % 2 ? state.y : state.x) : 0),
  );
  state.out.push(`${p.map(formatNumber).join(' ')} c`);
  [state.x, state.y] = [p[4]!, p[5]!];
}

/** Draws a quadratic curve as the equivalent cubic. */
function applyQuadratic(state: PathState, isRelative: boolean): void {
  const { x, y } = state;
  const cx = readNext(state) + (isRelative ? x : 0);
  const cy = readNext(state) + (isRelative ? y : 0);
  const ex = readNext(state) + (isRelative ? x : 0);
  const ey = readNext(state) + (isRelative ? y : 0);
  const n = formatNumber;
  state.out.push(
    `${n(x + (2 / 3) * (cx - x))} ${n(y + (2 / 3) * (cy - y))} ${n(ex + (2 / 3) * (cx - ex))} ${n(ey + (2 / 3) * (cy - ey))} ${n(ex)} ${n(ey)} c`,
  );
  [state.x, state.y] = [ex, ey];
}

/** Draws an arc as a line to its end point. */
function applyArc(state: PathState, isRelative: boolean): void {
  for (let skip = 0; skip < 5; skip++) readNext(state);
  applyLine(state, isRelative);
}

/** `d` of a path as PDF operators; supports M L H V C Q A(as lines) Z in both cases. */
export function pathOps(d: string): string {
  const state: PathState = {
    index: 0,
    x: 0,
    y: 0,
    startX: 0,
    startY: 0,
    command: '',
    out: [],
    tokens: d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [],
  };
  while (state.index < state.tokens.length) {
    if (/[a-zA-Z]/.test(state.tokens[state.index]!))
      state.command = state.tokens[state.index++]!;
    const isRelative = state.command === state.command.toLowerCase();
    switch (state.command.toUpperCase()) {
      case 'M':
        applyMove(state, isRelative);
        break;
      case 'L':
        applyLine(state, isRelative);
        break;
      case 'H':
        applyAxisLine(state, isRelative, 'x');
        break;
      case 'V':
        applyAxisLine(state, isRelative, 'y');
        break;
      case 'C':
        applyCubic(state, isRelative);
        break;
      case 'Q':
        applyQuadratic(state, isRelative);
        break;
      case 'A':
        applyArc(state, isRelative);
        break;
      case 'Z':
        state.out.push('h');
        [state.x, state.y] = [state.startX, state.startY];
        break;
      default:
        state.index++;
    }
  }
  return state.out.join(' ');
}

/** Converts an SVG transform list to PDF `cm` operators. */
export const getTransformOps = (transform: string | null): string => {
  if (!transform) return '';
  const n = formatNumber;
  const parts: string[] = [];
  for (const [, name, args] of transform.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const v = args!
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(Number);
    if (name === 'translate')
      parts.push(`1 0 0 1 ${n(v[0]!)} ${n(v[1] ?? 0)} cm`);
    else if (name === 'rotate') {
      const r = (v[0]! * Math.PI) / 180;
      const [cos, sin] = [Math.cos(r), Math.sin(r)];
      const [cx, cy] = [v[1] ?? 0, v[2] ?? 0];
      parts.push(
        `1 0 0 1 ${n(cx)} ${n(cy)} cm ${n(cos)} ${n(sin)} ${n(-sin)} ${n(cos)} 0 0 cm 1 0 0 1 ${n(-cx)} ${n(-cy)} cm`,
      );
    } else if (name === 'scale')
      parts.push(`${n(v[0]!)} 0 0 ${n(v[1] ?? v[0]!)} 0 0 cm`);
    else if (name === 'matrix') parts.push(`${v.map(n).join(' ')} cm`);
  }
  return parts.join(' ');
};
