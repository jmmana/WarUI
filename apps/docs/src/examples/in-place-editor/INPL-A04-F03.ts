import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A04-F03',
  'Asynchronous validators',
  'Runs checks that need a server, such as uniqueness, with debouncing, a pending state and cancellation of outdated checks, so results never apply to old text. The save waits for a pending check.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        asyncValidator: (value: unknown) =>
          Promise.resolve(value === 'taken' ? 'Already taken' : null),
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'taken');
        const bad = await s.save();
        const message = s.currentErrors[0];
        await typeInto(s, 'free');
        await s.save();
        void bad;
        void message;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { asyncValidator: (value: unknown) => Promise.resolve(value === 'taken' ? 'Already taken' : null) });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'taken');
const bad = await s.save();
const message = s.currentErrors[0];
await typeInto(s, 'free');
await s.save();`,
  },
);
