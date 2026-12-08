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
export const mixed = [
  { month: 'Jan', sales: 42 },
  { month: 'Feb', sales: -28 },
  { month: 'Mar', sales: 61 },
  { month: 'Apr', sales: -12 },
];
export const budget = months.map((m) => ({ ...m, budget: m.sales + 10 }));
export const flows = months.map((m) => ({ ...m, refunds: -m.costs / 2 }));
/** Inline style object applied to the chart host. */
export const axisTokens = {
  '--war-barchart-axis-label-color': 'var(--war-color-primary)',
  '--war-barchart-axis-line-color': 'var(--war-color-primary)',
  '--war-barchart-axis-title-color': 'var(--war-color-primary)',
};
export const chartTokens = {
  '--war-barchart-bar-fill': 'var(--war-color-info)',
  '--war-barchart-background': 'var(--war-color-surface)',
};
export const negativeTokens = {
  '--war-barchart-bar-fill-negative': 'var(--war-color-warning)',
};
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

/** Adds the event log, method buttons and resize handle a demo asks for. */
function decorate(
  chart: WarBarChart,
  target: HTMLElement,
  extras: {
    onEvent?: unknown;
    actions?: unknown;
    resizable?: unknown;
    buttons?: unknown;
  },
): void {
  const page = target.ownerDocument;
  if (extras.resizable) {
    const box = page.createElement('div');
    box.style.cssText =
      'resize:horizontal;overflow:auto;max-width:100%;min-width:16rem;border:1px dashed var(--war-color-border);padding:0.5rem';
    box.append(chart);
    target.append(box);
  } else target.append(chart);
  for (const [text, method, key] of (extras.actions ?? []) as [
    string,
    'select' | 'clearSelection',
    string?,
  ][]) {
    const button = page.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', () => chart[method](key ?? []));
    target.append(button);
  }
  for (const [text, run] of (extras.buttons ?? []) as [
    string,
    (chart: WarBarChart) => void,
  ][]) {
    const button = page.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', () => run(chart));
    target.append(button);
  }
  if (typeof extras.onEvent !== 'string') return;
  const log = page.createElement('output');
  log.style.display = 'block';
  log.textContent = `Waiting for ${extras.onEvent}`;
  chart.addEventListener(extras.onEvent, (event) => {
    const { detail } = event as CustomEvent<unknown>;
    log.textContent = `${event.type} ${JSON.stringify(detail)}`;
  });
  target.append(log);
}

/** One live `war-bar-chart` configured with the given properties. */
export function barChartExample(demo: {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  code: string;
  props?: Record<string, unknown>;
}): Example {
  const { code, props, ...meta } = demo;
  return example(
    {
      ...meta,
      controls: [],
      render(target) {
        const chart = create(target.ownerDocument, '') as WarBarChart;
        const { style, onEvent, actions, resizable, buttons, ...rest } =
          props ?? {};
        for (const [name, value] of Object.entries(style ?? {}))
          chart.style.setProperty(name, String(value));
        Object.assign(chart, {
          data: months,
          categoryKey: 'month',
          valueKey: 'sales',
          label: demo.title,
          ...rest,
        });
        chart.style.width = '100%';
        decorate(chart, target, { onEvent, actions, resizable, buttons });
      },
    },
    (frame) => sourceOf(frame, code),
  );
}

/** Many categories, for zoom, scroll and large-data demos. */
export const days = Array.from({ length: 36 }, (_, i) => ({
  month: `D${i + 1}`,
  sales: 20 + ((i * 37) % 80) + (i > 23 ? 60 : 0),
  costs: 10 + ((i * 17) % 40),
}));

/** Region, country and city hierarchy. */
export const regions = [
  {
    month: 'Europe',
    sales: 90,
    children: [
      {
        month: 'Spain',
        sales: 50,
        children: [
          { month: 'Madrid', sales: 30 },
          { month: 'Sevilla', sales: 20 },
        ],
      },
      { month: 'France', sales: 40 },
    ],
  },
  {
    month: 'America',
    sales: 120,
    children: [
      { month: 'Peru', sales: 45 },
      { month: 'Chile', sales: 75 },
    ],
  },
  { month: 'Asia', sales: 60 },
];

/** Teams of a leaderboard, for race demos. */
export const teams = [
  { month: 'Red', sales: 50 },
  { month: 'Blue', sales: 44 },
  { month: 'Green', sales: 38 },
  { month: 'Gold', sales: 20 },
];

/** Sends a value every second while the chart is on the page. */
export const ticker = (push: (value: unknown) => void) => {
  let n = 0;
  const timer = setInterval(() => {
    n += 1;
    push({ month: `T${n}`, sales: 20 + ((n * 37) % 70), costs: 10 + (n % 9) });
  }, 1000);
  return () => clearInterval(timer);
};

/** `count` rows, for large-data demos. */
export const many = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    month: `C${i + 1}`,
    sales: 10 + ((i * 37) % 91) + Math.round(40 * Math.sin(i / 50) + 40),
  }));

export { regressions, runBenchmark } from '@warlockcode/warui';
