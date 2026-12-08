import { textBoxExample } from '../../lib/text-box-example.js';

const base = textBoxExample(
  'TEXT-A13-F06',
  'Angular reactive forms',
  'Bind a typed FormControl<string>.',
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
    angular:
      'name = new FormControl(\'\', { nonNullable: true });\n\n<war-text-box-angular label="Name" [formControl]="name"></war-text-box-angular>',
  },
};
