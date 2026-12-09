import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F26',
  title: 'Programmatic edit API',
  description: 'Programmatic edit API.',
  expectedBehavior: 'Buttons begin, commit and cancel an edit.',
  code: "  editing: { enabled: true,  }, buttons: [['Begin', (c) => c.beginEdit('Jan')], ['Commit 75', (c) => c.commitEdit(75)], ['Cancel', (c) => c.cancelEdit()]],",
  props: {
    editing: { enabled: true },
    buttons: [
      ['Begin', (c) => c.beginEdit('Jan')],
      ['Commit 75', (c) => c.commitEdit(75)],
      ['Cancel', (c) => c.cancelEdit()],
    ],
  },
});
