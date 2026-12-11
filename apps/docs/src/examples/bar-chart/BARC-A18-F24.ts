import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F24',
  title: 'Text expansion, wrapping and direction-aware truncation',
  description:
    'Labels wrap at word boundaries (Thai included), truncate on grapheme edges and keep the full text.',
  expectedBehavior:
    'Labels adapt without overlap; the ellipsis sits at the logical end and hovering shows the full label.',
  code: "  categoryAxis: { labels: { overflow: 'wrap', maxLines: 2, maxWidth: 80 } }",
  props: {
    data: [
      { month: 'สวัสดีครับขอบคุณมากครับ', sales: 40 },
      { month: 'Donaudampfschifffahrtsgesellschaft', sales: 80 },
      { month: 'الجمعية العامة للأمم المتحدة', sales: 60 },
    ],
    textDirection: 'auto',
    categoryAxis: {
      labels: { overflow: 'wrap', maxLines: 2, maxWidth: 80, tooltip: true },
    },
  },
});
