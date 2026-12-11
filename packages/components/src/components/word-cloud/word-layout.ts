export type WarWordCloudShape = 'rectangle' | 'ellipse' | 'circle' | 'diamond';
export type WarWordCloudSpiral = 'archimedean' | 'rectangular';
export type WarWordCloudScale = 'linear' | 'sqrt' | 'log';
export type WarWordCloudRotation =
  'horizontal' | 'orthogonal' | 'angled' | 'vertical';
export type WarWordCloudOverflow = 'shrink' | 'clip' | 'hide';

export interface WordInput {
  key: string;
  text: string;
  value: number;
  cluster: number;
  /** Words in cursive scripts are never rotated. */
  upright: boolean;
  /** Extra width after the text, for example a trend arrow. */
  extra: number;
}

export interface WordPlacement {
  key: string;
  x: number;
  y: number;
  size: number;
  angle: number;
  width: number;
  height: number;
  placed: boolean;
}

export interface WordLayoutOptions {
  width: number;
  height: number;
  shape: WarWordCloudShape;
  spiral: WarWordCloudSpiral;
  padding: number;
  /** `box` keeps the straight box of a turned word, `hull` tests its turned outline. */
  collisionMode?: 'box' | 'hull';
  seed: number;
  minFontSize: number;
  maxFontSize: number;
  fontSizeStep: number;
  scale: WarWordCloudScale;
  angles: number[];
  rotationProbability: number;
  lineHeight: number;
  overflow: WarWordCloudOverflow;
  centerX: number;
  centerY: number;
  anchor: string;
  clusters: number;
  rtl: boolean;
  measure: (text: string, size: number) => number;
}

