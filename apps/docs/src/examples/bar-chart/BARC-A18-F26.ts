import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A18-F26',
  title: 'Pseudo-localization',
  description: 'Spot untranslated strings.',
  expectedBehavior: 'Built-in text is accented and longer.',
  code: '  zoom: { enabled: true, buttons: true }, tableToggle: true, pseudoLocale: true,',
  props: {
    zoom: { enabled: true, buttons: true },
    tableToggle: true,
    pseudoLocale: true,
  },
});
