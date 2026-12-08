import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F02',
  title: 'Flat hierarchy',
  description: 'Rows with parentId build the same tree.',
  expectedBehavior: 'Click Europe to see Spain and France.',
  code: "  data: [{ id: 1, month: 'Europe', sales: 90 }, { id: 2, month: 'Spain', sales: 50, parentId: 1 }, { id: 3, month: 'France', sales: 40, parentId: 1 }, { id: 4, month: 'Asia', sales: 60 }], drilldown: { enabled: true, parentKey: 'parentId' }, onEvent: 'war-drill-down',",
  props: {
    data: [
      { id: 1, month: 'Europe', sales: 90 },
      { id: 2, month: 'Spain', sales: 50, parentId: 1 },
      { id: 3, month: 'France', sales: 40, parentId: 1 },
      { id: 4, month: 'Asia', sales: 60 },
    ],
    drilldown: { enabled: true, parentKey: 'parentId' },
    onEvent: 'war-drill-down',
  },
});
