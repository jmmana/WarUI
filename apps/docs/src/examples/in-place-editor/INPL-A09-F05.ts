import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A09-F05',
  'Bidirectional text',
  'Isolates mixed-direction labels, numbers and punctuation so they do not jump or reorder, and truncates in the middle safely. Text is never altered.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { bidi: 'isolate', value: 'Ada עברית' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        const isolated = s.shadowRoot?.querySelector('bdi')?.textContent;
        s.bidi = 'off';
        await s.updateComplete;
        void isolated;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { bidi: 'isolate', value: 'Ada עברית' });
await s.updateComplete;
const isolated = s.shadowRoot?.querySelector('bdi')?.textContent;
s.bidi = 'off';
await s.updateComplete;`,
  },
);
