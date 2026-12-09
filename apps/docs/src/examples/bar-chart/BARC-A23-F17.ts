import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F17',
  title: 'Custom Control Slots',
  description: 'Custom controls through slots or `type: custom` items.',
  expectedBehavior:
    'The select switches the metric and takes part in arrow-key navigation.',
  code: "  toolbar: { items: ['dataTable'] },\n  setup: (chart, target) => {\n    const select = target.ownerDocument.createElement('select');\n    select.slot = 'toolbar-start';\n    select.setAttribute('aria-label', 'Metric');\n    for (const key of ['sales', 'costs']) select.add(Object.assign(target.ownerDocument.createElement('option'), { text: key }));\n    select.addEventListener('change', () => (chart.valueKey = select.value));\n    chart.append(select);\n  },",
  props: {
    toolbar: { items: ['dataTable'] },
    setup: (chart, target) => {
      const select = target.ownerDocument.createElement('select');
      select.slot = 'toolbar-start';
      select.setAttribute('aria-label', 'Metric');
      for (const key of ['sales', 'costs'])
        select.add(
          Object.assign(target.ownerDocument.createElement('option'), {
            text: key,
          }),
        );
      select.addEventListener('change', () => (chart.valueKey = select.value));
      chart.append(select);
    },
  },
});
