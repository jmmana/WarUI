import {
  barChartExample,
  twoSeries,
  note,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F20',
  title: 'Cancelable and Transformable Changes',
  description: '`onBeforeStateChange` can block or rewrite a change.',
  expectedBehavior:
    'Hiding Sales is blocked with a message; selections are clamped to one.',
  code: "  series: twoSeries, legend: true, selectionMode: 'multiple',\n  setup: (chart, target) => {\n    const log = note(target);\n    chart.stateOptions = { onBeforeStateChange: (context) => {\n      if (context.next.hidden?.includes('Sales')) {\n        context.prevented = true;\n        context.reason = 'Sales must stay visible';\n        log(context.reason);\n      }\n      context.next.selected = context.next.selected?.slice(-1);\n    } };\n  },",
  props: {
    series: twoSeries,
    legend: true,
    selectionMode: 'multiple',
    setup: (chart, target) => {
      const log = note(target);
      chart.stateOptions = {
        onBeforeStateChange: (context) => {
          if (context.next.hidden?.includes('Sales')) {
            context.prevented = true;
            context.reason = 'Sales must stay visible';
            log(context.reason);
          }
          context.next.selected = context.next.selected?.slice(-1);
        },
      };
    },
  },
});
