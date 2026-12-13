import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A04-F02',
  'Custom synchronous validators',
  'Lets hosts add functions that check the value and return a message, with access to the old value and context, and several validators in a chain. Errors in a validator are contained.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        validators: [
          (value: unknown) =>
            typeof value === 'string' && value.includes('@')
              ? null
              : 'Needs an @',
        ],
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'abc');
        const bad = await s.save();
        const message = s.currentErrors[0];
        await typeInto(s, 'a@b');
        await s.save();
        void bad;
        void message;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { validators: [(value: unknown) => (typeof value === 'string' && value.includes('@') ? null : 'Needs an @')] });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'abc');
const bad = await s.save();
const message = s.currentErrors[0];
await typeInto(s, 'a@b');
await s.save();`,
  },
);
