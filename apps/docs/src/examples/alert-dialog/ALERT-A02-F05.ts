import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A02-F05',
  title: 'Size presets',
  description: 'size is sm, md, lg or auto.',
  expectedBehavior: 'Each button opens another width.',
  configure(dialog, _status, stage) {
    for (const size of ['sm', 'md', 'lg', 'auto'] as const)
      demoButton(stage, size, () => {
        dialog.size = size;
        void dialog.show();
      });
  },
});
