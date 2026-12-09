export interface WarTreemapRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type WarTreemapTile =
  'squarify' | 'slice' | 'dice' | 'slice-dice' | 'binary' | 'pack';

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/** Splits along one axis in proportion to the values. */
function strip(
  values: number[],
  r: WarTreemapRect,
  across: boolean,
): WarTreemapRect[] {
  const total = sum(values) || 1;
  let at = 0;
  return values.map((v) => {
    const share = v / total;
    const start = at;
    at += share;
    return across
      ? { ...r, x: r.x + start * r.width, width: share * r.width }
      : { ...r, y: r.y + start * r.height, height: share * r.height };
  });
}

function squarify(
  values: number[],
  box: WarTreemapRect,
  ratio: number,
): WarTreemapRect[] {
  const out: WarTreemapRect[] = [];
  const total = sum(values) || 1;
  const areas = values.map((v) => (v / total) * box.width * box.height);
  const r = { ...box };
  let from = 0;
  const worst = (row: number[], side: number) => {
    const s = sum(row);
    const thick = s / side;
    return Math.max(
      ...row.map((a) => {
        const long = a / thick / thick;
        return Math.max(long / ratio, ratio / long);
      }),
    );
  };
  while (from < areas.length) {
    const side = Math.max(1e-6, Math.min(r.width, r.height));
    let to = from + 1;
    while (
      to < areas.length &&
      worst(areas.slice(from, to + 1), side) <=
        worst(areas.slice(from, to), side)
    )
      to++;
    const row = areas.slice(from, to);
    const thick = sum(row) / side;
    if (r.width >= r.height) {
      out.push(...strip(row, { ...r, width: thick }, false));
      r.x += thick;
      r.width -= thick;
    } else {
      out.push(...strip(row, { ...r, height: thick }, true));
      r.y += thick;
      r.height -= thick;
    }
    from = to;
  }
  return out;
}

function binary(values: number[], r: WarTreemapRect): WarTreemapRect[] {
  if (values.length < 2) return values.map(() => ({ ...r }));
  const total = sum(values);
  let at = 1;
  while (at < values.length - 1 && sum(values.slice(0, at)) < total / 2) at++;
  const halves = [values.slice(0, at), values.slice(at)];
  const [a, b] = strip(halves.map(sum), r, r.width >= r.height);
  return [...binary(halves[0]!, a!), ...binary(halves[1]!, b!)];
}

/** Circles with area proportional to value, placed on a spiral and fitted. */
function pack(values: number[], r: WarTreemapRect): WarTreemapRect[] {
  const radii = values.map((v) => Math.sqrt(Math.max(v, 0)));
  const step = Math.max(...radii, 1e-6) / 12;
  const placed: { x: number; y: number; r: number }[] = [];
  for (const radius of radii) {
    let x = 0;
    let y = 0;
    for (
      let t = 0;
      placed.some((c) => Math.hypot(c.x - x, c.y - y) < c.r + radius);
      t += 0.25
    ) {
      x = step * t * 0.3 * Math.cos(t);
      y = step * t * 0.3 * Math.sin(t);
    }
    placed.push({ x, y, r: radius });
  }
  const left = Math.min(...placed.map((c) => c.x - c.r));
  const right = Math.max(...placed.map((c) => c.x + c.r));
  const top = Math.min(...placed.map((c) => c.y - c.r));
  const bottom = Math.max(...placed.map((c) => c.y + c.r));
  const scale = Math.min(
    r.width / (right - left || 1),
    r.height / (bottom - top || 1),
  );
  return placed.map((c) => ({
    x: r.x + r.width / 2 + (c.x - c.r - (left + right) / 2) * scale,
    y: r.y + r.height / 2 + (c.y - c.r - (top + bottom) / 2) * scale,
    width: c.r * 2 * scale,
    height: c.r * 2 * scale,
  }));
}

export function treemapLayout(
  values: number[],
  r: WarTreemapRect,
  tile: WarTreemapTile,
  depth: number,
  ratio = 1,
): WarTreemapRect[] {
  if (tile === 'slice') return strip(values, r, false);
  if (tile === 'dice') return strip(values, r, true);
  if (tile === 'slice-dice') return strip(values, r, depth % 2 === 1);
  if (tile === 'binary') return binary(values, r);
  if (tile === 'pack') return pack(values, r);
  return squarify(values, r, ratio);
}
