import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F22',
  'Staged selection with Apply and Cancel',
  'Buffers multi-selection edits in a draft when commitMode is "apply", emitting war-selection-change only when Apply is clicked.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.commitMode = 'apply';
      s.defaultMultiValue = ['2025-01'];
      s.show();
      await s.updateComplete;
      demo.button('Apply staged draft', async () => {
        s.applyDraft();
        await s.updateComplete;
        log(JSON.stringify(s.getSelection()));
      });
    },
    code: `picker.selectionMode = 'multiple';
picker.commitMode = 'apply';`,
  },
);
