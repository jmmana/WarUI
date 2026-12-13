import {
  warInPlaceEditorExample,
  settle,
  shadowText,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A04-F05',
  'Error message display',
  'Shows messages below, beside or in a tooltip, with an icon and optional list of several problems, and keeps layout stable with reserved space. Messages are translatable.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        required: true,
        messages: { required: 'Please fill this in' },
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, '');
        await s.save();
        await settle(s);
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { required: true, messages: { required: 'Please fill this in' } });
s.startEdit();
await s.updateComplete;
await typeInto(s, '');
await s.save();
await settle(s);`,
  },
);
