/** Fills in forced colours and with `a11y.highContrast`. */
import type { LineChartHost } from '../line-chart-host.js';

const SVG = 'http://www.w3.org/2000/svg';
/** Tile drawings that stay apart from each other without colour. */
const TILES = [
  'M0 8L8 0',
  'M0 0L8 8',
  'M0 4H8',
  'M4 0V8',
  'M0 8L8 0M0 0L8 8',
  'M2 2h1M6 6h1',
];
const watched = new WeakSet<LineChartHost>();
const changed = new WeakMap<Element, string | null>();

/** The `<pattern>` of one fill, made once, in the system text colour. */
function setPattern(svg: Element, id: string, index: number): void {
  if (svg.querySelector(`#${id}`)) return;
  const pattern = svg.ownerDocument.createElementNS(SVG, 'pattern');
  const size = 8 + 2 * Math.floor(index / TILES.length);
  for (const [name, value] of [
    ['id', id],
    ['patternUnits', 'userSpaceOnUse'],
    ['width', String(size)],
    ['height', String(size)],
  ] as const)
    pattern.setAttribute(name, value);
  const path = svg.ownerDocument.createElementNS(SVG, 'path');
  path.setAttribute('d', TILES[index % TILES.length]!);
  path.setAttribute('style', 'stroke:CanvasText;stroke-width:1.5;fill:none');
  pattern.append(path);
  svg.append(pattern);
}

/** Whether forced colours are on or high contrast was asked for. */
function isNeeded(chart: LineChartHost): boolean {
  const query = globalThis.matchMedia?.('(forced-colors: active)');
  if (query && !watched.has(chart)) {
    watched.add(chart);
    query.addEventListener?.('change', () =>
      chart.requestUpdate('linePart', 0),
    );
  }
  return Boolean(query?.matches || chart.a11y?.highContrast);
}

/** Paints one fill the fallback way, or gives it back its own style. */
function setStyle(path: SVGPathElement, style: string | undefined): void {
  if (style === undefined) {
    if (!changed.has(path)) return;
    path.setAttribute('style', changed.get(path) ?? '');
    return void changed.delete(path);
  }
  if (!changed.has(path)) changed.set(path, path.getAttribute('style'));
  path.setAttribute('style', `${changed.get(path) ?? ''};${style}`);
}

/**
 * `pattern` (default) gives each fill its own pattern, `outline` an outline
 * only, `none` leaves them. Band edges are outlined in both.
 */
export function applyFillFallback(chart: LineChartHost): void {
  const root = chart.shadowRoot!;
  const svg = root.querySelector('svg[part="svg"]');
  if (!svg) return;
  const mode = chart.a11y?.forcedColorsFallback ?? 'pattern';
  const isOn = mode !== 'none' && isNeeded(chart);
  // Over a canvas, the fills above the lines are in a second drawing.
  const fills = root.querySelectorAll<SVGPathElement>(
    '.frame > svg path:is(.area, .band)',
  );
  fills.forEach((path, i) => {
    if (!isOn) return setStyle(path, undefined);
    const id = `${chart.uid}-forced-${i}`;
    if (mode === 'pattern') setPattern(svg, id, i);
    const fill =
      mode === 'pattern'
        ? `fill:url(#${id});fill-opacity:1`
        : 'fill:transparent';
    setStyle(path, `${fill};stroke:CanvasText;stroke-width:1`);
  });
  // The legend shows the same pattern as the fill of its series.
  for (const item of root.querySelectorAll('.legend li[data-series]')) {
    const id = item.getAttribute('data-series');
    const swatch = item.querySelector<SVGPathElement>('rect.fill');
    const first = [...fills].findIndex(
      (path) => path.closest('[data-fill]')?.getAttribute('data-fill') === id,
    );
    if (swatch && first >= 0)
      setStyle(
        swatch,
        isOn && mode === 'pattern'
          ? `fill:url(#${chart.uid}-forced-${first});fill-opacity:1`
          : undefined,
      );
  }
  for (const edge of svg.querySelectorAll<SVGPathElement>('path.band-edge'))
    setStyle(edge, isOn ? 'stroke:CanvasText' : undefined);
}
