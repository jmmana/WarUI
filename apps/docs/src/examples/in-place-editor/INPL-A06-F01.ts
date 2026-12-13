import {
  warInPlaceEditorExample,
  display,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A06-F01',
  'Display templates',
  'Shows the value in display mode with a formatter or template, including links, badges, rich text and empty-value placeholders, with truncation rules and a title for the full text. It matches the surrounding text.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        displayTemplate: (value: unknown) =>
          typeof value === 'string' && value ? `[${value}]` : '',
        emptyText: 'None',
        truncate: true,
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const shown = s.displayValue;
        s.value = '';
        await s.updateComplete;
        void shown;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { displayTemplate: (value: unknown) => (typeof value === 'string' && value ? \`[\${value}]\` : ''), emptyText: 'None', truncate: true });
const shown = s.displayValue;
s.value = '';
await s.updateComplete;`,
  },
);
