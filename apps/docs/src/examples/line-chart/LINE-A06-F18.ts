import { lineChartExample } from '../../lib/line-chart-example.js';
import { select, toggle } from '../../lib/line-chart-controls.js';

const campaigns = [
  { month: 'Jan', spend: 12000, rate: 2.1 },
  { month: 'Feb', spend: 18000, rate: 2.8 },
  { month: 'Mar', spend: 15000, rate: 3.4 },
  { month: 'Apr', spend: 24000, rate: 3.1 },
  { month: 'May', spend: 31000, rate: 4.2 },
];

export default lineChartExample({
  featureId: 'LINE-A06-F18',
  title: 'Secondary axis',
  description: 'A second scale with its own format, bound per series.',
  expectedBehavior:
    'Each axis scales to its series and takes their colour; an axis without visible series hides unless keepWhenEmpty.',
  code: `  series: [{ yField: 'spend' }, { yField: 'rate', axis: 'y2' }],
  y2Axis: { colorLink: true, title: 'Rate', labels: { suffix: '%' } }`,
  props: {
    data: campaigns,
    setup: (chart, target) => {
      const sides: Record<string, 'y' | 'y2'> = { spend: 'y', rate: 'y2' };
      let colorLink = true;
      let type: 'linear' | 'log' = 'linear';
      let keepWhenEmpty = false;
      const apply = () => {
        chart.yAxis = { colorLink, keepWhenEmpty, title: 'Spend' };
        chart.y2Axis = {
          colorLink,
          keepWhenEmpty,
          type,
          title: 'Rate',
          labels: { suffix: '%' },
        };
      };
      const bind = () => {
        chart.series = [
          { yField: 'spend', name: 'Spend', axis: sides.spend! },
          { yField: 'rate', name: 'Rate', axis: sides.rate! },
        ];
      };
      for (const [key, first] of [
        ['spend', 'y'],
        ['rate', 'y2'],
      ] as const)
        select(
          target,
          `${key} axis`,
          [first, first === 'y' ? 'y2' : 'y'],
          (value) => {
            sides[key] = value as 'y';
            bind();
          },
        );
      toggle(target, 'colorLink', true, (isOn) => {
        colorLink = isOn;
        apply();
      });
      select(target, 'second axis type', ['linear', 'log'], (value) => {
        type = value as typeof type;
        apply();
      });
      toggle(target, 'hide rate', false, (isOn) => {
        if (isOn) chart.hideSeries('rate');
        else chart.showSeries('rate');
      });
      toggle(target, 'keepWhenEmpty', false, (isOn) => {
        keepWhenEmpty = isOn;
        apply();
      });
      bind();
      apply();
    },
  },
});
