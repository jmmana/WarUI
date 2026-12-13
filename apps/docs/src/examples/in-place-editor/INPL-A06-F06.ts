import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A06-F06',
  'Permissions and roles',
  'Shows or hides edit affordances by user role or per-field permission, supplied by the host, with explanations for locked fields and a mode for read-only review. Permission checks can be asynchronous.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { permissions: ['view'] });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const denied = s.startEdit();
        s.permissions = ['view', 'edit'];
        const allowed = s.startEdit();
        s.cancel();
        s.canEdit = () => false;
        const blocked = s.startEdit();
        void denied;
        void allowed;
        void blocked;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { permissions: ['view'] });
const denied = s.startEdit();
s.permissions = ['view', 'edit'];
const allowed = s.startEdit();
s.cancel();
s.canEdit = () => false;
const blocked = s.startEdit();`,
  },
);
