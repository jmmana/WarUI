import {
  warInPlaceEditorExample,
  peer,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A06-F09',
  'Bulk edit and apply to many',
  'Applies one edit to many selected items at once, with a preview of changes and a confirmation, using the same editor types and validation. Failures are reported per item.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        const a = await peer(s, { value: 'a' });
        const b = await peer(s, { value: 'b', disabled: true });
        const count = s.bulkEdit([a, b], 'X');
        void count;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
const a = await peer(s, { value: 'a' });
const b = await peer(s, { value: 'b', disabled: true });
const count = s.bulkEdit([a, b], 'X');`,
  },
);
