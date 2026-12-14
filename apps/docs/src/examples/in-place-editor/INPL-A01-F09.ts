import {
  warInPlaceEditorExample,
  display,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A01-F09',
  'Read-only, disabled and permission states',
  'Supports read-only and disabled states with distinct visuals and a reason shown on hover or focus, and hides edit hints when the user lacks permission. Permission can change while the page is open.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { readOnly: true });
      await s.updateComplete;
      demo.button('Try it', async () => {
        display(s).click();
        await s.updateComplete;
        const wasReadOnly = s.editing;
        s.readOnly = false;
        s.disabled = true;
        s.disabledReason = 'Locked by an admin';
        await s.updateComplete;
        void wasReadOnly;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { readOnly: true });
display(s).click();
await s.updateComplete;
const wasReadOnly = s.editing;
s.readOnly = false;
s.disabled = true;
s.disabledReason = 'Locked by an admin';
await s.updateComplete;`,
  },
);
