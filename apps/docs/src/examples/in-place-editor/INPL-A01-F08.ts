import {
  warInPlaceEditorExample,
  peer,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A01-F08',
  'Only one editor at a time',
  'Lets a group of editors share a rule so that opening one closes or saves the others, avoiding half-edited pages. The rule is configurable per group.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.group = 'team';
        const other = await peer(s, { group: 'team', value: 'Grace' });
        s.startEdit();
        await s.updateComplete;
        other.startEdit();
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
s.group = 'team';
const other = await peer(s, { group: 'team', value: 'Grace' });
s.startEdit();
await s.updateComplete;
other.startEdit();
await s.updateComplete;`,
  },
);
