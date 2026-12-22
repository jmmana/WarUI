/** Colour parsing of the `war-bar-chart` PDF writer. */

export type Rgb = [number, number, number];
type Parsed = { rgb: Rgb; alpha: number };

/** Resolves a colour keyword through the browser into rgb() text. */
function resolveKeywordColor(value: string): string | undefined {
  if (!/^[a-z]+$/i.test(value) || typeof document === 'undefined')
    return undefined;
  // A colour keyword: let the browser turn it into rgb() text.
  const probe = document.createElement('span');
  probe.style.color = value;
  if (probe.style.color && probe.style.color !== value.toLowerCase())
    return probe.style.color;
  if (!probe.style.color) return undefined;
  document.body.append(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  return resolved.startsWith('rgb') ? resolved : undefined;
}

/** Parses `color(srgb r g b)`, `rgb(...)` and `rgba(...)` text. */
function parseFunctionColor(value: string): Parsed | undefined {
  const srgb = /^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\)$/.exec(value);
  if (srgb)
    return {
      rgb: [Number(srgb[1]), Number(srgb[2]), Number(srgb[3])],
      alpha: 1,
    };
  const fn =
    /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+%?))?\s*\)/.exec(
      value,
    );
  if (!fn) return undefined;
  const a =
    fn[4] === undefined
      ? 1
      : fn[4].endsWith('%')
        ? parseFloat(fn[4]) / 100
        : parseFloat(fn[4]);
  return {
    rgb: [Number(fn[1]) / 255, Number(fn[2]) / 255, Number(fn[3]) / 255],
    alpha: a,
  };
}

/** Parses `#rgb` and `#rrggbb` text. */
function parseHexColor(value: string): Parsed | undefined {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value);
  if (!hex) return undefined;
  const h =
    hex[1]!.length === 3 ? [...hex[1]!].map((c) => c + c).join('') : hex[1]!;
  return {
    rgb: [
      parseInt(h.slice(0, 2), 16) / 255,
      parseInt(h.slice(2, 4), 16) / 255,
      parseInt(h.slice(4, 6), 16) / 255,
    ],
    alpha: 1,
  };
}

/** Parses `rgb(...)`, `rgba(...)` and `#rrggbb` into 0..1 channels; undefined for none. */
export function parseColor(
  value: string | null | undefined,
): { rgb: Rgb; alpha: number } | undefined {
  if (!value || value === 'none' || value === 'transparent') return undefined;
  const keyword = resolveKeywordColor(value);
  if (keyword !== undefined) return parseColor(keyword);
  return parseFunctionColor(value) ?? parseHexColor(value);
}
