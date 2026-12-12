import {
  warInPlaceEditorExample,
  display,
  shadowText,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A01-F10',
  'Edit hints and affordance',
  'Shows that a value is editable with an icon, underline, hover background or tooltip, and gives empty values a placeholder such as click to add. The hint is accessible and not shown when editing is disabled.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        hint: 'Click to edit the name',
        showIcon: true,
        value: '',
        emptyText: 'Add a name',
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        await s.updateComplete;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { hint: 'Click to edit the name', showIcon: true, value: '', emptyText: 'Add a name' });
await s.updateComplete;`,
  },
);
