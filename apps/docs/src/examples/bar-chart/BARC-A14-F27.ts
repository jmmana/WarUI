import { createManualClock } from '@warlockcode/warui';
import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F27',
  title: 'Deterministic animation clock for testing and SSR',
  description:
    'A manual clock drives every script animation, so frames are reproducible.',
  expectedBehavior:
    'Ticking the clock advances the motion; flush jumps to the end.',
  code: '  animation: { clock: createManualClock(), duration: 600 }, // clock.tick(100); clock.flush()',
  props: {
    setup(
      chart: HTMLElement & { animation?: object; data: unknown },
      target: HTMLElement,
    ) {
      const doc = target.ownerDocument;
      const clock = createManualClock();
      chart.animation = { clock, duration: 600 };
      const out = doc.createElement('output');
      const show = () => {
        out.textContent = `clock ${clock.time} ms, ${clock.pending} running`;
      };
      show();
      target.append(out);
      const actions: [string, () => void][] = [
        [
          'Change data',
          () => {
            chart.data = [
              { month: 'Jan', sales: 90 },
              { month: 'Feb', sales: 20 },
            ];
            show();
          },
        ],
        [
          'Tick 100 ms',
          () => {
            clock.tick(100);
            show();
          },
        ],
        [
          'Flush',
          () => {
            clock.flush();
            show();
          },
        ],
      ];
      for (const [label, run] of actions) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.addEventListener('click', run);
        target.append(button);
      }
    },
  },
});
