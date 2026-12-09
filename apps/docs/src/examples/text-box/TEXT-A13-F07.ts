import { textBoxExample } from '../../lib/text-box-example.js';

const base = textBoxExample(
  'TEXT-A13-F07',
  'Vue v-model',
  'The Vue wrapper keeps v-model in sync.',
  {
    setup: (field) => {
      const note = field.ownerDocument.createElement('p');
      field.after(note);
      field.addEventListener('war-value-change', (event) => {
        note.textContent = 'model: ' + (event as CustomEvent).detail.value;
      });
    },
  },
);

export default {
  ...base,
  sources: {
    ...base.sources,
    vue: '<WarTextBox label="Name" v-model="name" />',
  },
};
