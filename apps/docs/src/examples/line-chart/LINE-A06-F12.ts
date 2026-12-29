import { button, lineChartExample } from '../../lib/line-chart-example.js';
import { select, toggle } from '../../lib/line-chart-controls.js';

const growth = [1, 10, 100, 1000, 10000, 100000, 1000000].map((net, i) => ({
  month: `Y${i}`,
  net,
}));

export default lineChartExample({
  featureId: 'LINE-A06-F12',
  title: 'Logarithmic axis',
  description: 'Values spaced by powers of the base.',
  expectedBehavior:
    'Ticks fall on powers of the base; an injected zero follows the nonPositive policy.',
  code: '  yAxis: { type: "log", logBase: 10, minorTicks: 1, nonPositive: "clamp" },',
  props: {
    data: growth,
    series: [{ yField: 'net', name: 'Net' }],
    yAxis: { type: 'log', minorTicks: 1, minorGrid: true },
    setup: (chart, target) => {
      let logBase = 10;
      let minor = true;
      let nonPositive: 'drop' | 'clamp' | 'error' = 'drop';
      let logNotation: 'plain' | 'compact' | 'superscript' = 'plain';
      const apply = () => {
        chart.yAxis = {
          type: 'log',
          logBase,
          nonPositive,
          labels: { logNotation },
          ...(minor && { minorTicks: 1, minorGrid: true }),
        };
      };
      select(target, 'logBase', ['10', 'e', '2'], (value) => {
        logBase = value === 'e' ? Math.E : Number(value);
        apply();
      });
      toggle(target, 'minorTicks', true, (isOn) => {
        minor = isOn;
        apply();
      });
      select(target, 'nonPositive', ['drop', 'clamp', 'error'], (value) => {
        nonPositive = value as typeof nonPositive;
        apply();
      });
      select(
        target,
        'label format',
        ['plain', 'compact', 'superscript'],
        (value) => {
          logNotation = value as typeof logNotation;
          apply();
        },
      );
      button(target, 'Inject zero', () => {
        chart.data = [...chart.data, { month: 'Zero', net: 0 }];
      });
    },
  },
});
