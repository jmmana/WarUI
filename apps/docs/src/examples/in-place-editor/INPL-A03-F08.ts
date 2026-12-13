import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A03-F08',
  'Conflict detection',
  'Detects that the stored value changed on the server while the user was editing and lets them keep theirs, take the new one or merge, with a clear comparison. The host supplies the version information.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { version: 3, conflictHandler: () => 'take' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'mine');
        const first = s.reportRemote('theirs', 4);
        const taken = s.value;
        s.conflictHandler = () => 'keep';
        const second = s.reportRemote('other', 5);
        void first;
        void taken;
        void second;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { version: 3, conflictHandler: () => 'take' });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'mine');
const first = s.reportRemote('theirs', 4);
const taken = s.value;
s.conflictHandler = () => 'keep';
const second = s.reportRemote('other', 5);`,
  },
);
