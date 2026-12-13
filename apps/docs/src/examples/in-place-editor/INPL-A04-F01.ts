import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A04-F01',
  'Built-in rules',
  'Provides required, minimum and maximum length or value, pattern, email, address and number checks, combined in order with clear messages, and exposes them as native constraints where possible. Rules are declarative.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { required: true, pattern: '[a-z]+', minLength: 2 });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, '');
        const empty = await s.save();
        const first = s.currentErrors[0];
        await typeInto(s, 'A1');
        const bad = await s.save();
        const second = s.currentErrors.join(' ');
        await typeInto(s, 'ab');
        await s.save();
        void empty;
        void first;
        void bad;
        void second;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { required: true, pattern: '[a-z]+', minLength: 2 });
s.startEdit();
await s.updateComplete;
await typeInto(s, '');
const empty = await s.save();
const first = s.currentErrors[0];
await typeInto(s, 'A1');
const bad = await s.save();
const second = s.currentErrors.join(' ');
await typeInto(s, 'ab');
await s.save();`,
  },
);
