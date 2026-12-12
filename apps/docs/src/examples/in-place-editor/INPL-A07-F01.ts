import {
  warInPlaceEditorExample,
  display,
  field,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A07-F01',
  'Role and accessible name',
  'Gives the WarInPlaceEditor a meaningful role and an accessible name from its label or title, and describes its purpose and current text and the editing state in a linked description. The name never depends on a visual title alone.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { label: 'Full name', hint: 'Press Enter to rename' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        const name = display(s).getAttribute('aria-label');
        const described = display(s).getAttribute('aria-describedby');
        const hintText = s.shadowRoot?.querySelector('#hint')?.textContent;
        s.startEdit();
        await s.updateComplete;
        void name;
        void described;
        void hintText;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { label: 'Full name', hint: 'Press Enter to rename' });
await s.updateComplete;
const name = display(s).getAttribute('aria-label');
const described = display(s).getAttribute('aria-describedby');
const hintText = s.shadowRoot?.querySelector('#hint')?.textContent;
s.startEdit();
await s.updateComplete;`,
  },
);
