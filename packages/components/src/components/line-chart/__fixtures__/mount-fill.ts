/** What the tests of the fills share: a mounted chart and what it drew. */
import type { WarLineChart } from '../war-line-chart.js';

/** Rows with a value `a`, a second one `b` and bounds around `a`. */
export const readRows = (a: (number | null)[], b = a.map(() => 4)) =>
  a.map((value, i) => ({
    category: `c${i}`,
    a: value,
    b: b[i],
    lo: value === null ? null : value - 1,
    hi: value === null ? null : value + 1,
  }));

/** A chart without animation, drawn. */
export async function mountFill(props: object): Promise<WarLineChart> {
  const chart: WarLineChart = document.createElement('war-line-chart');
  Object.assign(chart, {
    label: 'Sales',
    width: 420,
    animation: false,
    data: readRows([3, 6, 2]),
    ...props,
  });
  document.body.append(chart);
  await chart.updateComplete;
  await chart.updateComplete;
  return chart;
}

export const findAll = (chart: WarLineChart, selector: string) => [
  ...chart.shadowRoot!.querySelectorAll(selector),
];

export const pathsOf = (chart: WarLineChart, selector: string) =>
  findAll(chart, selector).map((path) => path.getAttribute('d'));
