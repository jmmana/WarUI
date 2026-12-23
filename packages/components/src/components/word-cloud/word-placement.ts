import { type WordInput, type WordPlacement, type WordLayoutOptions } from './word-layout-types.js';
import { type Outline, outlinesMeet } from './word-outline.js';

/** Boxes already placed, bucketed by grid cell. */
type PlacementGrid = Map<
  string,
  { x: number; y: number; w: number; h: number; o: Outline }[]
>;

/** Everything the placement of one word needs from the whole layout. */
export interface PlacementContext {
  o: WordLayoutOptions;
  size: (value: number) => number;
  cx: number;
  cy: number;
  ratio: number;
  hull: boolean;
  grid: PlacementGrid;
}

/** The measured box of a word at one font size and angle. */
interface WordMeasure {
  text: number;
  h: number;
  rad: number;
  w2: number;
  h2: number;
}

/** Position along a rectangular spiral. */
interface SpiralState {
  rx: number;
  ry: number;
  leg: number;
  dir: number;
  run: number;
  legs: number;
}

const GRID_CELL = 48;

/** Maps a word value to a font size on the chosen scale. */
function createSizer(
  words: WordInput[],
  o: WordLayoutOptions,
): (value: number) => number {
  const values = words.map((w) => w.value);
  const max = Math.max(...values, 1);
  const min = Math.min(...values, max);
  return (v: number): number => {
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
}

/** Builds the shared state of one layout run. */
export function createPlacementContext(
  words: WordInput[],
  o: WordLayoutOptions,
): PlacementContext {
  return {
    o,
    size: createSizer(words, o),
    cx: o.width / 2 + o.centerX,
    cy: o.height / 2 + o.centerY,
    ratio: o.width / Math.max(1, o.height),
    hull: o.collisionMode === 'hull',
    grid: new Map(),
  };
}

/** Tells whether a point lies inside the chosen cloud shape. */
function isInsideShape(o: WordLayoutOptions, x: number, y: number): boolean {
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
}

/** Lists the grid cells a box touches. */
function listGridKeys(x: number, y: number, w: number, h: number): string[] {
  const out: string[] = [];
  for (
    let i = Math.floor((x - w / 2) / GRID_CELL);
    i <= Math.floor((x + w / 2) / GRID_CELL);
    i++
  )
    for (
      let j = Math.floor((y - h / 2) / GRID_CELL);
      j <= Math.floor((y + h / 2) / GRID_CELL);
      j++
    )
      out.push(`${i},${j}`);
  return out;
}

/** Tells whether a box overlaps none of the boxes already placed. */
function isSpotFree(
  ctx: PlacementContext,
  box: { x: number; y: number; w: number; h: number },
  outline: Outline,
): boolean {
  const { x, y, w, h } = box;
  const pad = ctx.o.padding;
  for (const key of listGridKeys(x, y, w + pad * 2, h + pad * 2))
    for (const b of ctx.grid.get(key) ?? [])
      if (
        Math.abs(x - b.x) * 2 < w + b.w + pad * 2 &&
        Math.abs(y - b.y) * 2 < h + b.h + pad * 2 &&
        (!ctx.hull || outlinesMeet({ ...outline, x, y }, b.o, pad))
      )
        return false;
  return true;
}

/** Measures a word's box at a font size and angle. */
function measureWord(
  word: WordInput,
  o: WordLayoutOptions,
  fontSize: number,
  angle: number,
): WordMeasure {
  const text = o.measure(word.text, fontSize) + word.extra;
  const h = fontSize * o.lineHeight;
  const rad = (angle * Math.PI) / 180;
  const w2 = Math.abs(text * Math.cos(rad)) + Math.abs(h * Math.sin(rad));
  const h2 = Math.abs(text * Math.sin(rad)) + Math.abs(h * Math.cos(rad));
  return { text, h, rad, w2, h2 };
}

/** Moves along the spiral and returns the offset from the word's home. */
function nextSpiralOffset(
  ctx: PlacementContext,
  st: SpiralState,
  step: number,
  turn: number,
): { dx: number; dy: number } {
  const { o, ratio } = ctx;
  if (o.spiral === 'rectangular') {
    let dx = st.rx * (ratio > 1 ? Math.sqrt(ratio) : 1);
    const dy = st.ry;
    const [mx, my] = [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ][st.dir]!;
    if (o.rtl) dx = -dx;
    st.rx += mx! * 4;
    st.ry += my! * 4;
    if (++st.run >= st.leg) {
      st.run = 0;
      st.dir = (st.dir + 1) % 4;
      if (++st.legs % 2 === 0) st.leg++;
    }
    return { dx, dy };
  }
  const t = step * 0.12;
  const r = 1.6 * t;
  const dir = o.rtl ? -1 : 1;
  return {
    dx: Math.cos(turn + dir * t) * r * Math.sqrt(ratio),
    dy: (Math.sin(turn + dir * t) * r) / Math.sqrt(ratio),
  };
}

/** Tells whether a box fits inside the cloud shape. */
function fitsInsideShape(
  ctx: PlacementContext,
  x: number,
  y: number,
  m: WordMeasure,
): boolean {
  if (ctx.o.overflow === 'clip') return true;
  const corners = [
    [x - m.w2 / 2, y - m.h2 / 2],
    [x + m.w2 / 2, y - m.h2 / 2],
    [x - m.w2 / 2, y + m.h2 / 2],
    [x + m.w2 / 2, y + m.h2 / 2],
  ] as const;
  return corners.every(([a, b]) => isInsideShape(ctx.o, a, b));
}

/** Walks the spiral from the home point until a free spot is found. */
function findSpot(
  ctx: PlacementContext,
  home: readonly [number, number],
  turn: number,
  m: WordMeasure,
): { x: number; y: number; outline: Outline } | undefined {
  const st: SpiralState = { rx: 0, ry: 0, leg: 1, dir: 0, run: 0, legs: 0 };
  for (let step = 0; step < 4000; step++) {
    const { dx, dy } = nextSpiralOffset(ctx, st, step, turn);
    const x = home[0] + dx;
    const y = home[1] + dy;
    const outline: Outline = { x, y, w: m.text, h: m.h, rad: m.rad };
    if (
      !fitsInsideShape(ctx, x, y, m) ||
      !isSpotFree(ctx, { x, y, w: m.w2, h: m.h2 }, outline)
    )
      continue;
    return { x, y, outline };
  }
  return undefined;
}

/** Records a placed box in the grid. */
function occupyGrid(
  ctx: PlacementContext,
  spot: { x: number; y: number; outline: Outline },
  m: WordMeasure,
): void {
  const { x, y, outline } = spot;
  for (const key of listGridKeys(x, y, m.w2, m.h2))
    ctx.grid.set(key, [
      ...(ctx.grid.get(key) ?? []),
      { x, y, w: m.w2, h: m.h2, o: outline },
    ]);
}

/** Picks where the search for a word starts: its cluster centre or the cloud centre. */
function getHome(
  ctx: PlacementContext,
  word: WordInput,
): readonly [number, number] {
  const { o, cx, cy } = ctx;
  if (o.clusters <= 1) return [cx, cy] as const;
  const turn = (word.cluster / o.clusters) * Math.PI * 2;
  return [
    cx + Math.cos(turn) * o.width * 0.27,
    cy + Math.sin(turn) * o.height * 0.27,
  ] as const;
}

/** Places one word, shrinking it when no spot is free. */
export function placeWord(
  word: WordInput,
  ctx: PlacementContext,
  rand: () => number,
): WordPlacement {
  const { o } = ctx;
  const home = getHome(ctx, word);
  const angle =
    word.upright || rand() > o.rotationProbability
      ? 0
      : o.angles[Math.floor(rand() * o.angles.length)]!;
  const turn = rand() * Math.PI * 2;
  let fontSize = ctx.size(word.value);
  for (let attempt = 0; attempt < 8; attempt++) {
    const m = measureWord(word, o, fontSize, angle);
    const spot = findSpot(ctx, home, turn, m);
    if (spot) {
      occupyGrid(ctx, spot, m);
      return {
        key: word.key,
        x: spot.x,
        y: spot.y,
        size: fontSize,
        angle,
        width: m.text,
        height: m.h,
        placed: true,
      };
    }
    if (o.overflow !== 'shrink' || fontSize * 0.85 < o.minFontSize * 0.6) break;
    fontSize *= 0.85;
  }
  return {
    key: word.key,
    x: ctx.cx,
    y: ctx.cy,
    size: fontSize,
    angle,
    width: 0,
    height: 0,
    placed: false,
  };
}
