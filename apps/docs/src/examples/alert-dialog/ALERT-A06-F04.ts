import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A06-F04',
  title: 'Right to left',
  description: 'dir="rtl" mirrors the layout.',
  expectedBehavior: 'Buttons and text are mirrored.',
  attributes: [
    ['dir', 'rtl'],
    ['lang', 'ar'],
  ],
  configure(dialog) {
    dialog.heading = 'حذف المشروع؟';
    dialog.description = 'لا يمكن التراجع.';
  },
});
