import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A08-F06',
  title: 'Testing hooks',
  description:
    'data-war-state is closed, open, loading or error; test-mode removes motion and delays.',
  expectedBehavior: 'The status follows the attribute.',
  attributes: [['test-mode', true]],
  configure(dialog, status) {
    new MutationObserver(() => {
      status.value = `data-war-state=${dialog.getAttribute('data-war-state')}`;
    }).observe(dialog, { attributeFilter: ['data-war-state'] });
  },
});
