import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A13-F09',
  'Typed events',
  'Every adapter forwards the same detail objects.',
  {
    attributes: [['maxlength', '20']],
    setup: (field) => {
      const note = field.ownerDocument.createElement('p');
      field.after(note);
      for (const name of ['war-input', 'war-change', 'war-length-change'])
        field.addEventListener(name, (event) => {
          note.textContent =
            name + ' ' + JSON.stringify((event as CustomEvent).detail);
        });
    },
  },
);
