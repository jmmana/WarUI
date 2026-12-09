import {
  barChartExample,
  months,
  button,
  twin,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F21',
  title: 'Mini Bar Chart in Grid Cells',
  description: 'Sparklines in the cells of a table.',
  expectedBehavior:
    'Each row draws its own series; editing one row redraws only its cell.',
  code: "  sparkline: true,\n  setup: (chart, target) => {\n    const table = target.ownerDocument.createElement('table');\n    const rows = ['Widget', 'Gadget'].map((name) => {\n      const row = table.insertRow();\n      row.insertCell().textContent = name;\n      return row.insertCell();\n    });\n    rows[0]!.append(chart);\n    chart.style.width = 'auto';\n    const second = twin(rows[1]!, { sparkline: true, valueKey: 'costs', label: 'Gadget' });\n    second.style.width = 'auto';\n    target.append(table);\n    button(target, 'Edit Gadget', () => (second.data = months.map((m) => ({ ...m, costs: 80 - m.costs }))));\n  },",
  props: {
    sparkline: true,
    setup: (chart, target) => {
      const table = target.ownerDocument.createElement('table');
      const rows = ['Widget', 'Gadget'].map((name) => {
        const row = table.insertRow();
        row.insertCell().textContent = name;
        return row.insertCell();
      });
      rows[0]!.append(chart);
      chart.style.width = 'auto';
      const second = twin(rows[1]!, {
        sparkline: true,
        valueKey: 'costs',
        label: 'Gadget',
      });
      second.style.width = 'auto';
      target.append(table);
      button(
        target,
        'Edit Gadget',
        () =>
          (second.data = months.map((m) => ({ ...m, costs: 80 - m.costs }))),
      );
    },
  },
});
