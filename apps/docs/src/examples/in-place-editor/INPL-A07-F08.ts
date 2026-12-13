import {
  warInPlaceEditorExample,
  display,
  shadowText,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A07-F08',
  'Tooltips and hover content',
  'Makes tooltips and hover details available on focus and by key, dismissible and persistent while hovered, and readable by assistive technology. Content never appears only on hover.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        tooltip: 'Rename this',
        showOnFocus: true,
        disabled: true,
        disabledReason: 'No access',
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { tooltip: 'Rename this', showOnFocus: true, disabled: true, disabledReason: 'No access' });
await s.updateComplete;`,
  },
);
