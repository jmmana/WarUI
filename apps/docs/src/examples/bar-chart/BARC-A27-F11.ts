import { barChartExample, note, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F11',
  title: 'Plugin Lifecycle Hooks',
  description: 'Plugins have install, draw and destroy hooks.',
  expectedBehavior: 'The trace shows the order of the calls.',
  code: "  setup: (chart, target) => {\n    const log = note(target);\n    const trace: string[] = [];\n    const add = (name: string) => () => { trace.push(name); log(trace.slice(-8).join(' > ')); };\n    chart.plugins = [{ id: 'trace', install: add('install'), beforeDraw: add('beforeDraw'), draw: add('draw'), afterDraw: add('afterDraw'), destroy: add('destroy') }];\n    button(target, 'Update', () => chart.updateBar('Jan', { sales: 50 }));\n    button(target, 'Remove plugin', () => (chart.pluginOptions = { trace: false }));\n  },",
  props: {
    setup: (chart, target) => {
      const log = note(target);
      const trace: string[] = [];
      const add = (name: string) => () => {
        trace.push(name);
        log(trace.slice(-8).join(' > '));
      };
      chart.plugins = [
        {
          id: 'trace',
          install: add('install'),
          beforeDraw: add('beforeDraw'),
          draw: add('draw'),
          afterDraw: add('afterDraw'),
          destroy: add('destroy'),
        },
      ];
      button(target, 'Update', () => chart.updateBar('Jan', { sales: 50 }));
      button(
        target,
        'Remove plugin',
        () => (chart.pluginOptions = { trace: false }),
      );
    },
  },
});
