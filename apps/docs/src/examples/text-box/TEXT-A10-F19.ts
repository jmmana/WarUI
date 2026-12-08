import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A10-F19',
  'Switch locale and direction live',
  'Typed text survives the switch.',
  {
    attributes: [
      ['clearable', true],
      ['default-value', 'Keep me'],
    ],
    setup: (field) => {
      {
        const b = field.ownerDocument.createElement('button');
        b.type = 'button';
        b.textContent = 'Toggle es / rtl';
        b.addEventListener('click', () => {
          const rtl = field.dir === 'rtl';
          field.dir = rtl ? 'ltr' : 'rtl';
          field.lang = rtl ? 'en' : 'es';
        });
        field.after(b);
      }
    },
  },
);
