import { WarPieChart } from '../war-pie-chart.js';

export const pieData = [
  { label: 'A', value: 50 },
  { label: 'B', value: 30 },
  { label: 'C', value: 20 },
];

/** Mounts a pie chart with sample slices and waits for its first render. */
export async function mountPieChart(
  props: Partial<WarPieChart> = {},
): Promise<WarPieChart> {
  const element = new WarPieChart();
  Object.assign(element, { data: pieData, noAnimation: true }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

/** The drawn slices of a pie chart. */
export const pieMarks = (element: WarPieChart) => [
  ...element.shadowRoot!.querySelectorAll<SVGGElement>('.mark'),
];
