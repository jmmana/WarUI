import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';
import { warAlertDialog } from '@warlockcode/warui';

export default alertDialogExample({
  featureId: 'ALERT-A04-F04',
  title: 'Prompt',
  description:
    'prompt-label adds one input; warAlertDialog.prompt() resolves its text.',
  expectedBehavior: 'The status shows what you typed.',
  configure(_dialog, status, stage) {
    demoButton(stage, 'Prompt', () => {
      void warAlertDialog
        .prompt({ heading: 'Rename project' })
        .then((name) => (status.value = name ?? 'Cancelled'));
    });
  },
});
