import {
  warInPlaceEditorExample,
  settle,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A05-F03',
  'Links and URLs',
  'Edits a link with text and address, validates the address, shows it as a clickable link in the display state and offers a test button, with protocol normalisation. Unsafe protocols are rejected.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { type: 'url', normalizeUrl: true, value: '' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'javascript:boom()');
        const bad = await s.save();
        await typeInto(s, 'example.com/a');
        await s.save();
        await settle(s);
        void bad;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'url', normalizeUrl: true, value: '' });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'javascript:boom()');
const bad = await s.save();
await typeInto(s, 'example.com/a');
await s.save();
await settle(s);`,
  },
);
