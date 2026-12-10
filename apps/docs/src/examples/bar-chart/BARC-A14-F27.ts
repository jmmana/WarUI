import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F27',
  title: 'Deterministic animation clock for testing and SSR',
  description:
    'A manual clock drives every script animation, so frames are reproducible.',
  expectedBehavior:
    'Ticking the clock advances the motion; flush jumps to the end.',
  code: '  animation: { clock: createManualClock() }, // clock.tick(100); clock.flush()',
  props: {
    experimental: true,
    setup(
      chart: HTMLElement & { animation?: object; data: unknown },
      target: HTMLElement,
    ) {
      const doc = target.ownerDocument;
      const out = doc.createElement('output');
      out.textContent = 'No clock yet';
      target.append(out);
      type Clock = {
        tick: (ms: number) => void;
        flush: () => void;
        time: number;
        pending: number;
      };
      let clock: Clock | undefined;
      const attach = () => {
        let time = 0;
        const tasks: {
          start: number;
          total: number;
          apply: (e: number) => void;
          end: () => void;
        }[] = [];
        const run = () => {
          for (const task of [...tasks]) {
            const elapsed = time - task.start;
            task.apply(Math.min(elapsed, task.total));
            if (elapsed >= task.total) {
              tasks.splice(tasks.indexOf(task), 1);
              task.end();
            }
          }
          out.textContent = `clock ${time} ms, ${tasks.length} running`;
        };
        clock = {
          get time() {
            return time;
          },
          get pending() {
            return tasks.length;
          },
          tick(ms) {
            time += ms;
            run();
          },
          flush() {
            time += Math.max(0, ...tasks.map((t) => t.total));
            run();
          },
          bind(task: never) {
            tasks.push({ ...(task as object), start: time } as never);
            (task as { apply: (e: number) => void }).apply(0);
          },
        } as Clock;
        chart.animation = { clock: clock as never, duration: 600 };
      };
      attach();
      for (const [label, run] of [
        [
          'Change data',
          () =>
            (chart.data = [
              { month: 'Jan', sales: 90 },
              { month: 'Feb', sales: 20 },
            ]),
        ],
        ['Tick 100 ms', () => clock?.tick(100)],
        ['Flush', () => clock?.flush()],
      ] as [string, () => void][]) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.addEventListener('click', run);
        target.append(button);
      }
    },
  },
});
