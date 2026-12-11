import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F18',
  title: 'Contrast-aware conditional value labels',
  description:
    'labels.autoContrast and contrastTarget colour each label against its bar; labels.style overrides per datum.',
  expectedBehavior:
    'Label colour flips per bar to meet the target; patterned bars get a halo.',
  code: "  dataLabels: { position: 'inside-end', autoContrast: true, contrastTarget: 7, style: (d, ctx) => ctx.value < 0 ? { fontWeight: '700' } : undefined }",
  props: {
    data: [
      { month: 'Jan', sales: 60 },
      { month: 'Feb', sales: -25 },
      { month: 'Mar', sales: 90 },
      { month: 'Apr', sales: -70 },
    ],
    dataLabels: {
      position: 'inside-end',
      autoContrast: true,
      contrastTarget: 7,
    },
  },
});
