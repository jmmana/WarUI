import {
  warInPlaceEditorExample,
  typeInto,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A02-F12',
  'Value formatting and parsing',
  'Separates the stored value from how it is shown and typed, with formatters and parsers for display and editing, such as showing 1.2M but editing 1200000. Errors in parsing are reported.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        value: 1999,
        formatValue: (value: unknown) => `${Number(value) / 100} USD`,
        parseValue: (text: string) => Math.round(parseFloat(text) * 100),
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        await typeInto(s, '25.5');
        await s.save();
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { value: 1999, formatValue: (value: unknown) => \`\${Number(value) / 100} USD\`, parseValue: (text: string) => Math.round(parseFloat(text) * 100) });
s.startEdit();
await s.updateComplete;
await typeInto(s, '25.5');
await s.save();`,
  },
);
