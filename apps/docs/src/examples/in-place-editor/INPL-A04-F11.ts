import {
  warInPlaceEditorExample,
  shadowText,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A04-F11',
  'Character and word counters',
  'Shows remaining characters or words with warning levels near the limit and an optional hard limit, counting emoji and combined characters correctly. Counters are announced sparingly.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { counter: true, maxLength: 10, countBy: 'chars' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'hello');
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { counter: true, maxLength: 10, countBy: 'chars' });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'hello');`,
  },
);
