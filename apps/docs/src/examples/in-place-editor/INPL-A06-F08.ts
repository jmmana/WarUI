import {
  warInPlaceEditorExample,
  shadowText,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A06-F08',
  'Collaboration indicators',
  'Shows when another person is editing the same field or has changed it, with a lock or notice and a way to take over or reload, using information from the host. Presence is optional.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { lockedBy: 'Grace', presence: ['Grace', 'Alan'] });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        const locked = s.startEdit();
        const reason = s.blockedReason;
        s.lockedBy = '';
        const free = s.startEdit();
        void locked;
        void reason;
        void free;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { lockedBy: 'Grace', presence: ['Grace', 'Alan'] });
await s.updateComplete;
const locked = s.startEdit();
const reason = s.blockedReason;
s.lockedBy = '';
const free = s.startEdit();`,
  },
);
