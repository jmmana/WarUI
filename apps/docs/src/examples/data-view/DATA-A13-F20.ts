import { dataviewExample } from '../../lib/data-view-example.js';
import { runBenchmarks } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F20',
  title: 'Published Performance Benchmarks with In-Browser Runner',
  expected:
    'runBenchmarks times each scenario in this browser and returns a JSON report with median, p95 and ops per second. compareReports flags regressions between releases.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log, button) {
    const items = Array.from({ length: 20 }, (_, id) => ({
      id,
      name: `Product ${id}`,
      qty: (id * 7) % 11,
    }));
    const host = document.createElement('div');
    element.after(host);
    button(
      'Run benchmarks',
      () =>
        void runBenchmarks(undefined, { runs: 3, release: 'dev' }).then(
          (report) => log(JSON.stringify(report.results)),
        ),
    );
  },
});
