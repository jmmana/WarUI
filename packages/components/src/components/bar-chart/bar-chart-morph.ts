/** Series type morphing: bars become markers and back, element by element, keyed by category. */

export type SeriesType = 'bar' | 'line' | 'area' | 'scatter';
export type Point = [number, number];

export interface MorphShape {
  /** Key of the datum: category and series, so identity survives the change. */
  key: string;
  x: number;
  y: number;
  width: number;
  height: number;
  value: number;
  color: string;
}

/** Marker radius in pixels. */
export const MARKER = 4;

/** The four corners of a bar. */
export function barPoly(shape: MorphShape): Point[] {
  const { x, y, width, height } = shape;
  return [
    [x, y],
    [x + width, y],
    [x + width, y + height],
    [x, y + height],
  ];
}

/** The four corners of the marker at the value end of a bar. */
export function markerPoly(shape: MorphShape, horizontal: boolean): Point[] {
  const negative = shape.value < 0;
  const cx = horizontal
    ? negative
      ? shape.x
      : shape.x + shape.width
    : shape.x + shape.width / 2;
  const cy = horizontal
    ? shape.y + shape.height / 2
    : negative
      ? shape.y + shape.height
      : shape.y;
  return [
    [cx - MARKER, cy - MARKER],
    [cx + MARKER, cy - MARKER],
    [cx + MARKER, cy + MARKER],
    [cx - MARKER, cy + MARKER],
  ];
}

export const lerpPoly = (a: Point[], b: Point[], t: number): Point[] =>
  a.map(([x, y], i) => [x + (b[i]![0] - x) * t, y + (b[i]![1] - y) * t]);

export const polyPath = (points: Point[]): string =>
  `M${points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join('L')}Z`;

/** Series whose type changed between bar and another form. */
export function morphing(
  before: readonly SeriesType[],
  after: readonly SeriesType[],
): number[] {
  return after.flatMap((type, i) => {
    const old = before[i] ?? 'bar';
    return old !== type && (old === 'bar' || type === 'bar') ? [i] : [];
  });
}

const SVG = 'http://www.w3.org/2000/svg';

/** Draws and updates the ghost shapes of a running morph. */
export class Morph {
  /** Where each ghost is right now, so an interruption starts from there. */
  private current = new Map<string, Point[]>();
  private group?: SVGGElement;
  private token = 0;

  /** Current polygon of a datum when a morph is in flight. */
  at(key: string): Point[] | undefined {
    return this.current.get(key);
  }

  get running(): boolean {
    return Boolean(this.group);
  }

  /**
   * Morphs from `from` (or the interrupted state) to `to` over `ms`.
   * `tween` drives the progress; `done` fires once if this run completes.
   */
  run(
    svg: SVGElement,
    shapes: readonly MorphShape[],
    from: (shape: MorphShape) => Point[],
    to: (shape: MorphShape) => Point[],
    tween: (progress: (t: number) => void) => void,
    done: () => void,
  ): void {
    const token = ++this.token;
    this.group?.remove();
    const group = document.createElementNS(SVG, 'g');
    group.setAttribute('class', 'morph');
    group.setAttribute('aria-hidden', 'true');
    this.group = group;
    const starts = new Map(
      shapes.map((s) => [s.key, this.current.get(s.key) ?? from(s)]),
    );
    const paths = shapes.map((shape) => {
      const path = document.createElementNS(SVG, 'path');
      path.style.fill = shape.color;
      group.append(path);
      return path;
    });
    svg.append(group);
    let finished = false;
    tween((t) => {
      if (token !== this.token || finished) return;
      shapes.forEach((shape, i) => {
        const poly = lerpPoly(starts.get(shape.key)!, to(shape), t);
        this.current.set(shape.key, poly);
        paths[i]!.setAttribute('d', polyPath(poly));
      });
      if (t >= 1) {
        finished = true;
        group.remove();
        this.group = undefined;
        this.current.clear();
        done();
      }
    });
  }

  cancel(): void {
    this.token++;
    this.group?.remove();
    this.group = undefined;
    this.current.clear();
  }
}
