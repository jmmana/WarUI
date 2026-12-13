import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A05-F05',
  'Secret and masked values',
  'Edits sensitive values such as keys, showing them masked in display mode with a reveal and copy option, and never putting them in the page unless asked. Clearing after a timeout is optional.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { type: 'secret', value: 'hunter2', reveal: true });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const hidden = s.displayValue;
        s.setRevealed(true);
        const shown = s.displayValue;
        void hidden;
        void shown;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'secret', value: 'hunter2', reveal: true });
const hidden = s.displayValue;
s.setRevealed(true);
const shown = s.displayValue;`,
  },
);
