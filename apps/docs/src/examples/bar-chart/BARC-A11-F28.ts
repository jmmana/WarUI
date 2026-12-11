import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F28',
  title: 'Right-to-left zoom and pan',
  description:
    'In rtl and with a reversed axis, pan and scrollbar follow the visual direction.',
  expectedBehavior:
    'Dragging the scrollbar moves the window in the reading direction.',
  code: "  textDirection: 'rtl', zoom: { enabled: true, scrollbar: true }",
  props: {
    data: days,
    textDirection: 'rtl',
    zoom: {
      enabled: true,
      scrollbar: true,
      buttons: true,
      visibleCategories: 8,
    },
  },
});
