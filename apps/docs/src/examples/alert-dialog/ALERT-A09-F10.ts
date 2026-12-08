import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A09-F10',
  title: 'Cross-tab coordination',
  description: 'cross-tab-key closes the matching dialog in other tabs.',
  expectedBehavior: 'Open here and in a second tab, then answer one.',
  attributes: [['cross-tab-key', 'warui-demo']],
});
