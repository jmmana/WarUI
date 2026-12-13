import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A07-F05',
  'Data as text alternative',
  'Provides the full text and the editing state as readable text, such as a structured list or a summary sentence, so the information is available without seeing the graphic or visual layout. The text can be shown, hidden or exposed only to assistive technology.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { textAlternative: 'sr-only' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        const text = s.shadowRoot
          ?.querySelector('[part=text-alternative]')
          ?.textContent?.trim();
        const spoken = s.describe();
        s.textAlternative = 'hidden';
        await s.updateComplete;
        void spoken;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { textAlternative: 'sr-only' });
await s.updateComplete;
const text = s.shadowRoot?.querySelector('[part=text-alternative]')?.textContent?.trim();
const spoken = s.describe();
s.textAlternative = 'hidden';
await s.updateComplete;`,
  },
);
