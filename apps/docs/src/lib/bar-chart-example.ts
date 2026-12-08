import type { WarBarChart } from '@warlockcode/warui';
import { defineElementExample } from './element-example.js';
import type { Example, Framework } from './examples.js';

const { example, create } = defineElementExample({
  tag: 'war-bar-chart',
  names: {
    html: 'war-bar-chart',
    react: 'WarBarChart',
    angular: 'war-bar-chart-angular',
    vue: 'WarBarChart',
    blazor: 'WarBarChart',
  },
});

export const months = [
  { month: 'Jan', sales: 42, costs: 24 },
  { month: 'Feb', sales: 78, costs: 31 },
  { month: 'Mar', sales: 61, costs: 48 },
  { month: 'Apr', sales: 93, costs: 52 },
];
export const longData = [
  { month: 'Jan', channel: 'Web', sales: 30 },
  { month: 'Jan', channel: 'Store', sales: 12 },
  { month: 'Feb', channel: 'Web', sales: 44 },
  { month: 'Feb', channel: 'Store', sales: 34 },
];
export const twoSeries = [
  { key: 'sales', label: 'Sales' },
  { key: 'costs', label: 'Costs' },
];

function sourceOf(frame: Framework, code: string): string {
  const setup = `const props = {\n  data,\n  categoryKey: 'month',\n  valueKey: 'sales',\n${code}\n};`;
  if (frame === 'react') return `${setup}\n\n<WarBarChart {...props} />`;
  if (frame === 'vue') return `${setup}\n\n<WarBarChart v-bind="props" />`;
  if (frame === 'angular')
    return `<war-bar-chart-angular [data]="data" categoryKey="month" />\n\n${setup}`;
  if (frame === 'blazor')
    return `<WarBarChart Data="data" CategoryKey="month" />`;
  return `<war-bar-chart category-key="month" value-key="sales"></war-bar-chart>\n<script type="module">\n${setup}\nObject.assign(document.querySelector('war-bar-chart'), props);\n</script>`;
}

/** One live `war-bar-chart` configured with the given properties. */
export function barChartExample(demo: {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  code: string;
  props?: Partial<WarBarChart>;
}): Example {
  const { code, props, ...meta } = demo;
  return example(
    {
      ...meta,
      controls: [],
      render(target) {
        const chart = create(target.ownerDocument, '') as WarBarChart;
        Object.assign(chart, {
          data: months,
          categoryKey: 'month',
          valueKey: 'sales',
          label: demo.title,
          ...props,
        });
        chart.style.width = '100%';
        target.append(chart);
      },
    },
    (frame) => sourceOf(frame, code),
  );
}
