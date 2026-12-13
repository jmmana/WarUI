import { benchmarkAccordion, checkBenchmark } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A12-F18',
  title: 'Performance benchmarks',
  expected:
    'The run reports median and p95 for render, toggle and expand-all against the documented budgets, plus device info and the render count per toggle (1).',
  controls: [
    choice('items', 'item count', '100', ['10', '100', '500', '1000']),
    check('keepMounted', 'eager panels (keepMounted)', false),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.remove();
    button('Run benchmark', () => {
      log('running...');
      void benchmarkAccordion({
        items: Number(values.items),
        keepMounted: Boolean(values.keepMounted),
      }).then((r) => {
        const f = (t: { median: number; p95: number }) =>
          `${t.median.toFixed(1)} / ${t.p95.toFixed(1)} ms`;
        log(
          [
            `median / p95 -- render ${f(r.render)}, toggle ${f(r.toggle)}, expand-all ${f(r.expandAll)}`,
            `renders per toggle: ${r.rendersPerToggle}; ${r.environment.userAgent}`,
            ...checkBenchmark(r),
          ].join('\n'),
        );
      });
    });
  },
});
