import { textBoxExample } from '../../lib/text-box-example.js';

const base = textBoxExample(
  'TEXT-A13-F05',
  'Angular ngModel',
  'The Angular wrapper is a ControlValueAccessor.',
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
      '<war-text-box-angular label="Name" [(ngModel)]="name"></war-text-box-angular>',
  },
};
