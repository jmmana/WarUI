import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F19',
  title: 'Touch interactions: tap, long press and hover emulation',
  description:
    'The first tap shows the tooltip, the second tap on the same bar clicks.',
  expectedBehavior:
    'Events carry pointerType touch; a scroll gesture beyond the tolerance does nothing.',
  code: "  touch: { tapMode: 'hoverThenClick', longPressMs: 400, scrollTolerancePx: 10 }, selectionMode: 'single',",
  props: {
    data: [
      { month: 'Jan', sales: 42 },
      { month: 'Feb', sales: 78 },
      { month: 'Mar', sales: 61 },
    ],
    touch: {
      tapMode: 'hoverThenClick',
      longPressMs: 400,
      scrollTolerancePx: 10,
    },
    selectionMode: 'single',
    onEvent: 'war-bar-click',
  },
});
