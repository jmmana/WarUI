/** Mounting helpers shared by the bar chart tests. */
import type { WarBarChart } from './war-bar-chart.js';
import './war-bar-chart.js';

export const data = [
  { month: 'Jan', sales: 40, costs: 20 },
  { month: 'Feb', sales: 80, costs: 30 },
  { month: 'Mar', sales: 60, costs: 50 },
];
export const two = [{ key: 'sales', label: 'Sales' }, { key: 'costs' }];

export async function mount(
  props: Record<string, unknown> = {},
): Promise<WarBarChart> {
  const chart = document.createElement('war-bar-chart');
  Object.assign(chart, {
    data,
    categoryKey: 'month',
    valueKey: 'sales',
    width: 600,
    ...props,
  });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}
export const all = (chart: WarBarChart, selector: string) => [
  ...chart.shadowRoot!.querySelectorAll<SVGElement>(selector),
];
export const texts = (chart: WarBarChart, selector: string) =>
  all(chart, selector).map((n) => n.textContent.replace(/\s+/g, ' ').trim());
export const num = (node: Element, name: string) =>
  Number(node.getAttribute(name));
export async function fire(chart: WarBarChart, node: Element, event: Event) {
  node.dispatchEvent(event);
  await chart.updateComplete;
}
