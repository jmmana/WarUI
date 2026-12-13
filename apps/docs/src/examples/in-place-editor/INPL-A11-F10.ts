import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A11-F10',
  'Test hooks and stable selectors',
  'Exposes stable test identifiers, a state snapshot and a log of recent events, so end-to-end and unit tests find parts and check behaviour without relying on markup. Hooks can be removed from production builds.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { testid: 'name-editor' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        const state = s.getState();
        const types = s.getEventLog().map((entry) => entry.type);
        void state;
        void types;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { testid: 'name-editor' });
s.startEdit();
await s.updateComplete;
const state = s.getState();
const types = s.getEventLog().map((entry) => entry.type);`,
  },
);
