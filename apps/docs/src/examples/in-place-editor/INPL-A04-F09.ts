import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A04-F09',
  'Warnings and soft rules',
  'Shows warnings that do not block saving, such as unusually long text or a changed name that affects links, and asks for confirmation if needed. Warnings have their own style.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        warningRules: [
          (value: unknown) =>
            typeof value === 'string' && value.length > 8 ? 'Quite long' : null,
        ],
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'a very long name');
        s.validate();
        const warned = s.currentWarnings;
        const ok = await s.save();
        void warned;
        void ok;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { warningRules: [(value: unknown) => (typeof value === 'string' && value.length > 8 ? 'Quite long' : null)] });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'a very long name');
s.validate();
const warned = s.currentWarnings;
const ok = await s.save();`,
  },
);