/** Small deterministic random numbers, so one seed gives one picture. */
export function random(seed: number): () => number {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rotations: Record<string, number[]> = {
  horizontal: [0],
  orthogonal: [0, 90],
  angled: [-30, 0, 30],
  vertical: [90],
};

export const anglesFor = (
  mode: WarWordCloudRotation,
  custom: number[] | undefined,
) => (custom?.length ? custom : rotations[mode]!);

/** A turned rectangle: centre, size before turning and the turn in radians. */
interface Outline {
  x: number;
  y: number;
  w: number;
  h: number;
  rad: number;
}

/** Whether two turned rectangles come closer than `gap` (separating axis test). */
function outlinesMeet(a: Outline, b: Outline, gap: number): boolean {
  const axes = [a.rad, a.rad + Math.PI / 2, b.rad, b.rad + Math.PI / 2];
  const half = (r: Outline, axis: number): number => {
    const along = Math.abs(Math.cos(axis - r.rad));
    const across = Math.abs(Math.sin(axis - r.rad));
    return (r.w / 2) * along + (r.h / 2) * across;
  };
  return axes.every((axis) => {
    const centres = Math.abs(
      (b.x - a.x) * Math.cos(axis) + (b.y - a.y) * Math.sin(axis),
    );
    return centres < half(a, axis) + half(b, axis) + gap;
  });
}

/** Spiral placement of words, biggest first, without overlaps. */
export function placeWords(
  words: WordInput[],
  o: WordLayoutOptions,
): WordPlacement[] {
  const rand = random(o.seed);
  const values = words.map((w) => w.value);
  const max = Math.max(...values, 1);
  const min = Math.min(...values, max);
  const size = (v: number): number => {
    const span = max - min || 1;
    const t = (v - min) / span;
    const curved =
      o.scale === 'sqrt'
        ? Math.sqrt(t)
        : o.scale === 'log'
          ? Math.log1p(t * 9) / Math.log(10)
          : t;
    const raw = o.minFontSize + curved * (o.maxFontSize - o.minFontSize);
    return o.fontSizeStep > 0
      ? Math.round(raw / o.fontSizeStep) * o.fontSizeStep
      : raw;
  };
  const cx = o.width / 2 + o.centerX;
  const cy = o.height / 2 + o.centerY;
  const inside = (x: number, y: number): boolean => {
    const dx = (x - o.width / 2) / (o.width / 2);
    const dy = (y - o.height / 2) / (o.height / 2);
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) return false;
    if (o.shape === 'ellipse') return dx * dx + dy * dy <= 1;
    if (o.shape === 'diamond') return Math.abs(dx) + Math.abs(dy) <= 1;
    if (o.shape === 'circle') {
      const r = Math.min(o.width, o.height) / 2;
      return (x - o.width / 2) ** 2 + (y - o.height / 2) ** 2 <= r * r;
    }
    return true;
  };
  const cell = 48;
  const grid = new Map<
    string,
    { x: number; y: number; w: number; h: number; o: Outline }[]
  >();
  const keysOf = (x: number, y: number, w: number, h: number) => {
    const out: string[] = [];
    for (
      let i = Math.floor((x - w / 2) / cell);
      i <= Math.floor((x + w / 2) / cell);
      i++
    )
      for (
        let j = Math.floor((y - h / 2) / cell);
        j <= Math.floor((y + h / 2) / cell);
        j++
      )
        out.push(`${i},${j}`);
    return out;
  };
  const hull = o.collisionMode === 'hull';
  const free = (
    x: number,
    y: number,
    w: number,
    h: number,
    outline: Outline,
  ): boolean => {
    const pad = o.padding;
    for (const key of keysOf(x, y, w + pad * 2, h + pad * 2))
      for (const b of grid.get(key) ?? [])
        if (
          Math.abs(x - b.x) * 2 < w + b.w + pad * 2 &&
          Math.abs(y - b.y) * 2 < h + b.h + pad * 2 &&
          (!hull || outlinesMeet({ ...outline, x, y }, b.o, pad))
        )
          return false;
    return true;
  };
  const ratio = o.width / Math.max(1, o.height);
  const order = [...words].sort(
    (a, b) =>
      (b.key === o.anchor ? 1 : 0) - (a.key === o.anchor ? 1 : 0) ||
      b.value - a.value,
  );
  const out = new Map<string, WordPlacement>();
  for (const word of order) {
    const home =
      o.clusters > 1
        ? (() => {
            const turn = (word.cluster / o.clusters) * Math.PI * 2;
            return [
              cx + Math.cos(turn) * o.width * 0.27,
              cy + Math.sin(turn) * o.height * 0.27,
            ] as const;
          })()
        : ([cx, cy] as const);
    const angle =
      word.upright || rand() > o.rotationProbability
        ? 0
        : o.angles[Math.floor(rand() * o.angles.length)]!;
    const turn = rand() * Math.PI * 2;
    let fontSize = size(word.value);
    let result: WordPlacement | undefined;
    for (let attempt = 0; attempt < 8 && !result; attempt++) {
      const text = o.measure(word.text, fontSize) + word.extra;
      const h = fontSize * o.lineHeight;
      const rad = (angle * Math.PI) / 180;
      const w2 = Math.abs(text * Math.cos(rad)) + Math.abs(h * Math.sin(rad));
      const h2 = Math.abs(text * Math.sin(rad)) + Math.abs(h * Math.cos(rad));
      let [rx, ry, leg, dir, run, legs] = [0, 0, 1, 0, 0, 0];
      for (let step = 0; step < 4000; step++) {
        let dx: number;
        let dy: number;
        if (o.spiral === 'rectangular') {
          dx = rx * (ratio > 1 ? Math.sqrt(ratio) : 1);
          dy = ry;
          const [mx, my] = [
            [1, 0],
            [0, 1],
            [-1, 0],
            [0, -1],
          ][dir]!;
          if (o.rtl) dx = -dx;
          rx += mx! * 4;
          ry += my! * 4;
          if (++run >= leg) {
            run = 0;
            dir = (dir + 1) % 4;
            if (++legs % 2 === 0) leg++;
          }
        } else {
          const t = step * 0.12;
          const r = 1.6 * t;
          const dir = o.rtl ? -1 : 1;
          dx = Math.cos(turn + dir * t) * r * Math.sqrt(ratio);
          dy = (Math.sin(turn + dir * t) * r) / Math.sqrt(ratio);
        }
        const x = home[0] + dx;
        const y = home[1] + dy;
        const corners = [
          [x - w2 / 2, y - h2 / 2],
          [x + w2 / 2, y - h2 / 2],
          [x - w2 / 2, y + h2 / 2],
          [x + w2 / 2, y + h2 / 2],
        ] as const;
        const fits =
          o.overflow === 'clip'
            ? true
            : corners.every(([a, b]) => inside(a, b));
        const outline: Outline = { x, y, w: text, h, rad };
        if (!fits || !free(x, y, w2, h2, outline)) continue;
        result = {
          key: word.key,
          x,
          y,
          size: fontSize,
          angle,
          width: text,
          height: h,
          placed: true,
        };
        for (const key of keysOf(x, y, w2, h2))
          grid.set(key, [
            ...(grid.get(key) ?? []),
            { x, y, w: w2, h: h2, o: outline },
          ]);
        break;
      }
      if (!result) {
        if (o.overflow !== 'shrink' || fontSize * 0.85 < o.minFontSize * 0.6)
          break;
        fontSize *= 0.85;
      }
    }
    out.set(
      word.key,
      result ?? {
        key: word.key,
        x: cx,
        y: cy,
        size: fontSize,
        angle,
        width: 0,
        height: 0,
        placed: false,
      },
    );
  }
  return words.map((w) => out.get(w.key)!);
}

