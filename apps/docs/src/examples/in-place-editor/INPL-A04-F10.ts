import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A04-F10',
  'Cross-field validation',
  'Checks the value against other fields, such as an end date after a start date, and revalidates when either changes, with messages that name the other field. Relations are declared.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        relatedTo: () => 'abc',
        validators: [
          (value: unknown, context: { values?: Record<string, unknown> }) =>
            value === context.values?.related ? null : 'Must match',
        ],
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, 'x');
        const bad = await s.save();
        const message = s.currentErrors[0];
        await typeInto(s, 'abc');
        const ok = await s.save();
        void bad;
        void message;
        void ok;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { relatedTo: () => 'abc', validators: [(value: unknown, context: { values?: Record<string, unknown> }) => (value === context.values?.related ? null : 'Must match')] });
s.startEdit();
await s.updateComplete;
await typeInto(s, 'x');
const bad = await s.save();
const message = s.currentErrors[0];
await typeInto(s, 'abc');
const ok = await s.save();`,
  },
);
