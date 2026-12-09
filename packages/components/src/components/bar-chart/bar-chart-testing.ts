/** Test helpers for `war-bar-chart`: queries, actions, snapshots and data. */
type Chart = HTMLElement & {
  updateComplete: Promise<unknown>;
  featuresReady: Promise<unknown>;
};

const all = (chart: Chart, selector: string) => [
  ...chart.shadowRoot!.querySelectorAll<SVGElement & HTMLElement>(selector),
];

export const getAllBars = (chart: Chart) => all(chart, 'path.bar, rect.spark');

/** The bar whose accessible name starts with "category, series". */
export function getBar(chart: Chart, category: string, series?: string) {
  const start =
    series === undefined ? `${category},` : `${category}, ${series}:`;
  return getAllBars(chart).find((bar) =>
    bar.getAttribute('aria-label')?.startsWith(start),
  );
}

export const getLegendItem = (chart: Chart, label: string) =>
  all(chart, '.legend button').find((b) => b.textContent?.trim() === label);

export async function hoverBar(
  chart: Chart,
  category: string,
  series?: string,
): Promise<void> {
  getBar(chart, category, series)?.dispatchEvent(
    new PointerEvent('pointerenter'),
  );
  await chart.updateComplete;
}

export const readTooltip = (chart: Chart) =>
  all(chart, '.tooltip')[0]?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

/** Resolves when lazy parts, the render and finite animations are done. */
export async function whenRendered(chart: Chart): Promise<void> {
  await chart.updateComplete;
  await chart.featuresReady;
  await chart.updateComplete;
  const running = chart.shadowRoot!.getAnimations?.() ?? [];
  await Promise.all(running.map((a) => a.finished.catch(() => undefined)));
}

const round = (path: string, digits: number) =>
  path.replace(/-?\d+\.\d+/g, (n) => String(Number(Number(n).toFixed(digits))));

/** Bars as stable text: name and rounded geometry, one per line. */
export function serializeBarChart(chart: Chart, digits = 1): string {
  return getAllBars(chart)
    .map(
      (bar) =>
        `${bar.getAttribute('aria-label')} | ${round(bar.getAttribute('d') ?? '', digits)}`,
    )
    .join('\n');
}

/** The same seed and size always give the same rows. */
export function generateBarData(
  options: {
    seed?: number;
    count?: number;
    series?: string[];
    negative?: boolean;
  } = {},
): Record<string, string | number>[] {
  const { count = 6, series = ['value'], negative } = options;
  let state = (options.seed ?? 1) >>> 0 || 1;
  const next = () => {
    state = (Math.imul(state, 48271) >>> 0) % 2147483647;
    return state / 2147483647;
  };
  return Array.from({ length: count }, (_, i) =>
    Object.fromEntries<string | number>([
      ['category', `C${i + 1}`],
      ...series.map((name): [string, number] => [
        name,
        Math.round(next() * 100) - (negative ? 50 : 0),
      ]),
    ]),
  );
}

/** Markdown with what is needed to reproduce a chart. Contains your data. */
export function exportRepro(chart: Chart & Record<string, unknown>): string {
  const keys = [
    'data',
    'series',
    'categoryKey',
    'valueKey',
    'orientation',
    'layout',
    'stacked',
    'height',
  ];
  const props = Object.fromEntries(keys.map((key) => [key, chart[key]]));
  return [
    '### war-bar-chart reproduction',
    `- user agent: ${navigator.userAgent}`,
    `- width: ${chart.getBoundingClientRect().width}`,
    '```json',
    JSON.stringify(props, null, 2),
    '```',
  ].join('\n');
}
