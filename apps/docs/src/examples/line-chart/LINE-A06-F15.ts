import { lineChartExample } from '../../lib/line-chart-example.js';
import { input, select, toggle } from '../../lib/line-chart-controls.js';

const sales = [-1200, 800, 4300, 12500, 9800, 15400].map((net, i) => ({
  month: Date.UTC(2024, i, 1),
  net,
}));

export default lineChartExample({
  featureId: 'LINE-A06-F15',
  title: 'Locale-aware tick formatting',
  description:
    'Ticks are written for the locale of the chart. A formatter gives the other Intl styles and replaces the default text.',
  expectedBehavior:
    'Numbers and month names follow the locale; compact writes 1.2K.',
  code: `  locale: 'de-DE', yAxis: { labels: { formatter: (v) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(v) } }`,
  props: {
    data: sales,
    series: [{ yField: 'net', name: 'Net' }],
    xAxis: { type: 'time' },
    setup: (chart, target) => {
      let locale = 'en-US';
      let style = 'decimal';
      let digits = 0;
      let isCustom = false;
      const styles: Record<string, Intl.NumberFormatOptions> = {
        decimal: {},
        compact: { notation: 'compact' },
        currency: { style: 'currency', currency: 'USD' },
        percent: { style: 'percent' },
      };
      const apply = () => {
        const format = new Intl.NumberFormat(locale, {
          ...styles[style],
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        });
        chart.locale = locale;
        chart.yAxis = {
          labels: isCustom
            ? { formatter: (value, index) => `#${index}: ${value}` }
            : { formatter: (value) => format.format(value) },
        };
      };
      select(
        target,
        'locale',
        ['en-US', 'de-DE', 'ar-EG', 'hi-IN', 'ja-JP'],
        (value) => {
          locale = value;
          apply();
        },
      );
      select(target, 'number style', Object.keys(styles), (value) => {
        style = value;
        apply();
      });
      input(
        target,
        'decimal places',
        { type: 'range', min: '0', max: '3', value: '0' },
        (node) => {
          digits = Number(node.value);
          apply();
        },
      );
      toggle(target, 'custom formatter', false, (isOn) => {
        isCustom = isOn;
        apply();
      });
      apply();
    },
  },
});
