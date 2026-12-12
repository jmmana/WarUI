import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A03-F04',
  'Unchanged value handling',
  'Detects when the value did not change and skips the save call, closing the editor quietly, with a rule for trimming and normalising before comparing. The comparison can be customised.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { skipUnchanged: true });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const calls: unknown[] = [];
        s.saveHandler = (value) => {
          calls.push(value);
          return Promise.resolve(value);
        };
        s.startEdit();
        await s.updateComplete;
        await s.save();
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'Grace');
        await s.save();
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { skipUnchanged: true });
const calls: unknown[] = [];
s.saveHandler = (value) => { calls.push(value); return Promise.resolve(value); };
s.startEdit();
await s.updateComplete;
await s.save();
s.startEdit();
await s.updateComplete;
await typeInto(s, 'Grace');
await s.save();`,
  },
);
