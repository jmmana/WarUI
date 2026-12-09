import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F09',
  title: 'Category bands and stripes',
  description: 'Category bands and stripes.',
  expectedBehavior:
    'Alternate months are striped and Feb to Mar is a promotion.',
  code: "  gridLines: { category: { stripes: true } }, bands: [{ id: 'promo', axis: 'category', fromCategory: 'Feb', toCategory: 'Mar', label: 'Promo', fill: 'var(--war-color-warning)' }],",
  props: {
    gridLines: { category: { stripes: true } },
    bands: [
      {
        id: 'promo',
        axis: 'category',
        fromCategory: 'Feb',
        toCategory: 'Mar',
        label: 'Promo',
        fill: 'var(--war-color-warning)',
      },
    ],
  },
});
