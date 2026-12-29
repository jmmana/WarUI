import {
  button,
  lineChartExample,
  note,
} from '../../lib/line-chart-example.js';
import { input, toggle } from '../../lib/line-chart-controls.js';

export default lineChartExample({
  featureId: 'LINE-A06-F24',
  title: 'Dynamic domain updates',
  description:
    'A live line: the axis grows when the data leaves it and shrinks only past the hysteresis band. setDomain() holds a domain until resetDomain().',
  expectedBehavior:
    'The Y axis stays put while the values stay near the top; its labels move smoothly when it changes, and not under reduced motion.',
  code: `  yAxis: { animate: true, domainHysteresis: 0.1 }
// chart.getAxis('y').setDomain([0, 500]); chart.getAxis('y').resetDomain();`,
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    setup: (chart, target) => {
      let isAnimated = true;
      let share = 0.1;
      let low = 0;
      let high = 200000;
      let tick = 0;
      let timer: ReturnType<typeof setInterval> | undefined;
      const apply = () => {
        chart.yAxis = { animate: isAnimated, domainHysteresis: share };
      };
      const push = () => {
        tick++;
        const net = 90000 + Math.round(40000 * Math.sin(tick / 2));
        chart.data = [
          ...(chart.data as object[]).slice(1),
          { month: `T${tick}`, net },
        ];
      };
      button(target, 'Start stream', () => {
        timer ??= setInterval(() => {
          // A chart taken off the page ends its own stream.
          if (!chart.isConnected) clearInterval(timer);
          else push();
        }, 1000);
      });
      button(target, 'Stop stream', () => {
        clearInterval(timer);
        timer = undefined;
      });
      button(target, 'One point', push);
      toggle(target, 'animate', true, (isOn) => {
        isAnimated = isOn;
        apply();
      });
      input(
        target,
        'hysteresis',
        { type: 'range', min: '0', max: '0.5', step: '0.05', value: '0.1' },
        (node) => {
          share = Number(node.value);
          apply();
        },
      );
      input(target, 'min', { type: 'number', value: '0' }, (node) => {
        low = Number(node.value);
      });
      input(target, 'max', { type: 'number', value: '200000' }, (node) => {
        high = Number(node.value);
      });
      button(target, 'setDomain', () =>
        chart.getAxis('y').setDomain?.([low, high]),
      );
      button(target, 'resetDomain', () => chart.getAxis('y').resetDomain?.());
      const write = note(target);
      chart.addEventListener('war-axis-domain-change', (event) =>
        write(JSON.stringify((event as CustomEvent).detail)),
      );
      // Reduced motion follows the system setting.
      const reduced = globalThis.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      );
      note(
        target,
        `prefers-reduced-motion: ${reduced?.matches ? 'reduce' : 'no-preference'}`,
      );
      apply();
    },
  },
});