interface IndexedBox {
  key: string;
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** A quadtree over word boxes, so a point finds its word without testing every word. */
export class WordIndex {
  private readonly boxes: IndexedBox[] = [];
  private readonly children: WordIndex[] = [];
  constructor(
    private readonly left: number,
    private readonly top: number,
    private readonly right: number,
    private readonly bottom: number,
    private readonly depth = 0,
  ) {}

  /** Builds an index of placed words; `x` and `y` are the centre of each word. */
  static from(placements: Iterable<WordPlacement>): WordIndex {
    const boxes: IndexedBox[] = [];
    for (const p of placements)
      if (p.placed)
        boxes.push({
          key: p.key,
          left: p.x - p.width / 2,
          top: p.y - p.height / 2,
          right: p.x + p.width / 2,
          bottom: p.y + p.height / 2,
        });
    const left = Math.min(0, ...boxes.map((b) => b.left));
    const top = Math.min(0, ...boxes.map((b) => b.top));
    const right = Math.max(1, ...boxes.map((b) => b.right));
    const bottom = Math.max(1, ...boxes.map((b) => b.bottom));
    const index = new WordIndex(left, top, right, bottom);
    for (const box of boxes) index.insert(box);
    return index;
  }

  private insert(box: IndexedBox): void {
    if (this.children.length) {
      const inside = this.children.filter((c) => c.overlaps(box));
      if (inside.length === 1) return inside[0]!.insert(box);
      this.boxes.push(box);
      return;
    }
    this.boxes.push(box);
    if (this.boxes.length > 8 && this.depth < 8) this.split();
  }

  private overlaps(box: IndexedBox): boolean {
    return (
      box.left < this.right &&
      box.right > this.left &&
      box.top < this.bottom &&
      box.bottom > this.top
    );
  }

  private split(): void {
    const midX = (this.left + this.right) / 2;
    const midY = (this.top + this.bottom) / 2;
    const d = this.depth + 1;
    this.children.push(
      new WordIndex(this.left, this.top, midX, midY, d),
      new WordIndex(midX, this.top, this.right, midY, d),
      new WordIndex(this.left, midY, midX, this.bottom, d),
      new WordIndex(midX, midY, this.right, this.bottom, d),
    );
    const own = this.boxes.splice(0);
    for (const box of own) this.insert(box);
  }

  /** The key of the word under the point, or undefined. */
  queryPoint(x: number, y: number): string | undefined {
    for (const box of this.boxes)
      if (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom)
        return box.key;
    for (const child of this.children)
      if (
        x >= child.left &&
        x <= child.right &&
        y >= child.top &&
        y <= child.bottom
      ) {
        const found = child.queryPoint(x, y);
        if (found) return found;
      }
    return undefined;
  }
}
