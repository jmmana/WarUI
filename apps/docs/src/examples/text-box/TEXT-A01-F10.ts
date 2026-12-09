import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F10',
  'Line endings are normalised',
  'A host value with CRLF and CR is stored with LF only.',
  {
    attributes: [['multiline', true]],
    setup: (field) => {
      (field as HTMLElement & { value: string }).value = 'one\r\ntwo\rthree';
      const note = field.ownerDocument.createElement('p');
      field.after(note);
      note.textContent = JSON.stringify(
        (field as HTMLElement & { value: string }).value,
      );
    },
  },
);
