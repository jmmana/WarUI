import { barChartExample } from '../../lib/bar-chart-example.js';

const byYear: Record<string, { month: string; sales: number }[]> = {
  '2023': [
    { month: 'Jan', sales: 30 },
    { month: 'Feb', sales: 45 },
    { month: 'Mar', sales: 38 },
  ],
  '2024': [
    { month: 'Jan', sales: 52 },
    { month: 'Feb', sales: 71 },
    { month: 'Mar', sales: 66 },
  ],
};

const mock = (url: string, init: { signal: AbortSignal }) =>
  new Promise<unknown>((resolve, reject) => {
    const year =
      new URL(url, 'http://local').searchParams.get('year') ?? '2024';
    const done = setTimeout(() => resolve({ items: byYear[year] ?? [] }), 300);
    init.signal.addEventListener('abort', () => {
      clearTimeout(done);
      reject(new Error('aborted'));
    });
  });

export default barChartExample({
  featureId: 'BARC-A03-F16',
  title: 'Remote source adapter with parameters and cancellation',
  description:
    'A mock endpoint serves sales by year; quick changes cancel earlier requests.',
  expectedBehavior:
    'Only the last year chosen is loaded; aborted requests never update the chart.',
  code: "  remote: { url: '/sales', params: { year: 2024 }, debounceMs: 150, transformResponse: (body) => body.items },",
  props: {
    experimental: true,
    data: byYear['2024'],
    setup(chart: HTMLElement & { remote?: unknown }, target: HTMLElement) {
      const doc = target.ownerDocument;
      const select = doc.createElement('select');
      select.setAttribute('aria-label', 'Year');
      for (const year of Object.keys(byYear)) {
        const option = doc.createElement('option');
        option.value = year;
        option.textContent = year;
        select.append(option);
      }
      select.value = '2024';
      const load = () =>
        (chart.remote = {
          url: '/sales',
          params: { year: select.value },
          debounceMs: 150,
          fetch: mock,
          transformResponse: (body: unknown) =>
            (body as { items: unknown[] }).items,
        });
      select.addEventListener('change', load);
      target.prepend(select);
      load();
    },
  },
});
