/** The cut-out path of the spotlight; only the spotlight feature draws it. */
import { clamp } from '../../base/variants.js';
import { WAR_BACKDROP_SHAPES, type Hole } from './backdrop-values.js';

/**
 * `clip-path` value that paints everything except the hole (even-odd), so the
 * hole neither dims nor blocks pointer events. Coordinates are relative to the backdrop box.
 */
export function getSpotlightPath(
  hole: Hole,
  shape: (typeof WAR_BACKDROP_SHAPES)[number],
  radius: number,
): string {
  const r = (n: number) => Math.round(n * 100) / 100;
  const { x, y, width: w, height: h } = hole;
  const big = 100000;
  const outer = `M${-big} ${-big}H${big}V${big}H${-big}Z`;
  if (shape === 'circle') {
    const rx = w / 2;
    const ry = h / 2;
    const cx = x + rx;
    return `path(evenodd, "${outer}M${r(cx - rx)} ${r(y + ry)}a${r(rx)} ${r(ry)} 0 1 0 ${r(w)} 0a${r(rx)} ${r(ry)} 0 1 0 ${r(-w)} 0Z")`;
  }
  const c = shape === 'rounded' ? clamp(radius, 0, Math.min(w, h) / 2) : 0;
  const inner = c
    ? `M${r(x + c)} ${r(y)}H${r(x + w - c)}a${r(c)} ${r(c)} 0 0 1 ${r(c)} ${r(c)}V${r(y + h - c)}a${r(c)} ${r(c)} 0 0 1 ${r(-c)} ${r(c)}H${r(x + c)}a${r(c)} ${r(c)} 0 0 1 ${r(-c)} ${r(-c)}V${r(y + c)}a${r(c)} ${r(c)} 0 0 1 ${r(c)} ${r(-c)}Z`
    : `M${r(x)} ${r(y)}h${r(w)}v${r(h)}h${r(-w)}Z`;
  return `path(evenodd, "${outer}${inner}")`;
}
