import {
  warInPlaceEditorExample,
  field,
  settle,
  shadowText,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A02-F05',
  'Select and multi-select',
  'Edits with a dropdown for single or multiple choices, showing labels in the display state, with search and grouping, and saves on choice or on confirm. Options can be loaded.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        type: 'select',
        value: 'a',
        options: [
          { value: 'a', label: 'Alpha' },
          { value: 'b', label: 'Beta' },
        ],
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        const choice = field(s) as unknown as HTMLSelectElement;
        choice.value = 'b';
        choice.dispatchEvent(new Event('change', { bubbles: true }));
        await settle(s);
        await s.save();
        await settle(s);
        const single = shadowText(s);
        s.multiple = true;
        s.value = ['a', 'b'];
        await s.updateComplete;
        void single;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'select', value: 'a', options: [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }] });
s.startEdit();
await s.updateComplete;
const choice = field(s) as unknown as HTMLSelectElement;
choice.value = 'b';
choice.dispatchEvent(new Event('change', { bubbles: true }));
await settle(s);
await s.save();
await settle(s);
const single = shadowText(s);
s.multiple = true;
s.value = ['a', 'b'];
await s.updateComplete;`,
  },
);
