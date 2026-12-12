import {
  warInPlaceEditorExample,
  settle,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A05-F01',
  'Compound editor with several fields',
  'Shows several inputs together in one edit, such as first and last name, and saves them as one value with combined validation and a single save and cancel. Tab moves between the parts.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {
        type: 'compound',
        value: { first: 'Ada', last: 'Lovelace' },
        fields: [
          { name: 'first', label: 'First' },
          { name: 'last', label: 'Last' },
        ],
        combine: (values: Record<string, unknown>) =>
          [values.first, values.last].join(' '),
      });
      await s.updateComplete;
      demo.button('Try it', async () => {
        s.startEdit();
        await s.updateComplete;
        const inputs = s.shadowRoot?.querySelectorAll(
          'input.field',
        ) as NodeListOf<HTMLInputElement>;
        const second = inputs[1] as HTMLInputElement;
        second.value = 'Byron';
        second.dispatchEvent(new Event('input', { bubbles: true }));
        await settle(s);
        await s.save();
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'compound', value: { first: 'Ada', last: 'Lovelace' }, fields: [{ name: 'first', label: 'First' }, { name: 'last', label: 'Last' }], combine: (values: Record<string, unknown>) => [values.first, values.last].join(' ') });
s.startEdit();
await s.updateComplete;
const inputs = s.shadowRoot?.querySelectorAll('input.field') as NodeListOf<HTMLInputElement>;
const second = inputs[1] as HTMLInputElement;
second.value = 'Byron';
second.dispatchEvent(new Event('input', { bubbles: true }));
await settle(s);
await s.save();`,
  },
);
