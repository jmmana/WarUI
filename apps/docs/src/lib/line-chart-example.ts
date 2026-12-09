import type { WarLineChart } from '@warlockcode/warui';
import { defineElementExample } from './element-example.js';
import type { Example, Framework } from './examples.js';

const { example, create } = defineElementExample({
  tag: 'war-line-chart',
  names: {
    html: 'war-line-chart',
    react: 'WarLineChart',
    angular: 'war-line-chart-angular',
    vue: 'WarLineChart',
    blazor: 'WarLineChart',
  },
});

/** Monthly net sales and costs; one cost is null, like a SQL result with a missing value. */
export const monthly = [
  { month: 'Jan', net: 42000, cost: 24000 },
  { month: 'Feb', net: 78000, cost: 31000 },
  { month: 'Mar', net: 61000, cost: null },
  { month: 'Apr', net: 93000, cost: 52000 },
  { month: 'May', net: 88000, cost: 47000 },
  { month: 'Jun', net: 97000, cost: 55000 },
  { month: 'Jul', net: 91000, cost: 51000 },
  { month: 'Aug', net: 104000, cost: 58000 },
  { month: 'Sep', net: 99000, cost: 54000 },
  { month: 'Oct', net: 112000, cost: 61000 },
  { month: 'Nov', net: 121000, cost: 66000 },
  { month: 'Dec', net: 135000, cost: 72000 },
];
export const twoMeasures = [
  { yField: 'net', name: 'Net sales' },
  { yField: 'cost', name: 'Cost' },
];
export const usd = (value: number): string =>
  new Intl.NumberFormat('en', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);

export type Setup = (chart: WarLineChart, target: HTMLElement) => void;

/** A button under the chart. */
export function button(
  target: HTMLElement,
  text: string,
  run: () => unknown,
): HTMLButtonElement {
  const node = target.ownerDocument.createElement('button');
  node.type = 'button';
  node.textContent = text;
  node.addEventListener('click', () => void run());
  target.append(node);
  return node;
}

/** A line of text under the chart; returns its writer. */
export function note(target: HTMLElement, text = ''): (text: string) => void {
  const out = target.ownerDocument.createElement('output');
  out.style.cssText = 'display:block;white-space:pre-wrap';
  out.textContent = text;
  target.append(out);
  return (next) => {
    out.textContent = next;
  };
}

function sourceOf(frame: Framework, code: string): string {
  const setup = `const props = {\n  data,\n  categoryKey: 'month',\n  series: [{ yField: 'net', name: 'Net sales' }, { yField: 'cost', name: 'Cost' }],\n${code}\n};`;
  if (frame === 'react') return `${setup}\n\n<WarLineChart {...props} />`;
  if (frame === 'vue') return `${setup}\n\n<WarLineChart v-bind="props" />`;
  if (frame === 'angular')
    return `<war-line-chart-angular [data]="data" categoryKey="month" />\n\n${setup}`;
  if (frame === 'blazor')
    return `<WarLineChart Data="data" CategoryKey="month" />`;
  return `<war-line-chart category-key="month"></war-line-chart>\n<script type="module">\n${setup}\nObject.assign(document.querySelector('war-line-chart'), props);\n</script>`;
}

/** One live `war-line-chart` configured with the given properties. */
export function lineChartExample(demo: {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  code: string;
  props?: Partial<WarLineChart> & { setup?: Setup; frame?: boolean };
}): Example {
  const { code, props, ...meta } = demo;
  return example(
    {
      ...meta,
      controls: [],
      render(target) {
        const { setup, frame, ...rest } = props ?? {};
        const chart = create(target.ownerDocument, '') as WarLineChart;
        Object.assign(chart, {
          data: monthly,
          categoryKey: 'month',
          series: twoMeasures,
          label: demo.title,
          ...rest,
        });
        if (frame) {
          const box = target.ownerDocument.createElement('div');
          box.style.cssText =
            'resize:both;overflow:auto;width:100%;height:340px;min-width:16rem;border:1px dashed var(--war-color-border);padding:0.5rem';
          box.append(chart);
          target.append(box);
        } else {
          chart.style.width = '100%';
          target.append(chart);
        }
        setup?.(chart, target);
      },
    },
    (f) => sourceOf(f, code),
  );
}
